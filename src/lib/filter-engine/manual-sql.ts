import { z } from 'zod';
import { createAdminSupabaseClient } from '@/lib/supabase/server';
import type { StudentWithRelations } from '@/types/student';
import type { ExecutedFilterResult } from '@/lib/filter-engine/executor';

export const manualSqlRequestSchema = z.object({
  sql: z
    .string()
    .trim()
    .min(1, 'Please enter a SQL SELECT query.')
    .max(4000, 'SQL query cannot exceed 4,000 characters.'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(15),
});

const STUDENT_COLUMNS = new Set([
  'id',
  'profile_id',
  'full_name',
  'email',
  'mobile',
  'date_of_birth',
  'gender',
  'city',
  'state',
  'address',
  'enrollment_number',
  'college_name',
  'university_name',
  'degree',
  'branch',
  'current_academic_year',
  'current_semester',
  'graduation_year',
  'percentage_10th',
  'percentage_12th',
  'diploma_percentage',
  'cgpa_scale',
  'current_cgpa',
  'number_of_backlogs',
  'active_backlogs',
  'has_projects',
  'number_of_projects',
  'is_fresher',
  'previous_internship',
  'previous_work_experience',
  'internship_status',
  'preferred_domain',
  'preferred_location',
  'preferred_work_mode',
  'expected_stipend',
  'active_company_name',
  'active_internship_role',
  'active_internship_domain',
  'active_stipend',
  'active_duration',
  'active_start_date',
  'active_end_date',
  'resume_url',
  'linkedin_url',
  'github_url',
  'portfolio_url',
  'additional_comments',
  'registration_completed',
  'created_at',
  'updated_at',
]);

const FORBIDDEN_KEYWORDS = new Set([
  'INSERT',
  'UPDATE',
  'DELETE',
  'DROP',
  'ALTER',
  'TRUNCATE',
  'CREATE',
  'GRANT',
  'REVOKE',
  'EXEC',
  'EXECUTE',
  'CALL',
  'COPY',
  'MERGE',
  'REPLACE',
  'VACUUM',
]);

type TokenType = 'word' | 'string' | 'number' | 'op' | 'punct';

interface Token {
  type: TokenType;
  value: string;
  upper: string;
}

function tokenizeSql(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    // Line comments
    if (ch === '-' && input[i + 1] === '-') {
      while (i < input.length && input[i] !== '\n') i += 1;
      continue;
    }

    // Block comments
    if (ch === '/' && input[i + 1] === '*') {
      i += 2;
      while (i < input.length && !(input[i] === '*' && input[i + 1] === '/')) {
        i += 1;
      }
      i += 2;
      continue;
    }

    // Single-quoted string literal
    if (ch === "'") {
      i += 1;
      let str = '';
      let closed = false;
      while (i < input.length) {
        if (input[i] === "'") {
          if (input[i + 1] === "'") {
            str += "'";
            i += 2;
          } else {
            i += 1;
            closed = true;
            break;
          }
        } else {
          str += input[i];
          i += 1;
        }
      }
      if (!closed) throw new Error('Unterminated string literal in SQL query.');
      tokens.push({ type: 'string', value: str, upper: str });
      continue;
    }

    // Double-quoted identifier
    if (ch === '"') {
      i += 1;
      let ident = '';
      let closed = false;
      while (i < input.length) {
        if (input[i] === '"') {
          i += 1;
          closed = true;
          break;
        }
        ident += input[i];
        i += 1;
      }
      if (!closed) throw new Error('Unterminated quoted identifier in SQL query.');
      tokens.push({ type: 'word', value: ident, upper: ident.toUpperCase() });
      continue;
    }

    // Two-character operators
    const two = input.slice(i, i + 2);
    if (two === '<=' || two === '>=' || two === '<>' || two === '!=') {
      tokens.push({ type: 'op', value: two, upper: two });
      i += 2;
      continue;
    }

    if (ch === '=' || ch === '<' || ch === '>') {
      tokens.push({ type: 'op', value: ch, upper: ch });
      i += 1;
      continue;
    }

    if (ch === '(' || ch === ')' || ch === ',' || ch === '.' || ch === ';' || ch === '*') {
      tokens.push({ type: 'punct', value: ch, upper: ch });
      i += 1;
      continue;
    }

    // Numbers (including negative)
    if (/[0-9]/.test(ch) || (ch === '-' && /[0-9]/.test(input[i + 1] || ''))) {
      let num = ch;
      i += 1;
      while (i < input.length && /[0-9.]/.test(input[i])) {
        num += input[i];
        i += 1;
      }
      if (Number.isNaN(Number(num))) {
        throw new Error(`Invalid number literal '${num}'.`);
      }
      tokens.push({ type: 'number', value: num, upper: num });
      continue;
    }

    // Words / identifiers
    if (/[a-zA-Z_]/.test(ch)) {
      let word = ch;
      i += 1;
      while (i < input.length && /[a-zA-Z0-9_$]/.test(input[i])) {
        word += input[i];
        i += 1;
      }
      tokens.push({ type: 'word', value: word, upper: word.toUpperCase() });
      continue;
    }

    throw new Error(`Unexpected character '${ch}' in SQL query.`);
  }

  return tokens;
}

