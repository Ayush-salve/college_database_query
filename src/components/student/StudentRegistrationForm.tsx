'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  Check,
  Code2,
  FileUp,
  FolderGit2,
  GraduationCap,
  Link2,
  Loader2,
  Plus,
  Save,
  Trash2,
  User,
  Award,
} from 'lucide-react';
import {
  ACADEMIC_YEAR_OPTIONS,
  BRANCH_OPTIONS,
  CLOUD_SUGGESTIONS,
  DATABASE_SUGGESTIONS,
  DEGREE_OPTIONS,
  FRAMEWORK_SUGGESTIONS,
  GENDER_OPTIONS,
  INTERNSHIP_STATUS_OPTIONS,
  PROGRAMMING_LANGUAGES,
  TECHNICAL_DOMAINS,
  WORK_MODE_OPTIONS,
  type InternshipStatus,
  type StudentProject,
  type StudentWithRelations,
  type WorkMode,
} from '@/types/student';
import { useToast } from '@/components/ui/ToastProvider';

export type RegistrationFormMode =
  | 'public_signup'
  | 'student_create'
  | 'student_edit'
  | 'admin_edit';

interface StudentRegistrationFormProps {
  mode: RegistrationFormMode;
  initialStudent?: StudentWithRelations | null;
  defaultProfile?: {
    full_name: string;
    email: string;
    mobile?: string | null;
  };
  onSuccess?: (student: StudentWithRelations) => void;
}

interface FormState {
  password: string;
  confirmPassword: string;
  // A. Personal
  full_name: string;
  email: string;
  mobile: string;
  date_of_birth: string;
  gender: string;
  city: string;
  state: string;
  address: string;
  // B. College
  enrollment_number: string;
  college_name: string;
  university_name: string;
  degree: string;
  branch: string;
  current_academic_year: string;
  current_semester: number;
  graduation_year: number;
  // C. Academic Performance
  percentage_10th: string;
  percentage_12th: string;
  diploma_percentage: string;
  cgpa_scale: 4 | 10;
  current_cgpa: string;
  number_of_backlogs: number;
  active_backlogs: number;
  // D. Technical Skills
  programming_languages: string[];
  technical_skills: string[];
  frameworks: string[];
  databases: string[];
  cloud_skills: string[];
  other_skills_text: string;
  // E. Projects
  has_projects: boolean;
  number_of_projects: number;
  projects: StudentProject[];
  // F. Experience
  is_fresher: boolean;
  previous_internship: boolean;
  previous_work_experience: boolean;
  previous_company_name: string;
  previous_internship_role: string;
  previous_internship_duration: string;
  experience_description: string;
  // G. Internship Status
  internship_status: InternshipStatus;
  active_company_name: string;
  active_internship_role: string;
  active_internship_domain: string;
  active_stipend: string;
  active_duration: string;
  active_start_date: string;
  active_end_date: string;
  preferred_domain: string;
  preferred_location: string;
  expected_stipend: string;
  preferred_duration: string;
  preferred_work_mode: WorkMode | '';
  // H. Additional Info
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  resume_url: string;
  additional_comments: string;
}

