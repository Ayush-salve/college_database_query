export type UserRole = 'student' | 'admin';

export const DEGREE_OPTIONS = [
  'B.Tech',
  'B.E.',
  'BCA',
  'MCA',
  'B.Sc.',
  'M.Sc.',
  'M.Tech',
  'Diploma',
  'Other',
] as const;

export const BRANCH_OPTIONS = [
  'Computer Science Engineering',
  'Information Technology',
  'Artificial Intelligence and Data Science',
  'Artificial Intelligence and Machine Learning',
  'Electronics and Telecommunication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Other',
] as const;

export const PROGRAMMING_LANGUAGES = [
  'C',
  'C++',
  'Java',
  'Python',
  'JavaScript',
  'TypeScript',
  'C#',
  'PHP',
  'Other',
] as const;

export const TECHNICAL_DOMAINS = [
  'Web Development',
  'Mobile Development',
  'Salesforce Development',
  'Artificial Intelligence',
  'Machine Learning',
  'Data Science',
  'Cloud Computing',
  'Cybersecurity',
  'Blockchain',
  'Software Development',
  'Other',
] as const;

export const INTERNSHIP_STATUS_OPTIONS = [
  'Looking for Internship',
  'Already Placed',
  'Currently Doing Internship',
  'Completed Internship',
  'Not Interested Currently',
] as const;

export const WORK_MODE_OPTIONS = ['Remote', 'On-site', 'Hybrid'] as const;

export const GENDER_OPTIONS = [
  'Male',
  'Female',
  'Non-Binary',
  'Prefer not to say',
] as const;

export const ACADEMIC_YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Final Year',
] as const;

export const FRAMEWORK_SUGGESTIONS = [
  'React',
  'Next.js',
  'Angular',
  'Vue.js',
  'Node.js',
  'Express.js',
  'Django',
  'Flask',
  'FastAPI',
  'Spring Boot',
  'Flutter',
  'React Native',
  'TensorFlow',
  'PyTorch',
  'Tailwind CSS',
] as const;

export const DATABASE_SUGGESTIONS = [
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'SQLite',
  'Redis',
  'Firebase',
  'Supabase',
  'Oracle',
] as const;

export const CLOUD_SUGGESTIONS = [
  'AWS',
  'Google Cloud (GCP)',
  'Microsoft Azure',
  'Vercel',
  'Render',
  'Docker',
  'Kubernetes',
] as const;

export type InternshipStatus = (typeof INTERNSHIP_STATUS_OPTIONS)[number];
export type WorkMode = (typeof WORK_MODE_OPTIONS)[number];
export type SkillCategory =
  | 'programming_language'
  | 'technical_domain'
  | 'framework'
  | 'database'
  | 'cloud'
  | 'other';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  mobile: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface StudentProject {
  id?: string;
  student_id?: string;
  project_title: string;
  description: string;
  technologies: string[];
  github_url?: string | null;
  live_url?: string | null;
}

export interface StudentSkill {
  id?: string;
  student_id?: string;
  skill_name: string;
  skill_category: SkillCategory;
}

export interface InternshipExperience {
  id?: string;
  student_id?: string;
  experience_type: 'previous' | 'placed' | 'current' | 'completed';
  company_name: string;
  role: string;
  domain?: string | null;
  stipend?: number | null;
  duration?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  description?: string | null;
}

export interface InternshipPreference {
  id?: string;
  student_id?: string;
  preferred_domain?: string | null;
  preferred_location?: string | null;
  duration?: string | null;
  work_mode?: WorkMode | null;
  expected_stipend?: number | null;
}

export interface StudentRecord {
  id: string;
  profile_id: string;
  full_name: string;
  email: string;
  mobile: string;
  date_of_birth: string | null;
  gender: string | null;
  city: string | null;
  state: string | null;
  address: string | null;
  enrollment_number: string;
  college_name: string;
  university_name: string;
  degree: string;
  branch: string;
  current_academic_year: string | null;
  current_semester: number;
  graduation_year: number;
  percentage_10th: number;
  percentage_12th: number | null;
  diploma_percentage: number | null;
  cgpa_scale: number;
  current_cgpa: number;
  number_of_backlogs: number;
  active_backlogs: number;
  has_projects: boolean;
  number_of_projects: number;
  is_fresher: boolean;
  previous_internship: boolean;
  previous_work_experience: boolean;
  internship_status: InternshipStatus;
  preferred_domain: string | null;
  preferred_location: string | null;
  preferred_work_mode: WorkMode | null;
  expected_stipend: number | null;
  active_company_name: string | null;
  active_internship_role: string | null;
  active_internship_domain: string | null;
  active_stipend: number | null;
  active_duration: string | null;
  active_start_date: string | null;
  active_end_date: string | null;
  resume_url: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  portfolio_url: string | null;
  additional_comments: string | null;
  registration_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudentWithRelations extends StudentRecord {
  student_projects: StudentProject[];
  student_skills: StudentSkill[];
  internship_experiences: InternshipExperience[];
  internship_preferences: InternshipPreference | null;
}

export interface StudentRegistrationPayload {
  // A. Personal
  full_name: string;
  email: string;
  mobile: string;
  date_of_birth?: string | null;
  gender?: string | null;
  city?: string | null;
  state?: string | null;
  address?: string | null;

  // B. College
  enrollment_number: string;
  college_name: string;
  university_name: string;
  degree: string;
  branch: string;
  current_academic_year?: string | null;
  current_semester: number;
  graduation_year: number;

  // C. Academic Performance
  percentage_10th: number;
  percentage_12th?: number | null;
  diploma_percentage?: number | null;
  cgpa_scale: 4 | 10;
  current_cgpa: number;
  number_of_backlogs: number;
  active_backlogs: number;

  // D. Technical Skills
  programming_languages: string[];
  technical_skills: string[];
  frameworks: string[];
  databases: string[];
  cloud_skills: string[];
  other_skills: string[];

  // E. Projects
  has_projects: boolean;
  number_of_projects: number;
  projects: StudentProject[];

  // F. Experience
  is_fresher: boolean;
  previous_internship: boolean;
  previous_work_experience: boolean;
  previous_company_name?: string | null;
  previous_internship_role?: string | null;
  previous_internship_duration?: string | null;
  experience_description?: string | null;

  // G. Internship Status
  internship_status: InternshipStatus;
  active_company_name?: string | null;
  active_internship_role?: string | null;
  active_internship_domain?: string | null;
  active_stipend?: number | null;
  active_duration?: string | null;
  active_start_date?: string | null;
  active_end_date?: string | null;

  preferred_domain?: string | null;
  preferred_location?: string | null;
  expected_stipend?: number | null;
  preferred_duration?: string | null;
  preferred_work_mode?: WorkMode | null;

  // H. Additional Info
  linkedin_url?: string | null;
  github_url?: string | null;
  portfolio_url?: string | null;
  resume_url?: string | null;
  additional_comments?: string | null;
}