export interface SelectedSqlColumn {
  key: string;
  label: string;
}

export interface ManualSqlResult extends ExecutedFilterResult {
  selectedColumns: SelectedSqlColumn[] | null;
  projectedRows: Record<string, unknown>[] | null;
  allProjectedRows: Record<string, unknown>[] | null;
}

type SelectItem =
  | { kind: 'star'; table?: string }
  | {
      kind: 'expr';
      expr: ExprNode;
      tableRefs: { table?: string; column: string }[];
      label: string;
    };

type LiteralValue = string | number | boolean | null;

type ExprNode =
  | { kind: 'column'; table?: string; name: string }
  | { kind: 'coalesce'; args: ExprNode[] }
  | { kind: 'literal'; value: LiteralValue };

type Predicate = (row: Record<string, unknown>, student?: StudentWithRelations) => boolean;

class SqlParser {
  private pos = 0;

  constructor(private readonly tokens: Token[]) {}

  peek(offset = 0): Token | undefined {
    return this.tokens[this.pos + offset];
  }

  consume(): Token {
    const tok = this.tokens[this.pos];
    if (!tok) throw new Error('Unexpected end of SQL query.');
    this.pos += 1;
    return tok;
  }

  matchWord(expected: string): boolean {
    const t = this.peek();
    if (t && t.type === 'word' && t.upper === expected) {
      this.pos += 1;
      return true;
    }
    return false;
  }

  matchPunct(expected: string): boolean {
    const t = this.peek();
    if (t && t.type === 'punct' && t.value === expected) {
      this.pos += 1;
      return true;
    }
    return false;
  }

  expectWord(expected: string) {
    if (!this.matchWord(expected)) {
      const found = this.peek()?.value ?? 'end of query';
      throw new Error(`Expected '${expected}', found '${found}'.`);
    }
  }

  expectPunct(expected: string) {
    if (!this.matchPunct(expected)) {
      const found = this.peek()?.value ?? 'end of query';
      throw new Error(`Expected '${expected}', found '${found}'.`);
    }
  }

  isAtEnd(): boolean {
    return this.pos >= this.tokens.length;
  }

