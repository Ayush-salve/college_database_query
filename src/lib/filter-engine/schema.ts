import { z } from 'zod';
import {
  BRANCH_OPTIONS,
  DEGREE_OPTIONS,
  INTERNSHIP_STATUS_OPTIONS,
  PROGRAMMING_LANGUAGES,
  TECHNICAL_DOMAINS,
  WORK_MODE_OPTIONS,
} from '@/types/student';

export type FilterFieldKey =
  | 'degree'
  | 'branch'
  | 'college_name'
  | 'current_semester'
  | 'graduation_year'
  | 'current_cgpa'
  | 'percentage_10th'
  | 'percentage_12th'
  | 'number_of_backlogs'
  | 'programming_languages'
  | 'technical_skills'
  | 'number_of_projects'
  | 'is_fresher'
  | 'previous_internship'
  | 'internship_status'
  | 'internship_domain'
  | 'internship_location'
  | 'preferred_work_mode'
  | 'stipend'
  | 'city'
  | 'state';

export type FilterOperator =
  | 'eq'
  | 'neq'
  | 'gte'
  | 'lte'
  | 'between'
  | 'in'
  | 'ilike'
  | 'contains_any'
  | 'contains_all';

export type FilterValueType = 'enum' | 'text' | 'number' | 'boolean' | 'skill';

