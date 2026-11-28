import {
  FILTER_FIELD_REGISTRY,
  type FilterCondition,
  type FilterQueryPayload,
} from '@/lib/filter-engine/schema';

function escapeSqlLiteral(val: string): string {
  return `'${val.replace(/'/g, "''")}'`;
}

function formatSqlValue(val: string | number | boolean): string {
  if (typeof val === 'number') return String(val);
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  return escapeSqlLiteral(String(val));
}

function isConditionActive(cond: FilterCondition): boolean {
  if (Array.isArray(cond.value)) {
    return cond.value.length > 0;
  }
  if (typeof cond.value === 'string') {
    return cond.value.trim().length > 0;
  }
  return cond.value !== undefined && cond.value !== null;
}

function buildConditionClause(cond: FilterCondition): string {
  const def = FILTER_FIELD_REGISTRY[cond.field];

  if (cond.field === 'programming_languages' || cond.field === 'technical_skills') {
    const values = Array.isArray(cond.value)
      ? cond.value.map((v) => String(v))
      : [String(cond.value)];

    const categoryPredicate =
      cond.field === 'programming_languages'
        ? `sk.skill_category = 'programming_language'`
        : `sk.skill_category IN ('technical_domain', 'framework', 'database', 'cloud', 'other')`;

    if (cond.operator === 'contains_all' && values.length > 1) {
      return values
        .map(
          (skill) =>
            `EXISTS (SELECT 1 FROM student_skills sk WHERE sk.student_id = s.id AND ${categoryPredicate} AND sk.skill_name = ${escapeSqlLiteral(skill)})`
        )
        .join(' AND ');
    }

    const inList = values.map((v) => escapeSqlLiteral(v)).join(', ');
    return `EXISTS (SELECT 1 FROM student_skills sk WHERE sk.student_id = s.id AND ${categoryPredicate} AND sk.skill_name IN (${inList}))`;
  }

  const col = def.sqlColumn;

  switch (cond.operator) {
    case 'eq':
      return `${col} = ${formatSqlValue(
        Array.isArray(cond.value) ? cond.value[0] : cond.value
      )}`;
    case 'neq':
      return `${col} <> ${formatSqlValue(
        Array.isArray(cond.value) ? cond.value[0] : cond.value
      )}`;
    case 'gte':
      return `${col} >= ${Number(cond.value)}`;
    case 'lte':
      return `${col} <= ${Number(cond.value)}`;
    case 'between': {
      const from = Number(cond.value);
      const to =
        cond.valueTo !== undefined && cond.valueTo !== ''
          ? Number(cond.valueTo)
          : from;
      return `${col} BETWEEN ${Math.min(from, to)} AND ${Math.max(from, to)}`;
    }
    case 'in': {
      const list = Array.isArray(cond.value) ? cond.value : [cond.value];
      if (list.length === 1) {
        return `${col} = ${formatSqlValue(list[0])}`;
      }
      return `${col} IN (${list.map((v) => formatSqlValue(v)).join(', ')})`;
    }
    case 'ilike':
      return `${col} ILIKE ${escapeSqlLiteral(`%${String(cond.value).trim()}%`)}`;
    default:
      return `${col} = ${formatSqlValue(String(cond.value))}`;
  }
}

export interface GeneratedSqlResult {
  sql: string;
  hasActiveFilters: boolean;
  activeFilterCount: number;
}

export function generateSqlQueryPreview(payload: FilterQueryPayload): GeneratedSqlResult {
  const activeConditions = payload.conditions.filter(isConditionActive);
  const clauses = activeConditions.map(buildConditionClause);

  const searchClause =
    payload.search && payload.search.trim().length > 0
      ? `(s.full_name ILIKE ${escapeSqlLiteral(
          `%${payload.search.trim()}%`
        )} OR s.email ILIKE ${escapeSqlLiteral(
          `%${payload.search.trim()}%`
        )} OR s.college_name ILIKE ${escapeSqlLiteral(
          `%${payload.search.trim()}%`
        )} OR s.enrollment_number ILIKE ${escapeSqlLiteral(
          `%${payload.search.trim()}%`
        )})`
      : null;

  const sortCol = `s.${payload.sortBy}`;
  const sortDir = payload.sortOrder.toUpperCase();

  const baseSelect = [
    'SELECT',
    '    s.id,',
    '    s.enrollment_number,',
    '    s.full_name,',
    '    s.email,',
    '    s.college_name,',
    '    s.degree,',
    '    s.branch,',
    '    s.current_cgpa,',
    '    s.internship_status,',
    '    COALESCE(s.active_internship_domain, s.preferred_domain) AS internship_domain,',
    '    s.number_of_projects,',
    '    s.graduation_year',
    'FROM students s',
  ];

  const whereParts: string[] = [];

  if (clauses.length > 0) {
    if (clauses.length === 1) {
      whereParts.push(clauses[0]);
    } else if (payload.combinator === 'OR') {
      whereParts.push(`(\n    ${clauses.join('\n    OR ')}\n)`);
    } else {
      whereParts.push(clauses.join('\nAND '));
    }
  }

  if (searchClause) {
    whereParts.push(searchClause);
  }

  const sqlLines = [...baseSelect];
  if (whereParts.length > 0) {
    sqlLines.push(`WHERE ${whereParts.join('\nAND ')}`);
  }

  sqlLines.push(`ORDER BY ${sortCol} ${sortDir};`);

  return {
    sql: sqlLines.join('\n'),
    hasActiveFilters: clauses.length > 0 || Boolean(searchClause),
    activeFilterCount: clauses.length + (searchClause ? 1 : 0),
  };
}