  parseStatement(tableAliasRef: { alias: string }): {
    selectItems: SelectItem[];
    distinct: boolean;
    wherePredicate: Predicate;
    orderBy: { column: string; asc: boolean }[];
    limit: number | null;
  } {
    if (this.isAtEnd()) {
      throw new Error('SQL query cannot be empty.');
    }

    this.expectWord('SELECT');
    const distinct = this.matchWord('DISTINCT');

    const selectItems = this.parseSelectList();
    this.expectWord('FROM');

    // Parse table name: [public.]students [AS alias | alias]
    let tableTok = this.consume();
    if (tableTok.type !== 'word') {
      throw new Error('Expected table name "students" after FROM.');
    }
    if (this.matchPunct('.')) {
      if (tableTok.upper !== 'PUBLIC') {
        throw new Error(`Access to schema '${tableTok.value}' is not permitted.`);
      }
      tableTok = this.consume();
    }
    if (tableTok.upper !== 'STUDENTS') {
      throw new Error(
        `Only queries against the 'students' table are permitted (found '${tableTok.value}').`
      );
    }

    if (this.matchWord('AS')) {
      const aliasTok = this.consume();
      if (aliasTok.type !== 'word') throw new Error('Expected alias after AS.');
      tableAliasRef.alias = aliasTok.value.toLowerCase();
    } else {
      const next = this.peek();
      if (
        next &&
        next.type === 'word' &&
        !['WHERE', 'ORDER', 'LIMIT', 'OFFSET'].includes(next.upper)
      ) {
        tableAliasRef.alias = this.consume().value.toLowerCase();
      }
    }

    // Validate table aliases and column names used in SELECT projection
    for (const item of selectItems) {
      if (item.kind === 'star') {
        if (item.table && item.table !== tableAliasRef.alias && item.table !== 'students') {
          throw new Error(`Unknown table alias '${item.table}' in SELECT list.`);
        }
      } else {
        for (const ref of item.tableRefs) {
          if (ref.table && ref.table !== tableAliasRef.alias && ref.table !== 'students') {
            throw new Error(`Unknown table alias '${ref.table}' in SELECT list.`);
          }
          if (!STUDENT_COLUMNS.has(ref.column)) {
            throw new Error(`Unknown column '${ref.column}' on students table.`);
          }
        }
      }
    }

    let wherePredicate: Predicate = () => true;
    if (this.matchWord('WHERE')) {
      wherePredicate = this.parseOr(tableAliasRef.alias, 'students');
    }

    const orderBy: { column: string; asc: boolean }[] = [];
    if (this.matchWord('ORDER')) {
      this.expectWord('BY');
      do {
        const expr = this.parseColumnRef(tableAliasRef.alias, 'students');
        let asc = true;
        if (this.matchWord('DESC')) asc = false;
        else this.matchWord('ASC');
        orderBy.push({ column: expr.name, asc });
      } while (this.matchPunct(','));
    }

    let limit: number | null = null;
    if (this.matchWord('LIMIT')) {
      const limTok = this.consume();
      if (limTok.type !== 'number' || !Number.isInteger(Number(limTok.value)) || Number(limTok.value) < 0) {
        throw new Error('LIMIT must be a non-negative integer.');
      }
      limit = Number(limTok.value);
    }

    if (this.matchWord('OFFSET')) {
      const offTok = this.consume();
      if (offTok.type !== 'number' || !Number.isInteger(Number(offTok.value)) || Number(offTok.value) < 0) {
        throw new Error('OFFSET must be a non-negative integer.');
      }
    }

    while (this.matchPunct(';')) {
      if (!this.isAtEnd()) {
        throw new Error('Only a single SELECT statement is permitted.');
      }
    }

    if (!this.isAtEnd()) {
      throw new Error(`Unexpected token '${this.peek()?.value}' in SQL query.`);
    }

    return { selectItems, distinct, wherePredicate, orderBy, limit };
  }

  private parseSelectList(): SelectItem[] {
    const items: SelectItem[] = [];
    do {
      if (this.matchPunct('*')) {
        items.push({ kind: 'star' });
        continue;
      }

      const next = this.peek();
      if (
        next &&
        next.type === 'word' &&
        this.peek(1)?.type === 'punct' &&
        this.peek(1)?.value === '.' &&
        this.peek(2)?.type === 'punct' &&
        this.peek(2)?.value === '*'
      ) {
        const tbl = this.consume().value.toLowerCase();
        this.consume(); // .
        this.consume(); // *
        items.push({ kind: 'star', table: tbl });
        continue;
      }

      const tableRefs: { table?: string; column: string }[] = [];
      const { expr, defaultLabel } = this.parseSelectExpr(tableRefs);
      let label = defaultLabel;

      if (this.matchWord('AS')) {
        const aliasTok = this.consume();
        if (aliasTok.type !== 'word') throw new Error('Expected column alias after AS.');
        label = aliasTok.value;
      } else {
        const maybeAlias = this.peek();
        if (
          maybeAlias &&
          maybeAlias.type === 'word' &&
          maybeAlias.upper !== 'FROM'
        ) {
          label = this.consume().value;
        }
      }

      items.push({ kind: 'expr', expr, tableRefs, label });
    } while (this.matchPunct(','));

    if (items.length === 0) {
      throw new Error('SELECT list cannot be empty.');
    }
    return items;
  }