function buildInitialState(
  initialStudent?: StudentWithRelations | null,
  defaultProfile?: { full_name: string; email: string; mobile?: string | null }
): FormState {
  const skills = initialStudent?.student_skills || [];
  const byCat = (cat: string) =>
    skills.filter((s) => s.skill_category === cat).map((s) => s.skill_name);

  const prevExp = (initialStudent?.internship_experiences || []).find(
    (e) => e.experience_type === 'previous'
  );

  return {
    password: '',
    confirmPassword: '',
    full_name: initialStudent?.full_name || defaultProfile?.full_name || '',
    email: initialStudent?.email || defaultProfile?.email || '',
    mobile: initialStudent?.mobile || defaultProfile?.mobile || '',
    date_of_birth: initialStudent?.date_of_birth || '',
    gender: initialStudent?.gender || '',
    city: initialStudent?.city || '',
    state: initialStudent?.state || '',
    address: initialStudent?.address || '',

    enrollment_number: initialStudent?.enrollment_number || '',
    college_name: initialStudent?.college_name || '',
    university_name: initialStudent?.university_name || '',
    degree: initialStudent?.degree || 'B.Tech',
    branch: initialStudent?.branch || 'Computer Science Engineering',
    current_academic_year: initialStudent?.current_academic_year || '3rd Year',
    current_semester: initialStudent?.current_semester || 6,
    graduation_year: initialStudent?.graduation_year || new Date().getFullYear() + 1,

    percentage_10th:
      initialStudent?.percentage_10th !== undefined ? String(initialStudent.percentage_10th) : '',
    percentage_12th:
      initialStudent?.percentage_12th !== null && initialStudent?.percentage_12th !== undefined
        ? String(initialStudent.percentage_12th)
        : '',
    diploma_percentage:
      initialStudent?.diploma_percentage !== null &&
      initialStudent?.diploma_percentage !== undefined
        ? String(initialStudent.diploma_percentage)
        : '',
    cgpa_scale: initialStudent?.cgpa_scale === 4 ? 4 : 10,
    current_cgpa:
      initialStudent?.current_cgpa !== undefined ? String(initialStudent.current_cgpa) : '',
    number_of_backlogs: initialStudent?.number_of_backlogs ?? 0,
    active_backlogs: initialStudent?.active_backlogs ?? 0,

    programming_languages: byCat('programming_language'),
    technical_skills: byCat('technical_domain'),
    frameworks: byCat('framework'),
    databases: byCat('database'),
    cloud_skills: byCat('cloud'),
    other_skills_text: byCat('other').join(', '),

    has_projects: initialStudent?.has_projects ?? false,
    number_of_projects: initialStudent?.number_of_projects ?? 0,
    projects: initialStudent?.student_projects?.length
      ? initialStudent.student_projects.map((p) => ({
          project_title: p.project_title,
          description: p.description,
          technologies: p.technologies || [],
          github_url: p.github_url || '',
          live_url: p.live_url || '',
        }))
      : [],

    is_fresher: initialStudent?.is_fresher ?? true,
    previous_internship: initialStudent?.previous_internship ?? false,
    previous_work_experience: initialStudent?.previous_work_experience ?? false,
    previous_company_name: prevExp?.company_name || '',
    previous_internship_role: prevExp?.role || '',
    previous_internship_duration: prevExp?.duration || '',
    experience_description: prevExp?.description || '',

    internship_status: initialStudent?.internship_status || 'Looking for Internship',
    active_company_name: initialStudent?.active_company_name || '',
    active_internship_role: initialStudent?.active_internship_role || '',
    active_internship_domain: initialStudent?.active_internship_domain || '',
    active_stipend:
      initialStudent?.active_stipend !== null && initialStudent?.active_stipend !== undefined
        ? String(initialStudent.active_stipend)
        : '',
    active_duration: initialStudent?.active_duration || '',
    active_start_date: initialStudent?.active_start_date || '',
    active_end_date: initialStudent?.active_end_date || '',
    preferred_domain:
      initialStudent?.preferred_domain ||
      initialStudent?.internship_preferences?.preferred_domain ||
      '',
    preferred_location:
      initialStudent?.preferred_location ||
      initialStudent?.internship_preferences?.preferred_location ||
      '',
    expected_stipend:
      initialStudent?.expected_stipend !== null && initialStudent?.expected_stipend !== undefined
        ? String(initialStudent.expected_stipend)
        : '',
    preferred_duration: initialStudent?.internship_preferences?.duration || '',
    preferred_work_mode:
      initialStudent?.preferred_work_mode ||
      initialStudent?.internship_preferences?.work_mode ||
      '',

    linkedin_url: initialStudent?.linkedin_url || '',
    github_url: initialStudent?.github_url || '',
    portfolio_url: initialStudent?.portfolio_url || '',
    resume_url: initialStudent?.resume_url || '',
    additional_comments: initialStudent?.additional_comments || '',
  };
}

