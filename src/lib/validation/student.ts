import { z } from 'zod';
import { INTERNSHIP_STATUS_OPTIONS, WORK_MODE_OPTIONS } from '@/types/student';

const optionalUrlSchema = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v === '' ? null : v ?? null))
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http:// or https:// URL' }
  );

const optionalString = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v === '' ? null : v ?? null));

const optionalNumber = z.preprocess(
  (val) => {
    if (val === '' || val === null || val === undefined) return null;
    const n = Number(val);
    return Number.isNaN(n) ? val : n;
  },
  z.number().finite().nullable().optional()
);

export const projectSchema = z.object({
  id: z.string().uuid().optional(),
  project_title: z.string().trim().min(2, 'Project title is required').max(150),
  description: z.string().trim().min(5, 'Project description is required').max(1500),
  technologies: z.array(z.string().trim().min(1)).default([]),
  github_url: optionalUrlSchema,
  live_url: optionalUrlSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  expectedRole: z.enum(['student', 'admin']).optional(),
});

export const accountRegisterSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Valid email address is required').toLowerCase(),
  mobile: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s()-]{10,16}$/, 'Enter a valid 10-15 digit mobile number'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password cannot exceed 72 characters'),
});

export const studentRegistrationSchema = z
  .object({
    // A. Personal
    full_name: z.string().trim().min(2, 'Full name is required').max(120),
    email: z.string().trim().email('Valid email address is required').toLowerCase(),
    mobile: z
      .string()
      .trim()
      .regex(/^[+]?[\d\s()-]{10,16}$/, 'Enter a valid 10-15 digit mobile number'),
    date_of_birth: optionalString,
    gender: optionalString,
    city: optionalString,
    state: optionalString,
    address: optionalString,

    // B. College
    enrollment_number: z
      .string()
      .trim()
      .min(3, 'Enrollment / Registration number is required')
      .max(60),
    college_name: z.string().trim().min(2, 'College name is required').max(200),
    university_name: z.string().trim().min(2, 'University name is required').max(200),
    degree: z.string().trim().min(1, 'Degree is required').max(80),
    branch: z.string().trim().min(1, 'Branch is required').max(120),
    current_academic_year: optionalString,
    current_semester: z.coerce
      .number()
      .int()
      .min(1, 'Semester must be at least 1')
      .max(12, 'Semester cannot exceed 12'),
    graduation_year: z.coerce
      .number()
      .int()
      .min(2000, 'Enter a valid graduation year')
      .max(2040, 'Enter a valid graduation year'),

    // C. Academic Performance
    percentage_10th: z.coerce
      .number()
      .min(0, '10th percentage must be >= 0')
      .max(100, '10th percentage must be <= 100'),
    percentage_12th: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
      z
        .number()
        .min(0, '12th percentage must be >= 0')
        .max(100, '12th percentage must be <= 100')
        .nullable()
        .optional()
    ),
    diploma_percentage: z.preprocess(
      (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
      z
        .number()
        .min(0, 'Diploma percentage must be >= 0')
        .max(100, 'Diploma percentage must be <= 100')
        .nullable()
        .optional()
    ),
    cgpa_scale: z.coerce
      .number()
      .refine((v) => v === 4 || v === 10, { message: 'CGPA scale must be 4 or 10' }),
    current_cgpa: z.coerce.number().min(0, 'CGPA cannot be negative'),
    number_of_backlogs: z.coerce.number().int().min(0, 'Backlogs cannot be negative'),
    active_backlogs: z.coerce.number().int().min(0, 'Active backlogs cannot be negative'),

    // D. Technical Skills
    programming_languages: z.array(z.string().trim().min(1)).default([]),
    technical_skills: z.array(z.string().trim().min(1)).default([]),
    frameworks: z.array(z.string().trim().min(1)).default([]),
    databases: z.array(z.string().trim().min(1)).default([]),
    cloud_skills: z.array(z.string().trim().min(1)).default([]),
    other_skills: z.array(z.string().trim().min(1)).default([]),

    // E. Projects
    has_projects: z.boolean().default(false),
    number_of_projects: z.coerce.number().int().min(0).default(0),
    projects: z.array(projectSchema).default([]),

    // F. Experience
    is_fresher: z.boolean().default(true),
    previous_internship: z.boolean().default(false),
    previous_work_experience: z.boolean().default(false),
    previous_company_name: optionalString,
    previous_internship_role: optionalString,
    previous_internship_duration: optionalString,
    experience_description: optionalString,

    // G. Internship Status
    internship_status: z.enum(INTERNSHIP_STATUS_OPTIONS),
    active_company_name: optionalString,
    active_internship_role: optionalString,
    active_internship_domain: optionalString,
    active_stipend: optionalNumber,
    active_duration: optionalString,
    active_start_date: optionalString,
    active_end_date: optionalString,

    preferred_domain: optionalString,
    preferred_location: optionalString,
    expected_stipend: optionalNumber,
    preferred_duration: optionalString,
    preferred_work_mode: z
      .enum(WORK_MODE_OPTIONS)
      .nullable()
      .optional()
      .or(z.literal('').transform(() => null)),

    // H. Additional Info
    linkedin_url: optionalUrlSchema,
    github_url: optionalUrlSchema,
    portfolio_url: optionalUrlSchema,
    resume_url: optionalString,
    additional_comments: optionalString,
  })
  .superRefine((data, ctx) => {
    if (data.current_cgpa > data.cgpa_scale) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['current_cgpa'],
        message: `CGPA cannot exceed selected grading scale (${data.cgpa_scale})`,
      });
    }

    if (data.active_backlogs > data.number_of_backlogs) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['active_backlogs'],
        message: 'Active backlogs cannot exceed total backlogs',
      });
    }

    if (data.active_stipend !== null && data.active_stipend !== undefined && data.active_stipend < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['active_stipend'],
        message: 'Stipend cannot be negative',
      });
    }

    if (data.expected_stipend !== null && data.expected_stipend !== undefined && data.expected_stipend < 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['expected_stipend'],
        message: 'Expected stipend cannot be negative',
      });
    }

    if (
      (data.internship_status === 'Already Placed' ||
        data.internship_status === 'Currently Doing Internship' ||
        data.internship_status === 'Completed Internship') &&
      !data.active_company_name
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['active_company_name'],
        message: 'Company name is required for the selected internship status',
      });
    }

    if (data.internship_status === 'Looking for Internship' && !data.preferred_domain) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['preferred_domain'],
        message: 'Preferred internship domain is required when looking for an internship',
      });
    }
  });

export type ValidatedStudentPayload = z.infer<typeof studentRegistrationSchema>;