  private parseSelectExpr(
    tableRefs: { table?: string; column: string }[]
  ): { expr: ExprNode; defaultLabel: string } {
    const t = this.peek();
    if (!t) throw new Error('Unexpected end of SELECT list.');

    if (
      t.type === 'string' ||
      t.type === 'number' ||
      (t.type === 'word' && ['TRUE', 'FALSE', 'NULL'].includes(t.upper))
    ) {
      const lit = this.parseLiteral();
      return { expr: { kind: 'literal', value: lit }, defaultLabel: String(lit ?? 'value') };
    }

    if (t.type === 'word' && t.upper === 'COALESCE') {
      this.consume();
      this.expectPunct('(');
      const args: ExprNode[] = [];
      do {
        args.push(this.parseSelectExpr(tableRefs).expr);
      } while (this.matchPunct(','));
      this.expectPunct(')');
      return { expr: { kind: 'coalesce', args }, defaultLabel: 'coalesce' };
    }

    const first = this.consume();
    if (first.type !== 'word') {
      throw new Error(`Expected column name in SELECT list, found '${first.value}'.`);
    }

    if (this.matchPunct('.')) {
      const tbl = first.value.toLowerCase();
      const colTok = this.consume();
      if (colTok.type !== 'word') {
        throw new Error(`Expected column name after '${first.value}.'.`);
      }
      const colName = colTok.value.toLowerCase();
      tableRefs.push({ table: tbl, column: colName });
      return { expr: { kind: 'column', table: tbl, name: colName }, defaultLabel: colName };
    }

    const colName = first.value.toLowerCase();
    tableRefs.push({ column: colName });
    return { expr: { kind: 'column', name: colName }, defaultLabel: colName };
  }

  private parseOr(mainAlias: string, tableName: string): Predicate {
    const parts: Predicate[] = [this.parseAnd(mainAlias, tableName)];
    while (this.matchWord('OR')) {
      parts.push(this.parseAnd(mainAlias, tableName));
    }
    return (row, student) => parts.some((fn) => fn(row, student));
  }

  private parseAnd(mainAlias: string, tableName: string): Predicate {
    const parts: Predicate[] = [this.parseNot(mainAlias, tableName)];
    while (this.matchWord('AND')) {
      parts.push(this.parseNot(mainAlias, tableName));
    }
    return (row, student) => parts.every((fn) => fn(row, student));
  }

  private parseNot(mainAlias: string, tableName: string): Predicate {
    if (this.matchWord('NOT')) {
      const inner = this.parseNot(mainAlias, tableName);
      return (row, student) => !inner(row, student);
    }
    return this.parsePrimary(mainAlias, tableName);
  }

  private parsePrimary(mainAlias: string, tableName: string): Predicate {
    if (this.matchPunct('(')) {
      const inner = this.parseOr(mainAlias, tableName);
      this.expectPunct(')');
      return inner;
    }

    if (this.matchWord('EXISTS')) {
      return this.parseExistsSubquery(mainAlias);
    }

    const leftExpr = this.parseValueExpr(mainAlias, tableName);

    // IS [NOT] NULL
    if (this.matchWord('IS')) {
      const negated = this.matchWord('NOT');
      this.expectWord('NULL');
      return (row) => {
        const val = evalExpr(leftExpr, row);
        const isNull = val === null || val === undefined;
        return negated ? !isNull : isNull;
      };
    }

    const negated = this.matchWord('NOT');

    // [NOT] IN (...)
    if (this.matchWord('IN')) {
      this.expectPunct('(');
      const items: LiteralValue[] = [];
      if (!this.matchPunct(')')) {
        do {
          items.push(this.parseLiteral());
        } while (this.matchPunct(','));
        this.expectPunct(')');
      }
      return (row) => {
        const val = evalExpr(leftExpr, row);
        if (val === null || val === undefined) return false;
        const matched = items.some((item) => valuesEqual(val, item));
        return negated ? !matched : matched;
      };
    }

    // [NOT] BETWEEN a AND b
    if (this.matchWord('BETWEEN')) {
      const low = this.parseLiteral();
      this.expectWord('AND');
      const high = this.parseLiteral();
      return (row) => {
        const val = evalExpr(leftExpr, row);
        if (val === null || val === undefined) return false;
        const n = Number(val);
        const a = Number(low);
        const b = Number(high);
        if (Number.isNaN(n) || Number.isNaN(a) || Number.isNaN(b)) {
          const s = String(val);
          const inRange = s >= String(low) && s <= String(high);
          return negated ? !inRange : inRange;
        }
        const inRange = n >= Math.min(a, b) && n <= Math.max(a, b);
        return negated ? !inRange : inRange;
      };
    }

    // [NOT] ILIKE / LIKE
    if (this.matchWord('ILIKE') || this.matchWord('LIKE')) {
      const caseSensitive = this.tokens[this.pos - 1].upper === 'LIKE';
      const pattern = String(this.parseLiteral() ?? '');
      const regex = likePatternToRegex(pattern, !caseSensitive);
      return (row) => {
        const val = evalExpr(leftExpr, row);
        if (val === null || val === undefined) return false;
        const matched = regex.test(String(val));
        return negated ? !matched : matched;
      };
    }

    if (negated) {
      throw new Error("Expected 'IN', 'BETWEEN', 'LIKE', or 'ILIKE' after 'NOT'.");
    }

    const opTok = this.consume();
    if (opTok.type !== 'op') {
      throw new Error(`Expected comparison operator, found '${opTok.value}'.`);
    }

    const rightExpr = this.parseValueExpr(mainAlias, tableName);

    return (row) => {
      const left = evalExpr(leftExpr, row);
      const right = evalExpr(rightExpr, row);
      return compareOp(left, right, opTok.value);
    };
  }

