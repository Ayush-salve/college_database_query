import { createAdminSupabaseClient } from '@/lib/supabase/server';
import type { FilterCondition, FilterQueryPayload } from '@/lib/filter-engine/schema';
import type { StudentWithRelations } from '@/types/student';

function getFieldValue(student: StudentWithRelations, field: FilterCondition['field']): unknown {
  switch (field) {
    case 'internship_domain':
      return student.active_internship_domain || student.preferred_domain || null;
    case 'internship_location':
      return student.preferred_location || null;
    case 'stipend':
      return student.active_stipend ?? student.expected_stipend ?? null;
    case 'programming_languages':
      return (student.student_skills || [])
        .filter((s) => s.skill_category === 'programming_language')
        .map((s) => s.skill_name.toLowerCase());
    case 'technical_skills':
      return (student.student_skills || [])
        .filter((s) => s.skill_category !== 'programming_language')
        .map((s) => s.skill_name.toLowerCase());
    default:
      return (student as unknown as Record<string, unknown>)[field];
  }
}

function isConditionPopulated(cond: FilterCondition): boolean {
  if (Array.isArray(cond.value)) return cond.value.length > 0;
  if (typeof cond.value === 'string') return cond.value.trim().length > 0;
  return cond.value !== undefined && cond.value !== null;
}

function matchesCondition(student: StudentWithRelations, cond: FilterCondition): boolean {
  const actual = getFieldValue(student, cond.field);

  if (cond.field === 'programming_languages' || cond.field === 'technical_skills') {
    const studentSkills = Array.isArray(actual) ? (actual as string[]) : [];
    const targets = (Array.isArray(cond.value) ? cond.value : [cond.value]).map((v) =>
      String(v).toLowerCase()
    );

    if (cond.operator === 'contains_all') {
      return targets.every((t) => studentSkills.includes(t));
    }
    return targets.some((t) => studentSkills.includes(t));
  }

  if (actual === null || actual === undefined) {
    if (cond.operator === 'neq') return true;
    return false;
  }

  switch (cond.operator) {
    case 'eq': {
      const target = Array.isArray(cond.value) ? cond.value[0] : cond.value;
      if (typeof actual === 'boolean') {
        return actual === (target === true || target === 'true');
      }
      if (typeof actual === 'number') {
        return actual === Number(target);
      }
      return String(actual).toLowerCase() === String(target).toLowerCase();
    }
    case 'neq': {
      const target = Array.isArray(cond.value) ? cond.value[0] : cond.value;
      if (typeof actual === 'number') return actual !== Number(target);
      return String(actual).toLowerCase() !== String(target).toLowerCase();
    }
    case 'gte':
      return Number(actual) >= Number(cond.value);
    case 'lte':
      return Number(actual) <= Number(cond.value);
    case 'between': {
      const a = Number(cond.value);
      const b =
        cond.valueTo !== undefined && cond.valueTo !== '' ? Number(cond.valueTo) : a;
      const min = Math.min(a, b);
      const max = Math.max(a, b);
      const num = Number(actual);
      return num >= min && num <= max;
    }
    case 'in': {
      const list = (Array.isArray(cond.value) ? cond.value : [cond.value]).map((v) =>
        String(v).toLowerCase()
      );
      return list.includes(String(actual).toLowerCase());
    }
    case 'ilike': {
      const needle = String(cond.value).trim().toLowerCase();
      return String(actual).toLowerCase().includes(needle);
    }
    default:
      return true;
  }
}

function matchesSearch(student: StudentWithRelations, search: string): boolean {
  const q = search.trim().toLowerCase();
  if (!q) return true;
  return (
    student.full_name.toLowerCase().includes(q) ||
    student.email.toLowerCase().includes(q) ||
    student.college_name.toLowerCase().includes(q) ||
    student.enrollment_number.toLowerCase().includes(q)
  );
}