export function StudentRegistrationForm({
  mode,
  initialStudent,
  defaultProfile,
  onSuccess,
}: StudentRegistrationFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [form, setForm] = useState<FormState>(() =>
    buildInitialState(initialStudent, defaultProfile)
  );
  const [submitting, setSubmitting] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [projectTechInput, setProjectTechInput] = useState<Record<number, string>>({});

  const isEmailLocked = mode === 'student_create' || mode === 'student_edit';

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleMultiSkill = (
    key: 'programming_languages' | 'technical_skills' | 'frameworks' | 'databases' | 'cloud_skills',
    item: string
  ) => {
    setForm((prev) => {
      const exists = prev[key].includes(item);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((x) => x !== item) : [...prev[key], item],
      };
    });
  };

  const addProjectEntry = () => {
    setForm((prev) => {
      const nextProjects = [
        ...prev.projects,
        {
          project_title: '',
          description: '',
          technologies: [],
          github_url: '',
          live_url: '',
        },
      ];
      return {
        ...prev,
        has_projects: true,
        number_of_projects: Math.max(prev.number_of_projects, nextProjects.length),
        projects: nextProjects,
      };
    });
  };

  const updateProject = (idx: number, patch: Partial<StudentProject>) => {
    setForm((prev) => ({
      ...prev,
      projects: prev.projects.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    }));
  };

  const removeProject = (idx: number) => {
    setForm((prev) => {
      const next = prev.projects.filter((_, i) => i !== idx);
      return {
        ...prev,
        projects: next,
        number_of_projects: next.length,
      };
    });
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (mode === 'public_signup') {
      showToast({
        type: 'info',
        title: 'Resume URL or Upload After Signup',
        description:
          'You can paste a Resume URL now, or upload a PDF file directly from your Student Dashboard after creating your account.',
      });
      return;
    }

    setUploadingResume(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/student/resume', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({ type: 'error', title: 'Upload Failed', description: data.error });
      } else {
        setField('resume_url', data.storagePath);
        showToast({
          type: 'success',
          title: 'Resume Uploaded',
          description: `${file.name} stored securely.`,
        });
      }
    } catch {
      showToast({
        type: 'error',
        title: 'Upload Failed',
        description: 'Network error while uploading resume.',
      });
    } finally {
      setUploadingResume(false);
    }
  };

  const validationWarnings = useMemo(() => {
    const warnings: string[] = [];
    const cgpa = Number(form.current_cgpa);
    if (form.current_cgpa !== '' && (Number.isNaN(cgpa) || cgpa < 0 || cgpa > form.cgpa_scale)) {
      warnings.push(`CGPA must be between 0 and ${form.cgpa_scale}.`);
    }
    if (form.active_backlogs > form.number_of_backlogs) {
      warnings.push('Active backlogs cannot exceed total backlogs.');
    }
    return warnings;
  }, [form.current_cgpa, form.cgpa_scale, form.active_backlogs, form.number_of_backlogs]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    if (mode === 'public_signup') {
      if (form.password.length < 8) {
        const msg = 'Password must be at least 8 characters long.';
        setFormError(msg);
        showToast({ type: 'error', title: 'Validation Error', description: msg });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (form.password !== form.confirmPassword) {
        const msg = 'Passwords do not match.';
        setFormError(msg);
        showToast({ type: 'error', title: 'Validation Error', description: msg });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    if (validationWarnings.length > 0) {
      setFormError(validationWarnings[0]);
      showToast({
        type: 'error',
        title: 'Validation Error',
        description: validationWarnings[0],
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);

    const payload = {
      ...(mode === 'public_signup' ? { password: form.password } : {}),
      full_name: form.full_name,
      email: form.email,
      mobile: form.mobile,
      date_of_birth: form.date_of_birth || null,
      gender: form.gender || null,
      city: form.city || null,
      state: form.state || null,
      address: form.address || null,

      enrollment_number: form.enrollment_number,
      college_name: form.college_name,
      university_name: form.university_name,
      degree: form.degree,
      branch: form.branch,
      current_academic_year: form.current_academic_year || null,
      current_semester: Number(form.current_semester),
      graduation_year: Number(form.graduation_year),

      percentage_10th: Number(form.percentage_10th),
      percentage_12th: form.percentage_12th !== '' ? Number(form.percentage_12th) : null,
      diploma_percentage:
        form.diploma_percentage !== '' ? Number(form.diploma_percentage) : null,
      cgpa_scale: form.cgpa_scale,
      current_cgpa: Number(form.current_cgpa),
      number_of_backlogs: Number(form.number_of_backlogs),
      active_backlogs: Number(form.active_backlogs),

      programming_languages: form.programming_languages,
      technical_skills: form.technical_skills,
      frameworks: form.frameworks,
      databases: form.databases,
      cloud_skills: form.cloud_skills,
      other_skills: form.other_skills_text
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),

      has_projects: form.has_projects,
      number_of_projects: form.has_projects
        ? Math.max(Number(form.number_of_projects), form.projects.length)
        : 0,
      projects: form.has_projects
        ? form.projects.map((p, idx) => {
            const extraTech = (projectTechInput[idx] || '')
              .split(',')
              .map((t) => t.trim())
              .filter(Boolean);
            const merged = Array.from(new Set([...(p.technologies || []), ...extraTech]));
            return {
              ...p,
              technologies: merged,
            };
          })
        : [],

      is_fresher: form.is_fresher,
      previous_internship: form.previous_internship,
      previous_work_experience: form.previous_work_experience,
      previous_company_name: form.previous_company_name || null,
      previous_internship_role: form.previous_internship_role || null,
      previous_internship_duration: form.previous_internship_duration || null,
      experience_description: form.experience_description || null,

      internship_status: form.internship_status,
      active_company_name: form.active_company_name || null,
      active_internship_role: form.active_internship_role || null,
      active_internship_domain: form.active_internship_domain || null,
      active_stipend: form.active_stipend !== '' ? Number(form.active_stipend) : null,
      active_duration: form.active_duration || null,
      active_start_date: form.active_start_date || null,
      active_end_date: form.active_end_date || null,

      preferred_domain: form.preferred_domain || null,
      preferred_location: form.preferred_location || null,
      expected_stipend: form.expected_stipend !== '' ? Number(form.expected_stipend) : null,
      preferred_duration: form.preferred_duration || null,
      preferred_work_mode: form.preferred_work_mode || null,

      linkedin_url: form.linkedin_url || null,
      github_url: form.github_url || null,
      portfolio_url: form.portfolio_url || null,
      resume_url: form.resume_url || null,
      additional_comments: form.additional_comments || null,
    };

    try {
      const endpoint =
        mode === 'public_signup'
          ? '/api/auth/register'
          : mode === 'student_create'
          ? '/api/student/register'
          : mode === 'student_edit'
          ? '/api/student/profile'
          : `/api/admin/students/${initialStudent?.id}`;

      const method =
        mode === 'public_signup' || mode === 'student_create' ? 'POST' : 'PUT';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Failed to save registration.');
        if (data.details) setFieldErrors(data.details);
        showToast({
          type: 'error',
          title: 'Submission Error',
          description: data.error || 'Please check highlighted fields.',
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setSubmitting(false);
        return;
      }

      showToast({
        type: 'success',
        title: 'Saved Successfully',
        description: data.message,
      });

      if (onSuccess && data.student) {
        onSuccess(data.student);
      } else if (mode === 'public_signup') {
        window.location.assign(data.redirectTo || '/student/dashboard');
      } else if (mode === 'student_create' || mode === 'student_edit') {
        router.push('/student/registration');
        router.refresh();
      }
    } catch {
      setFormError('Network error while saving registration.');
      showToast({
        type: 'error',
        title: 'Network Error',
        description: 'Could not reach the server.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {formError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
          <p className="font-semibold">{formError}</p>
          {Object.keys(fieldErrors).length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
              {Object.entries(fieldErrors).map(([field, errs]) => (
                <li key={field}>
                  <span className="font-medium">{field}:</span> {errs.join(', ')}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Account Credentials for Public Registration */}
      {mode === 'public_signup' && (
        <section className="card-surface p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
            <User className="h-5 w-5 text-brand-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Portal Account Setup
              </h2>
              <p className="text-xs text-slate-500">
                Create your login credentials to access and edit your registration later
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setField('password', e.target.value)}
                placeholder="Minimum 8 characters"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Confirm Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={form.confirmPassword}
                onChange={(e) => setField('confirmPassword', e.target.value)}
                placeholder="Re-enter password"
                className="input-field"
              />
            </div>
          </div>
        </section>
      )}

      {/* Section A: Personal Information */}
      <section className="card-surface p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
          <User className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            A. Personal Information
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setField('full_name', e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Email Address <span className="text-rose-500">*</span>
            </label>
            <input
              type="email"
              required
              disabled={isEmailLocked}
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="student@college.edu"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Mobile Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              required
              value={form.mobile}
              onChange={(e) => setField('mobile', e.target.value)}
              placeholder="10-digit mobile number"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Date of Birth</label>
            <input
              type="date"
              value={form.date_of_birth}
              onChange={(e) => setField('date_of_birth', e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Gender</label>
            <select
              value={form.gender}
              onChange={(e) => setField('gender', e.target.value)}
              className="input-field"
            >
              <option value="">Select Gender</option>
              {GENDER_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setField('city', e.target.value)}
              placeholder="e.g. Pune"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">State</label>
            <input
              type="text"
              value={form.state}
              onChange={(e) => setField('state', e.target.value)}
              placeholder="e.g. Maharashtra"
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setField('address', e.target.value)}
              placeholder="Street, Area, Pincode"
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* Section B: College Information */}
      <section className="card-surface p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
          <GraduationCap className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            B. College Information
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              College Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.college_name}
              onChange={(e) => setField('college_name', e.target.value)}
              placeholder="e.g. College of Engineering Pune"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              University Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.university_name}
              onChange={(e) => setField('university_name', e.target.value)}
              placeholder="e.g. Savitribai Phule Pune University"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Enrollment / Registration Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.enrollment_number}
              onChange={(e) => setField('enrollment_number', e.target.value)}
              placeholder="e.g. EN2023CS045"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Degree <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={form.degree}
              onChange={(e) => setField('degree', e.target.value)}
              className="input-field"
            >
              {DEGREE_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Branch <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={form.branch}
              onChange={(e) => setField('branch', e.target.value)}
              className="input-field"
            >
              {BRANCH_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Current Academic Year</label>
            <select
              value={form.current_academic_year}
              onChange={(e) => setField('current_academic_year', e.target.value)}
              className="input-field"
            >
              {ACADEMIC_YEAR_OPTIONS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Current Semester <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              min={1}
              max={12}
              value={form.current_semester}
              onChange={(e) => setField('current_semester', Number(e.target.value))}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Expected Graduation Year <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              min={2020}
              max={2035}
              value={form.graduation_year}
              onChange={(e) => setField('graduation_year', Number(e.target.value))}
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* Section C: Academic Performance */}
      <section className="card-surface p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
          <Award className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            C. Academic Performance
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              10th Percentage <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min={0}
              max={100}
              required
              value={form.percentage_10th}
              onChange={(e) => setField('percentage_10th', e.target.value)}
              placeholder="0 - 100"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">12th Percentage</label>
            <input
              type="number"
              step="0.01"
              min={0}
              max={100}
              value={form.percentage_12th}
              onChange={(e) => setField('percentage_12th', e.target.value)}
              placeholder="0 - 100"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Diploma Percentage (Optional)
            </label>
            <input
              type="number"
              step="0.01"
              min={0}
              max={100}
              value={form.diploma_percentage}
              onChange={(e) => setField('diploma_percentage', e.target.value)}
              placeholder="0 - 100"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              CGPA Scale <span className="text-rose-500">*</span>
            </label>
            <select
              value={form.cgpa_scale}
              onChange={(e) => setField('cgpa_scale', Number(e.target.value) === 4 ? 4 : 10)}
              className="input-field"
            >
              <option value={10}>10-Point Scale</option>
              <option value={4}>4-Point Scale</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Current CGPA <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min={0}
              max={form.cgpa_scale}
              required
              value={form.current_cgpa}
              onChange={(e) => setField('current_cgpa', e.target.value)}
              placeholder={`0 - ${form.cgpa_scale}`}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Total Backlogs</label>
            <input
              type="number"
              min={0}
              required
              value={form.number_of_backlogs}
              onChange={(e) => setField('number_of_backlogs', Math.max(0, Number(e.target.value)))}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Active Backlogs</label>
            <input
              type="number"
              min={0}
              max={form.number_of_backlogs}
              required
              value={form.active_backlogs}
              onChange={(e) => setField('active_backlogs', Math.max(0, Number(e.target.value)))}
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* Section D: Technical Skills */}
      <section className="card-surface p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
          <Code2 className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            D. Technical Skills
          </h2>
        </div>

        <div className="space-y-6">
          {[
            {
              title: 'Programming Languages',
              key: 'programming_languages' as const,
              options: PROGRAMMING_LANGUAGES,
            },
            {
              title: 'Technical Domains & Core Skills',
              key: 'technical_skills' as const,
              options: TECHNICAL_DOMAINS,
            },
            {
              title: 'Frameworks & Technologies',
              key: 'frameworks' as const,
              options: FRAMEWORK_SUGGESTIONS,
            },
            {
              title: 'Database Knowledge',
              key: 'databases' as const,
              options: DATABASE_SUGGESTIONS,
            },
            {
              title: 'Cloud & DevOps Knowledge',
              key: 'cloud_skills' as const,
              options: CLOUD_SUGGESTIONS,
            },
          ].map((group) => (
            <div key={group.key}>
              <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                {group.title}
              </label>
              <div className="flex flex-wrap gap-2">
                {group.options.map((opt) => {
                  const selected = form[group.key].includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleMultiSkill(group.key, opt)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                          : 'border-slate-300 bg-white text-slate-700 hover:border-brand-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Other Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.other_skills_text}
              onChange={(e) => setField('other_skills_text', e.target.value)}
              placeholder="e.g. GraphQL, Linux, Figma, CI/CD"
              className="input-field"
            />
          </div>
        </div>
      </section>

      {/* Section E: Project Information */}
      <section className="card-surface p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <FolderGit2 className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              E. Project Information
            </h2>
          </div>
          {form.has_projects && (
            <button type="button" onClick={addProjectEntry} className="btn-secondary text-xs">
              <Plus className="h-4 w-4" />
              Add Project
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Have you completed any projects?
            </label>
            <select
              value={form.has_projects ? 'yes' : 'no'}
              onChange={(e) => {
                const yes = e.target.value === 'yes';
                setField('has_projects', yes);
                if (yes && form.projects.length === 0) {
                  addProjectEntry();
                }
              }}
              className="input-field"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
          {form.has_projects && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">Number of Projects</label>
              <input
                type="number"
                min={form.projects.length}
                value={Math.max(form.number_of_projects, form.projects.length)}
                onChange={(e) =>
                  setField('number_of_projects', Math.max(0, Number(e.target.value)))
                }
                className="input-field"
              />
            </div>
          )}
        </div>

        {form.has_projects && (
          <div className="mt-5 space-y-4">
            {form.projects.map((proj, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Project #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeProject(idx)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Project Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={proj.project_title}
                      onChange={(e) =>
                        updateProject(idx, { project_title: e.target.value })
                      }
                      placeholder="e.g. Smart Attendance System"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Technologies Used (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={
                        projectTechInput[idx] !== undefined
                          ? projectTechInput[idx]
                          : proj.technologies.join(', ')
                      }
                      onChange={(e) => {
                        setProjectTechInput((prev) => ({
                          ...prev,
                          [idx]: e.target.value,
                        }));
                        updateProject(idx, {
                          technologies: e.target.value
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean),
                        });
                      }}
                      placeholder="React, Node.js, PostgreSQL"
                      className="input-field"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium">
                      Project Description <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={proj.description}
                      onChange={(e) => updateProject(idx, { description: e.target.value })}
                      placeholder="Briefly describe architecture, impact, and features..."
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      GitHub Repository URL
                    </label>
                    <input
                      type="url"
                      value={proj.github_url || ''}
                      onChange={(e) => updateProject(idx, { github_url: e.target.value })}
                      placeholder="https://github.com/username/repo"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Live Project URL</label>
                    <input
                      type="url"
                      value={proj.live_url || ''}
                      onChange={(e) => updateProject(idx, { live_url: e.target.value })}
                      placeholder="https://my-project.onrender.com"
                      className="input-field"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section F: Experience Information */}
      <section className="card-surface p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
          <Briefcase className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            F. Experience Information
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Are you a fresher?</label>
            <select
              value={form.is_fresher ? 'yes' : 'no'}
              onChange={(e) => setField('is_fresher', e.target.value === 'yes')}
              className="input-field"
            >
              <option value="yes">Yes (Fresher)</option>
              <option value="no">No (Experienced)</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Previous Internship Experience?
            </label>
            <select
              value={form.previous_internship ? 'yes' : 'no'}
              onChange={(e) => {
                const yes = e.target.value === 'yes';
                setField('previous_internship', yes);
                if (yes) setField('is_fresher', false);
              }}
              className="input-field"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Previous Work Experience?
            </label>
            <select
              value={form.previous_work_experience ? 'yes' : 'no'}
              onChange={(e) => {
                const yes = e.target.value === 'yes';
                setField('previous_work_experience', yes);
                if (yes) setField('is_fresher', false);
              }}
              className="input-field"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
        </div>

        {(form.previous_internship || form.previous_work_experience) && (
          <div className="mt-4 grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Company Name</label>
              <input
                type="text"
                value={form.previous_company_name}
                onChange={(e) => setField('previous_company_name', e.target.value)}
                placeholder="e.g. Acme Tech"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Role</label>
              <input
                type="text"
                value={form.previous_internship_role}
                onChange={(e) => setField('previous_internship_role', e.target.value)}
                placeholder="e.g. Software Developer Intern"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Duration</label>
              <input
                type="text"
                value={form.previous_internship_duration}
                onChange={(e) => setField('previous_internship_duration', e.target.value)}
                placeholder="e.g. 3 Months"
                className="input-field"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="mb-1.5 block text-sm font-medium">
                Experience Description (Optional)
              </label>
              <textarea
                rows={2}
                value={form.experience_description}
                onChange={(e) => setField('experience_description', e.target.value)}
                placeholder="Key responsibilities and accomplishments..."
                className="input-field"
              />
            </div>
          </div>
        )}
      </section>

      {/* Section G: Internship Status */}
      <section className="card-surface p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
          <Briefcase className="h-5 w-5 text-brand-600" />
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              G. Current Internship Status
            </h2>
            <p className="text-xs text-slate-500">
              Used directly for placement tracking and eligibility segregation
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Current Internship Status <span className="text-rose-500">*</span>
            </label>
            <select
              required
              value={form.internship_status}
              onChange={(e) =>
                setField('internship_status', e.target.value as InternshipStatus)
              }
              className="input-field"
            >
              {INTERNSHIP_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {form.internship_status === 'Looking for Internship' && (
          <div className="mt-4 grid gap-4 rounded-xl border border-brand-100 bg-brand-50/40 p-4 dark:border-brand-900/50 dark:bg-brand-950/20 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Preferred Internship Domain <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={form.preferred_domain}
                onChange={(e) => setField('preferred_domain', e.target.value)}
                className="input-field"
              >
                <option value="">Select Domain</option>
                {TECHNICAL_DOMAINS.map((dom) => (
                  <option key={dom} value={dom}>
                    {dom}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Preferred Location</label>
              <input
                type="text"
                value={form.preferred_location}
                onChange={(e) => setField('preferred_location', e.target.value)}
                placeholder="e.g. Pune, Bengaluru, Remote"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Expected Monthly Stipend (INR)
              </label>
              <input
                type="number"
                min={0}
                value={form.expected_stipend}
                onChange={(e) => setField('expected_stipend', e.target.value)}
                placeholder="e.g. 20000"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Internship Duration Preference
              </label>
              <input
                type="text"
                value={form.preferred_duration}
                onChange={(e) => setField('preferred_duration', e.target.value)}
                placeholder="e.g. 3 Months / 6 Months"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Work Mode</label>
              <select
                value={form.preferred_work_mode}
                onChange={(e) =>
                  setField('preferred_work_mode', e.target.value as WorkMode | '')
                }
                className="input-field"
              >
                <option value="">Select Work Mode</option>
                {WORK_MODE_OPTIONS.map((wm) => (
                  <option key={wm} value={wm}>
                    {wm}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {(form.internship_status === 'Already Placed' ||
          form.internship_status === 'Currently Doing Internship' ||
          form.internship_status === 'Completed Internship') && (
          <div className="mt-4 grid gap-4 rounded-xl border border-emerald-200/70 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Company Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.active_company_name}
                onChange={(e) => setField('active_company_name', e.target.value)}
                placeholder="e.g. CloudScale Systems"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Internship Role</label>
              <input
                type="text"
                value={form.active_internship_role}
                onChange={(e) => setField('active_internship_role', e.target.value)}
                placeholder="e.g. SDE Intern"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Internship Domain</label>
              <select
                value={form.active_internship_domain}
                onChange={(e) => setField('active_internship_domain', e.target.value)}
                className="input-field"
              >
                <option value="">Select Domain</option>
                {TECHNICAL_DOMAINS.map((dom) => (
                  <option key={dom} value={dom}>
                    {dom}
                  </option>
                ))}
              </select>
            </div>

            {form.internship_status !== 'Completed Internship' && (
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Monthly Stipend (INR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.active_stipend}
                  onChange={(e) => setField('active_stipend', e.target.value)}
                  placeholder="e.g. 30000"
                  className="input-field"
                />
              </div>
            )}

            {(form.internship_status === 'Already Placed' ||
              form.internship_status === 'Completed Internship') && (
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  Internship Duration
                </label>
                <input
                  type="text"
                  value={form.active_duration}
                  onChange={(e) => setField('active_duration', e.target.value)}
                  placeholder="e.g. 6 Months"
                  className="input-field"
                />
              </div>
            )}

            {(form.internship_status === 'Already Placed' ||
              form.internship_status === 'Currently Doing Internship') && (
              <div>
                <label className="mb-1.5 block text-sm font-medium">
                  {form.internship_status === 'Already Placed'
                    ? 'Joining Date'
                    : 'Start Date'}
                </label>
                <input
                  type="date"
                  value={form.active_start_date}
                  onChange={(e) => setField('active_start_date', e.target.value)}
                  className="input-field"
                />
              </div>
            )}

            {form.internship_status === 'Currently Doing Internship' && (
              <div>
                <label className="mb-1.5 block text-sm font-medium">Expected End Date</label>
                <input
                  type="date"
                  value={form.active_end_date}
                  onChange={(e) => setField('active_end_date', e.target.value)}
                  className="input-field"
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section H: Additional Information */}
      <section className="card-surface p-6">
        <div className="mb-5 flex items-center gap-2.5 border-b border-slate-200 pb-3 dark:border-slate-800">
          <Link2 className="h-5 w-5 text-brand-600" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            H. Additional Information &amp; Resume
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">LinkedIn Profile URL</label>
            <input
              type="url"
              value={form.linkedin_url}
              onChange={(e) => setField('linkedin_url', e.target.value)}
              placeholder="https://linkedin.com/in/..."
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">GitHub Profile URL</label>
            <input
              type="url"
              value={form.github_url}
              onChange={(e) => setField('github_url', e.target.value)}
              placeholder="https://github.com/..."
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Portfolio URL</label>
            <input
              type="url"
              value={form.portfolio_url}
              onChange={(e) => setField('portfolio_url', e.target.value)}
              placeholder="https://yourportfolio.dev"
              className="input-field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium">
              Resume URL or Stored Path
            </label>
            <input
              type="text"
              value={form.resume_url}
              onChange={(e) => setField('resume_url', e.target.value)}
              placeholder="https://drive.google.com/... or upload file"
              className="input-field"
            />
          </div>
          {mode !== 'public_signup' && mode !== 'admin_edit' && (
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                Upload Resume (PDF/DOCX, Max 5MB)
              </label>
              <label className="btn-secondary w-full cursor-pointer">
                {uploadingResume ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <FileUp className="h-4 w-4" />
                    Choose File
                  </>
                )}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1.5 block text-sm font-medium">Additional Comments</label>
            <textarea
              rows={3}
              value={form.additional_comments}
              onChange={(e) => setField('additional_comments', e.target.value)}
              placeholder="Certifications, achievements, hackathon wins, or scheduling notes..."
              className="input-field"
            />
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button type="submit" disabled={submitting} className="btn-primary px-6 py-3">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving Registration...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {mode === 'public_signup'
                ? 'Create Account & Submit Registration'
                : mode === 'student_edit' || mode === 'admin_edit'
                ? 'Save Updated Details'
                : 'Submit Registration'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