  private parseExistsSubquery(outerAlias: string): Predicate {
    this.expectPunct('(');
    this.expectWord('SELECT');
    // Skip projection up to FROM
    while (!this.isAtEnd()) {
      const t = this.consume();
      if (t.type === 'word' && t.upper === 'FROM') break;
    }

    let subTableTok = this.consume();
    if (this.matchPunct('.')) {
      subTableTok = this.consume();
    }
    const subTable = subTableTok.value.toLowerCase();
    const allowedChildTables = new Set([
      'student_skills',
      'student_projects',
      'internship_experiences',
      'internship_preferences',
    ]);
    if (!allowedChildTables.has(subTable)) {
      throw new Error(
        `EXISTS subquery table '${subTable}' is not allowed. Allowed: ${Array.from(allowedChildTables).join(', ')}.`
      );
    }

    let subAlias = subTable;
    if (this.matchWord('AS')) {
      subAlias = this.consume().value.toLowerCase();
    } else {
      const next = this.peek();
      if (next && next.type === 'word' && next.upper !== 'WHERE') {
        subAlias = this.consume().value.toLowerCase();
      }
    }

    let subPred: Predicate = () => true;
    if (this.matchWord('WHERE')) {
      subPred = this.parseSubqueryWhere(subAlias, outerAlias, subTable);
    }
    this.expectPunct(')');

    return (_row, student) => {
      if (!student) return false;
      const children: Record<string, unknown>[] =
        subTable === 'student_skills'
          ? (student.student_skills as unknown as Record<string, unknown>[])
          : subTable === 'student_projects'
          ? (student.student_projects as unknown as Record<string, unknown>[])
          : subTable === 'internship_experiences'
          ? (student.internship_experiences as unknown as Record<string, unknown>[])
          : student.internship_preferences
          ? [student.internship_preferences as unknown as Record<string, unknown>]
          : [];

      return children.some((child) => subPred({ ...child, __student_id: student.id }, student));
    };
  }