function compareStudents(
  a: StudentWithRelations,
  b: StudentWithRelations,
  sortBy: FilterQueryPayload['sortBy'],
  sortOrder: FilterQueryPayload['sortOrder']
): number {
  const dir = sortOrder === 'asc' ? 1 : -1;
  const valA = (a as unknown as Record<string, unknown>)[sortBy];
  const valB = (b as unknown as Record<string, unknown>)[sortBy];

  if (typeof valA === 'number' && typeof valB === 'number') {
    return (valA - valB) * dir;
  }

  return String(valA ?? '').localeCompare(String(valB ?? '')) * dir;
}

export interface ExecutedFilterResult {
  allMatchingStudents: StudentWithRelations[];
  paginatedStudents: StudentWithRelations[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Executes whitelisted filter conditions securely through the Supabase client.
 * Never accepts or runs raw SQL strings.
 */
export async function executeStudentFilterQuery(
  payload: FilterQueryPayload
): Promise<ExecutedFilterResult> {
  const adminSupabase = createAdminSupabaseClient();

  let query = adminSupabase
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
    .order(payload.sortBy, { ascending: payload.sortOrder === 'asc' });

  const activeConditions = payload.conditions.filter(isConditionPopulated);

  // Push safe scalar AND conditions directly to Supabase PostgREST when combinator is AND
  if (payload.combinator === 'AND') {
    for (const cond of activeConditions) {
      if (
        cond.field === 'programming_languages' ||
        cond.field === 'technical_skills' ||
        cond.field === 'internship_domain' ||
        cond.field === 'stipend'
      ) {
        continue;
      }

      const col =
        cond.field === 'internship_location' ? 'preferred_location' : cond.field;
      if (cond.operator === 'eq') {
        const v = Array.isArray(cond.value) ? cond.value[0] : cond.value;
        query = query.eq(col, v);
      } else if (cond.operator === 'neq') {
        const v = Array.isArray(cond.value) ? cond.value[0] : cond.value;
        query = query.neq(col, v);
      } else if (cond.operator === 'gte') {
        query = query.gte(col, Number(cond.value));
      } else if (cond.operator === 'lte') {
        query = query.lte(col, Number(cond.value));
      } else if (cond.operator === 'between') {
        const a = Number(cond.value);
        const b =
          cond.valueTo !== undefined && cond.valueTo !== '' ? Number(cond.valueTo) : a;
        query = query.gte(col, Math.min(a, b)).lte(col, Math.max(a, b));
      } else if (cond.operator === 'in') {
        const list = Array.isArray(cond.value) ? cond.value : [cond.value];
        query = query.in(col, list);
      } else if (cond.operator === 'ilike') {
        query = query.ilike(col, `%${String(cond.value).trim()}%`);
      }
    }
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Database query failed: ${error.message}`);
  }

  const normalized: StudentWithRelations[] = ((data as unknown[]) || []).map((row) => {
    const r = row as StudentWithRelations & {
      internship_preferences: StudentWithRelations['internship_preferences'] | StudentWithRelations['internship_preferences'][];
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

  // Apply exact deterministic predicate matching (handles OR, skills, COALESCE fields, search)
  const filtered = normalized.filter((student) => {
    const matchesConditions =
      activeConditions.length === 0
        ? true
        : payload.combinator === 'OR'
        ? activeConditions.some((c) => matchesCondition(student, c))
        : activeConditions.every((c) => matchesCondition(student, c));

    if (!matchesConditions) return false;
    if (payload.search && !matchesSearch(student, payload.search)) return false;
    return true;
  });

  filtered.sort((a, b) => compareStudents(a, b, payload.sortBy, payload.sortOrder));

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / payload.pageSize));
  const safePage = Math.min(payload.page, totalPages);
  const start = (safePage - 1) * payload.pageSize;
  const paginatedStudents = filtered.slice(start, start + payload.pageSize);

  return {
    allMatchingStudents: filtered,
    paginatedStudents,
    totalCount,
    page: safePage,
    pageSize: payload.pageSize,
    totalPages,
  };
}