export interface FilterFieldDefinition {
  key: FilterFieldKey;
  label: string;
  sqlColumn: string;
  valueType: FilterValueType;
  allowedOperators: FilterOperator[];
  defaultOperator: FilterOperator;
  options?: readonly string[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}

export const FILTER_FIELD_REGISTRY: Record<FilterFieldKey, FilterFieldDefinition> = {
  degree: {
    key: 'degree',
    label: 'Degree',
    sqlColumn: 's.degree',
    valueType: 'enum',
    allowedOperators: ['eq', 'neq', 'in'],
    defaultOperator: 'in',
    options: DEGREE_OPTIONS,
  },
  branch: {
    key: 'branch',
    label: 'Branch',
    sqlColumn: 's.branch',
    valueType: 'enum',
    allowedOperators: ['eq', 'neq', 'in'],
    defaultOperator: 'in',
    options: BRANCH_OPTIONS,
  },
  college_name: {
    key: 'college_name',
    label: 'College Name',
    sqlColumn: 's.college_name',
    valueType: 'text',
    allowedOperators: ['ilike', 'eq'],
    defaultOperator: 'ilike',
    placeholder: 'e.g. VJTI, COEP',
  },
  current_semester: {
    key: 'current_semester',
    label: 'Current Semester',
    sqlColumn: 's.current_semester',
    valueType: 'number',
    allowedOperators: ['eq', 'gte', 'lte', 'between', 'in'],
    defaultOperator: 'eq',
    min: 1,
    max: 12,
    step: 1,
  },
  graduation_year: {
    key: 'graduation_year',
    label: 'Graduation Year',
    sqlColumn: 's.graduation_year',
    valueType: 'number',
    allowedOperators: ['eq', 'gte', 'lte', 'between', 'in'],
    defaultOperator: 'eq',
    min: 2020,
    max: 2035,
    step: 1,
  },
  current_cgpa: {
    key: 'current_cgpa',
    label: 'CGPA',
    sqlColumn: 's.current_cgpa',
    valueType: 'number',
    allowedOperators: ['gte', 'lte', 'eq', 'between'],
    defaultOperator: 'gte',
    min: 0,
    max: 10,
    step: 0.1,
  },
  percentage_10th: {
    key: 'percentage_10th',
    label: '10th Percentage',
    sqlColumn: 's.percentage_10th',
    valueType: 'number',
    allowedOperators: ['gte', 'lte', 'between'],
    defaultOperator: 'gte',
    min: 0,
    max: 100,
    step: 1,
  },
  percentage_12th: {
    key: 'percentage_12th',
    label: '12th Percentage',
    sqlColumn: 's.percentage_12th',
    valueType: 'number',
    allowedOperators: ['gte', 'lte', 'between'],
    defaultOperator: 'gte',
    min: 0,
    max: 100,
    step: 1,
  },
  number_of_backlogs: {
    key: 'number_of_backlogs',
    label: 'Number of Backlogs',
    sqlColumn: 's.number_of_backlogs',
    valueType: 'number',
    allowedOperators: ['eq', 'lte', 'gte', 'between'],
    defaultOperator: 'lte',
    min: 0,
    max: 20,
    step: 1,
  },
  programming_languages: {
    key: 'programming_languages',
    label: 'Programming Languages',
    sqlColumn: 'student_skills.skill_name',
    valueType: 'skill',
    allowedOperators: ['contains_any', 'contains_all'],
    defaultOperator: 'contains_any',
    options: PROGRAMMING_LANGUAGES,
  },
  technical_skills: {
    key: 'technical_skills',
    label: 'Technical Skills / Domains',
    sqlColumn: 'student_skills.skill_name',
    valueType: 'skill',
    allowedOperators: ['contains_any', 'contains_all'],
    defaultOperator: 'contains_any',
    options: TECHNICAL_DOMAINS,
  },
  number_of_projects: {
    key: 'number_of_projects',
    label: 'Number of Projects',
    sqlColumn: 's.number_of_projects',
    valueType: 'number',
    allowedOperators: ['gte', 'lte', 'eq', 'between'],
    defaultOperator: 'gte',
    min: 0,
    max: 30,
    step: 1,
  },
  is_fresher: {
    key: 'is_fresher',
    label: 'Fresher / Experienced',
    sqlColumn: 's.is_fresher',
    valueType: 'boolean',
    allowedOperators: ['eq'],
    defaultOperator: 'eq',
  },
  previous_internship: {
    key: 'previous_internship',
    label: 'Previous Internship Experience',
    sqlColumn: 's.previous_internship',
    valueType: 'boolean',
    allowedOperators: ['eq'],
    defaultOperator: 'eq',
  },
  internship_status: {
    key: 'internship_status',
    label: 'Current Internship Status',
    sqlColumn: 's.internship_status',
    valueType: 'enum',
    allowedOperators: ['eq', 'neq', 'in'],
    defaultOperator: 'in',
    options: INTERNSHIP_STATUS_OPTIONS,
  },
  internship_domain: {
    key: 'internship_domain',
    label: 'Internship Domain',
    sqlColumn: 'COALESCE(s.active_internship_domain, s.preferred_domain)',
    valueType: 'enum',
    allowedOperators: ['eq', 'in', 'ilike'],
    defaultOperator: 'in',
    options: TECHNICAL_DOMAINS,
  },
  internship_location: {
    key: 'internship_location',
    label: 'Internship Location',
    sqlColumn: 's.preferred_location',
    valueType: 'text',
    allowedOperators: ['ilike', 'eq'],
    defaultOperator: 'ilike',
    placeholder: 'e.g. Pune, Bengaluru, Remote',
  },
  preferred_work_mode: {
    key: 'preferred_work_mode',
    label: 'Internship Work Mode',
    sqlColumn: 's.preferred_work_mode',
    valueType: 'enum',
    allowedOperators: ['eq', 'in'],
    defaultOperator: 'in',
    options: WORK_MODE_OPTIONS,
  },
  stipend: {
    key: 'stipend',
    label: 'Stipend Range',
    sqlColumn: 'COALESCE(s.active_stipend, s.expected_stipend)',
    valueType: 'number',
    allowedOperators: ['gte', 'lte', 'between'],
    defaultOperator: 'between',
    min: 0,
    max: 200000,
    step: 1000,
  },
  city: {
    key: 'city',
    label: 'City',
    sqlColumn: 's.city',
    valueType: 'text',
    allowedOperators: ['ilike', 'eq'],
    defaultOperator: 'ilike',
    placeholder: 'e.g. Mumbai',
  },
  state: {
    key: 'state',
    label: 'State',
    sqlColumn: 's.state',
    valueType: 'text',
    allowedOperators: ['ilike', 'eq'],
    defaultOperator: 'ilike',
    placeholder: 'e.g. Maharashtra',
  },
};

export const FILTER_FIELD_LIST = Object.values(FILTER_FIELD_REGISTRY);

export const SORTABLE_FIELDS = [
  'current_cgpa',
  'full_name',
  'graduation_year',
  'number_of_projects',
  'percentage_10th',
  'created_at',
] as const;

export type SortableField = (typeof SORTABLE_FIELDS)[number];

export const filterConditionSchema = z
  .object({
    id: z.string().min(1),
    field: z.enum(Object.keys(FILTER_FIELD_REGISTRY) as [FilterFieldKey, ...FilterFieldKey[]]),
    operator: z.enum([
      'eq',
      'neq',
      'gte',
      'lte',
      'between',
      'in',
      'ilike',
      'contains_any',
      'contains_all',
    ]),
    value: z.union([
      z.string(),
      z.number(),
      z.boolean(),
      z.array(z.union([z.string(), z.number()])),
    ]),
    valueTo: z.union([z.string(), z.number()]).optional(),
  })
  .superRefine((cond, ctx) => {
    const def = FILTER_FIELD_REGISTRY[cond.field];
    if (!def.allowedOperators.includes(cond.operator)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Operator '${cond.operator}' is not allowed for field '${cond.field}'`,
      });
    }
  });

export const filterQueryPayloadSchema = z.object({
  combinator: z.enum(['AND', 'OR']).default('AND'),
  conditions: z.array(filterConditionSchema).default([]),
  search: z.string().trim().max(120).optional().default(''),
  sortBy: z.enum(SORTABLE_FIELDS).default('current_cgpa'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(200).default(15),
});

export type FilterCondition = z.infer<typeof filterConditionSchema>;
export type FilterQueryPayload = z.infer<typeof filterQueryPayloadSchema>;