  private parseSubqueryWhere(
    subAlias: string,
    outerAlias: string,
    subTable: string
  ): Predicate {
    const parseSubOr = (): Predicate => {
      const parts: Predicate[] = [parseSubAnd()];
      while (this.matchWord('OR')) parts.push(parseSubAnd());
      return (r, s) => parts.some((fn) => fn(r, s));
    };
    const parseSubAnd = (): Predicate => {
      const parts: Predicate[] = [parseSubNot()];
      while (this.matchWord('AND')) parts.push(parseSubNot());
      return (r, s) => parts.every((fn) => fn(r, s));
    };
    const parseSubNot = (): Predicate => {
      if (this.matchWord('NOT')) {
        const inner = parseSubNot();
        return (r, s) => !inner(r, s);
      }
      return parseSubPrimary();
    };
    const parseSubPrimary = (): Predicate => {
      if (this.matchPunct('(')) {
        const inner = parseSubOr();
        this.expectPunct(')');
        return inner;
      }

      const left = this.parseRawValueExpr(subAlias, outerAlias, subTable);
      if (this.matchWord('IS')) {
        const neg = this.matchWord('NOT');
        this.expectWord('NULL');
        return (r) => {
          const v = evalSubExpr(left, r);
          return neg ? v !== null && v !== undefined : v === null || v === undefined;
        };
      }
      const neg = this.matchWord('NOT');
      if (this.matchWord('IN')) {
        this.expectPunct('(');
        const list: LiteralValue[] = [];
        if (!this.matchPunct(')')) {
          do {
            list.push(this.parseLiteral());
          } while (this.matchPunct(','));
          this.expectPunct(')');
        }
        return (r) => {
          const v = evalSubExpr(left, r);
          if (v === null || v === undefined) return false;
          const ok = list.some((x) => valuesEqual(v, x));
          return neg ? !ok : ok;
        };
      }
      if (this.matchWord('ILIKE') || this.matchWord('LIKE')) {
        const cs = this.tokens[this.pos - 1].upper === 'LIKE';
        const pat = String(this.parseLiteral() ?? '');
        const re = likePatternToRegex(pat, !cs);
        return (r) => {
          const v = evalSubExpr(left, r);
          if (v === null || v === undefined) return false;
          const ok = re.test(String(v));
          return neg ? !ok : ok;
        };
      }

      const op = this.consume();
      if (op.type !== 'op') {
        throw new Error(`Expected operator in subquery, found '${op.value}'.`);
      }
      const right = this.parseRawValueExpr(subAlias, outerAlias, subTable);

      // Handle join condition sk.student_id = s.id
      if (
        left.kind === 'column' &&
        right.kind === 'column' &&
        ((left.name === 'student_id' && right.table === outerAlias && right.name === 'id') ||
          (right.name === 'student_id' && left.table === outerAlias && left.name === 'id'))
      ) {
        return () => true;
      }

      return (r) => compareOp(evalSubExpr(left, r), evalSubExpr(right, r), op.value);
    };

    return parseSubOr();
  }

  private parseRawValueExpr(
    subAlias: string,
    outerAlias: string,
    _subTable: string
  ): ExprNode {
    const t = this.peek();
    if (!t) throw new Error('Unexpected end of expression.');
    if (t.type === 'string' || t.type === 'number' || (t.type === 'word' && ['TRUE', 'FALSE', 'NULL'].includes(t.upper))) {
      return { kind: 'literal', value: this.parseLiteral() };
    }
    const first = this.consume();
    if (first.type !== 'word') {
      throw new Error(`Unexpected token '${first.value}' in subquery.`);
    }
    if (this.matchPunct('.')) {
      const col = this.consume();
      const tbl = first.value.toLowerCase();
      if (tbl !== subAlias && tbl !== outerAlias) {
        throw new Error(`Unknown alias '${first.value}' in subquery.`);
      }
      return { kind: 'column', table: tbl, name: col.value.toLowerCase() };
    }
    return { kind: 'column', name: first.value.toLowerCase() };
  }

  private parseValueExpr(mainAlias: string, tableName: string): ExprNode {
    const t = this.peek();
    if (!t) throw new Error('Unexpected end of SQL expression.');

    if (
      t.type === 'string' ||
      t.type === 'number' ||
      (t.type === 'word' && ['TRUE', 'FALSE', 'NULL'].includes(t.upper))
    ) {
      return { kind: 'literal', value: this.parseLiteral() };
    }

    if (t.type === 'word' && t.upper === 'COALESCE') {
      this.consume();
      this.expectPunct('(');
      const args: ExprNode[] = [];
      do {
        args.push(this.parseValueExpr(mainAlias, tableName));
      } while (this.matchPunct(','));
      this.expectPunct(')');
      return { kind: 'coalesce', args };
    }

    return this.parseColumnRef(mainAlias, tableName);
  }

  private parseColumnRef(mainAlias: string, tableName: string): { kind: 'column'; name: string } {
    const first = this.consume();
    if (first.type !== 'word') {
      throw new Error(`Expected column name, found '${first.value}'.`);
    }

    let colName = first.value.toLowerCase();
    if (this.matchPunct('.')) {
      const tbl = colName;
      if (tbl !== mainAlias && tbl !== tableName) {
        throw new Error(`Unknown table alias '${first.value}'.`);
      }
      const second = this.consume();
      if (second.type !== 'word') {
        throw new Error(`Expected column name after '${first.value}.'.`);
      }
      colName = second.value.toLowerCase();
    }

    if (!STUDENT_COLUMNS.has(colName)) {
      throw new Error(`Unknown column '${colName}' on students table.`);
    }

    return { kind: 'column', name: colName };
  }

  private parseLiteral(): LiteralValue {
    const t = this.consume();
    if (t.type === 'string') return t.value;
    if (t.type === 'number') return Number(t.value);
    if (t.type === 'word') {
      if (t.upper === 'TRUE') return true;
      if (t.upper === 'FALSE') return false;
      if (t.upper === 'NULL') return null;
    }
    throw new Error(`Expected literal value, found '${t.value}'.`);
  }
}

function evalExpr(expr: ExprNode, row: Record<string, unknown>): unknown {
  if (expr.kind === 'literal') return expr.value;
  if (expr.kind === 'column') return row[expr.name];
  for (const arg of expr.args) {
    const v = evalExpr(arg, row);
    if (v !== null && v !== undefined) return v;
  }
  return null;
}

function evalSubExpr(expr: ExprNode, row: Record<string, unknown>): unknown {
  if (expr.kind === 'literal') return expr.value;
  if (expr.kind === 'column') return row[expr.name];
  return null;
}

function valuesEqual(a: unknown, b: unknown): boolean {
  if (typeof a === 'boolean' || typeof b === 'boolean') {
    const ba = a === true || a === 'true';
    const bb = b === true || b === 'true';
    return ba === bb;
  }
  if (typeof a === 'number' || typeof b === 'number') {
    const na = Number(a);
    const nb = Number(b);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na === nb;
  }
  return String(a).toLowerCase() === String(b).toLowerCase();
}

function compareOp(left: unknown, right: unknown, op: string): boolean {
  if (left === null || left === undefined || right === null || right === undefined) {
    if (op === '<>' || op === '!=') return left !== right;
    return false;
  }

  if (op === '=') return valuesEqual(left, right);
  if (op === '<>' || op === '!=') return !valuesEqual(left, right);

  const nl = Number(left);
  const nr = Number(right);
  if (!Number.isNaN(nl) && !Number.isNaN(nr) && typeof left !== 'boolean' && typeof right !== 'boolean') {
    if (op === '>') return nl > nr;
    if (op === '<') return nl < nr;
    if (op === '>=') return nl >= nr;
    if (op === '<=') return nl <= nr;
  }

  const sl = String(left);
  const sr = String(right);
  if (op === '>') return sl > sr;
  if (op === '<') return sl < sr;
  if (op === '>=') return sl >= sr;
  if (op === '<=') return sl <= sr;
  return false;
}

function likePatternToRegex(pattern: string, caseInsensitive: boolean): RegExp {
  let regexStr = '^';
  for (const ch of pattern) {
    if (ch === '%') regexStr += '.*';
    else if (ch === '_') regexStr += '.';
    else regexStr += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  regexStr += '$';
  return new RegExp(regexStr, caseInsensitive ? 'is' : 's');
}

/**
 * Parses and safely executes a read-only SELECT query on the students dataset.
 * Never passes raw user SQL strings to Postgres DDL/DML or non-student tables.
 */
export async function executeManualStudentSqlQuery(
  sql: string,
  page = 1,
  pageSize = 15
): Promise<ManualSqlResult> {
  const tokens = tokenizeSql(sql);

  for (const tok of tokens) {
    if (tok.type === 'word' && FORBIDDEN_KEYWORDS.has(tok.upper)) {
      throw new Error(
        `Keyword '${tok.upper}' is not allowed. Only read-only SELECT queries are permitted.`
      );
    }
  }

  const parser = new SqlParser(tokens);
  const { selectItems, distinct, wherePredicate, orderBy, limit } = parser.parseStatement({
    alias: 'students',
  });

  const adminSupabase = createAdminSupabaseClient();
  const { data, error } = await adminSupabase
    .from('students')
    .select(
      `
      *,
      student_projects (*),
      student_skills (*),
      internship_experiences (*),
      internship_preferences (*)
    `
    )
    .order('current_cgpa', { ascending: false });

  if (error) {
    throw new Error(`Database query failed: ${error.message}`);
  }

  const normalized: StudentWithRelations[] = ((data as unknown[]) || []).map((row) => {
    const r = row as StudentWithRelations & {
      internship_preferences:
        | StudentWithRelations['internship_preferences']
        | StudentWithRelations['internship_preferences'][];
    };
    return {
      ...r,
      current_cgpa: Number(r.current_cgpa),
      percentage_10th: Number(r.percentage_10th),
      percentage_12th: r.percentage_12th !== null ? Number(r.percentage_12th) : null,
      diploma_percentage: r.diploma_percentage !== null ? Number(r.diploma_percentage) : null,
      expected_stipend: r.expected_stipend !== null ? Number(r.expected_stipend) : null,
      active_stipend: r.active_stipend !== null ? Number(r.active_stipend) : null,
      student_projects: r.student_projects || [],
      student_skills: r.student_skills || [],
      internship_experiences: r.internship_experiences || [],
      internship_preferences: Array.isArray(r.internship_preferences)
        ? r.internship_preferences[0] || null
        : r.internship_preferences || null,
    };
  });

  let matched = normalized.filter((student) =>
    wherePredicate(student as unknown as Record<string, unknown>, student)
  );

  if (orderBy.length > 0) {
    matched.sort((a, b) => {
      for (const spec of orderBy) {
        const va = (a as unknown as Record<string, unknown>)[spec.column];
        const vb = (b as unknown as Record<string, unknown>)[spec.column];
        if (va === vb) continue;
        if (va === null || va === undefined) return 1;
        if (vb === null || vb === undefined) return -1;
        const dir = spec.asc ? 1 : -1;
        if (typeof va === 'number' && typeof vb === 'number') {
          return (va - vb) * dir;
        }
        return String(va).localeCompare(String(vb)) * dir;
      }
      return 0;
    });
  }

  const hasStar = selectItems.some((item) => item.kind === 'star');
  let selectedColumns: SelectedSqlColumn[] | null = null;
  let allProjectedRows: Record<string, unknown>[] | null = null;

  if (!hasStar) {
    const usedKeys = new Map<string, number>();
    const exprItems = selectItems.filter(
      (item): item is Extract<SelectItem, { kind: 'expr' }> => item.kind === 'expr'
    );

    selectedColumns = exprItems.map((item) => {
      const base = item.label;
      const count = usedKeys.get(base) || 0;
      usedKeys.set(base, count + 1);
      const key = count === 0 ? base : `${base}_${count + 1}`;
      return { key, label: item.label };
    });

    allProjectedRows = matched.map((student) => {
      const rawRow = student as unknown as Record<string, unknown>;
      const projected: Record<string, unknown> = {};
      exprItems.forEach((item, idx) => {
        const colDef = selectedColumns![idx];
        projected[colDef.key] = evalExpr(item.expr, rawRow);
      });
      return projected;
    });

    if (distinct) {
      const seen = new Set<string>();
      const uniqueRows: Record<string, unknown>[] = [];
      const uniqueStudents: StudentWithRelations[] = [];
      allProjectedRows.forEach((row, idx) => {
        const sig = JSON.stringify(row);
        if (!seen.has(sig)) {
          seen.add(sig);
          uniqueRows.push(row);
          uniqueStudents.push(matched[idx]);
        }
      });
      allProjectedRows = uniqueRows;
      matched = uniqueStudents;
    }
  }

  if (limit !== null) {
    matched = matched.slice(0, limit);
    if (allProjectedRows) {
      allProjectedRows = allProjectedRows.slice(0, limit);
    }
  }

  const totalCount = allProjectedRows ? allProjectedRows.length : matched.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const paginatedStudents = matched.slice(start, start + pageSize);
  const projectedRows = allProjectedRows
    ? allProjectedRows.slice(start, start + pageSize)
    : null;

  return {
    allMatchingStudents: matched,
    paginatedStudents,
    totalCount,
    page: safePage,
    pageSize,
    totalPages,
    selectedColumns,
    projectedRows,
    allProjectedRows,
  };
}
