/**
 * Development-Only Demo Seed Script
 * Creates clearly marked demo student records for local testing and verification.
 * Do NOT run against production databases unless demo records are explicitly desired.
 *
 * Usage:
 *   node scripts/seed-demo-students.mjs
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEMO_PASSWORD = process.env.DEMO_STUDENT_PASSWORD || 'DemoStudent@123';

const DEMO_STUDENTS = [
  {
    full_name: '[DEMO] Aarav Sharma',
    email: 'demo.aarav@student.edu',
    mobile: '9876543210',
    date_of_birth: '2004-05-14',
    gender: 'Male',
    city: 'Pune',
    state: 'Maharashtra',
    address: '12 FC Road, Shivajinagar, Pune',
    enrollment_number: 'DEMO-CS-2026-001',
    college_name: 'College of Engineering Pune',
    university_name: 'Savitribai Phule Pune University',
    degree: 'B.Tech',
    branch: 'Computer Science Engineering',
    current_academic_year: '3rd Year',
    current_semester: 6,
    graduation_year: 2026,
    percentage_10th: 92.4,
    percentage_12th: 89.6,
    cgpa_scale: 10,
    current_cgpa: 8.85,
    number_of_backlogs: 0,
    active_backlogs: 0,
    has_projects: true,
    number_of_projects: 3,
    is_fresher: false,
    previous_internship: true,
    previous_work_experience: false,
    internship_status: 'Looking for Internship',
    preferred_domain: 'Web Development',
    preferred_location: 'Pune',
    preferred_work_mode: 'Hybrid',
    expected_stipend: 25000,
    programming_languages: ['JavaScript', 'TypeScript', 'Python', 'Java'],
    technical_domains: ['Web Development', 'Cloud Computing'],
    frameworks: ['React', 'Next.js', 'Node.js'],
    databases: ['PostgreSQL', 'MongoDB'],
    cloud: ['AWS'],
    projects: [
      {
        project_title: 'Campus Placement Tracker',
        description: 'Full-stack portal for tracking student applications and mock interviews.',
        technologies: ['Next.js', 'TypeScript', 'PostgreSQL'],
        github_url: 'https://github.com/example/campus-tracker',
        live_url: 'https://campus-tracker.example.com',
      },
    ],
    experiences: [
      {
        experience_type: 'previous',
        company_name: 'TechNova Solutions',
        role: 'Frontend Intern',
        domain: 'Web Development',
        stipend: 15000,
        duration: '2 Months',
        description: 'Built responsive dashboard views in React and Tailwind CSS.',
      },
    ],
  },
  {
    full_name: '[DEMO] Priya Nair',
    email: 'demo.priya@student.edu',
    mobile: '9876543211',
    date_of_birth: '2004-09-21',
    gender: 'Female',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: '45 Indiranagar 2nd Stage, Bengaluru',
    enrollment_number: 'DEMO-AI-2026-002',
    college_name: 'RV College of Engineering',
    university_name: 'Visvesvaraya Technological University',
    degree: 'B.E.',
    branch: 'Artificial Intelligence and Machine Learning',
    current_academic_year: '4th Year',
    current_semester: 7,
    graduation_year: 2026,
    percentage_10th: 94.0,
    percentage_12th: 91.2,
    cgpa_scale: 10,
    current_cgpa: 9.15,
    number_of_backlogs: 0,
    active_backlogs: 0,
    has_projects: true,
    number_of_projects: 4,
    is_fresher: false,
    previous_internship: true,
    previous_work_experience: false,
    internship_status: 'Already Placed',
    active_company_name: 'DataPulse AI',
    active_internship_role: 'ML Engineering Intern',
    active_internship_domain: 'Machine Learning',
    active_stipend: 45000,
    active_duration: '6 Months',
    active_start_date: '2026-01-10',
    programming_languages: ['Python', 'C++'],
    technical_domains: ['Machine Learning', 'Artificial Intelligence', 'Data Science'],
    frameworks: ['PyTorch', 'FastAPI'],
    databases: ['PostgreSQL'],
    cloud: ['GCP'],
    projects: [
      {
        project_title: 'Medical Image Classifier',
        description: 'CNN-based chest X-ray anomaly detector with explainability heatmaps.',
        technologies: ['Python', 'PyTorch', 'FastAPI'],
        github_url: 'https://github.com/example/med-xray',
      },
    ],
    experiences: [
      {
        experience_type: 'placed',
        company_name: 'DataPulse AI',
        role: 'ML Engineering Intern',
        domain: 'Machine Learning',
        stipend: 45000,
        duration: '6 Months',
        start_date: '2026-01-10',
        description: 'Selected for 6-month ML internship.',
      },
    ],
  },
  {
    full_name: '[DEMO] Rohan Kulkarni',
    email: 'demo.rohan@student.edu',
    mobile: '9876543212',
    date_of_birth: '2005-02-11',
    gender: 'Male',
    city: 'Mumbai',
    state: 'Maharashtra',
    address: '88 Dadar West, Mumbai',
    enrollment_number: 'DEMO-IT-2027-003',
    college_name: 'VJTI Mumbai',
    university_name: 'University of Mumbai',
    degree: 'B.Tech',
    branch: 'Information Technology',
    current_academic_year: '3rd Year',
    current_semester: 5,
    graduation_year: 2027,
    percentage_10th: 88.5,
    percentage_12th: 84.0,
    cgpa_scale: 10,
    current_cgpa: 8.2,
    number_of_backlogs: 0,
    active_backlogs: 0,
    has_projects: true,
    number_of_projects: 2,
    is_fresher: true,
    previous_internship: false,
    previous_work_experience: false,
    internship_status: 'Looking for Internship',
    preferred_domain: 'Software Development',
    preferred_location: 'Remote',
    preferred_work_mode: 'Remote',
    expected_stipend: 20000,
    programming_languages: ['Java', 'JavaScript', 'C++'],
    technical_domains: ['Software Development', 'Web Development'],
    frameworks: ['Spring Boot', 'React'],
    databases: ['MySQL', 'PostgreSQL'],
    cloud: ['Docker'],
    projects: [
      {
        project_title: 'Distributed Task Queue',
        description: 'Lightweight job scheduler with retry policies and worker metrics.',
        technologies: ['Java', 'Spring Boot', 'Redis'],
      },
    ],
    experiences: [],
  },
  {
    full_name: '[DEMO] Sneha Iyer',
    email: 'demo.sneha@student.edu',
    mobile: '9876543213',
    date_of_birth: '2004-11-03',
    gender: 'Female',
    city: 'Chennai',
    state: 'Tamil Nadu',
    address: '14 Adyar Crescent, Chennai',
    enrollment_number: 'DEMO-CS-2026-004',
    college_name: 'SSN College of Engineering',
    university_name: 'Anna University',
    degree: 'B.Tech',
    branch: 'Computer Science Engineering',
    current_academic_year: '4th Year',
    current_semester: 7,
    graduation_year: 2026,
    percentage_10th: 91.0,
    percentage_12th: 90.5,
    cgpa_scale: 10,
    current_cgpa: 8.65,
    number_of_backlogs: 0,
    active_backlogs: 0,
    has_projects: true,
    number_of_projects: 3,
    is_fresher: false,
    previous_internship: true,
    previous_work_experience: false,
    internship_status: 'Currently Doing Internship',
    active_company_name: 'CloudScale Systems',
    active_internship_role: 'Cloud Security Intern',
    active_internship_domain: 'Cloud Computing',
    active_stipend: 30000,
    active_duration: '4 Months',
    active_start_date: '2026-09-01',
    active_end_date: '2026-12-31',
    programming_languages: ['Python', 'TypeScript'],
    technical_domains: ['Cloud Computing', 'Cybersecurity'],
    frameworks: ['Node.js', 'Terraform'],
    databases: ['PostgreSQL'],
    cloud: ['AWS', 'Azure'],
    projects: [
      {
        project_title: 'IAM Policy Auditor',
        description: 'Automated scanner detecting overly permissive cloud IAM policies.',
        technologies: ['Python', 'AWS SDK'],
      },
    ],
    experiences: [
      {
        experience_type: 'current',
        company_name: 'CloudScale Systems',
        role: 'Cloud Security Intern',
        domain: 'Cloud Computing',
        stipend: 30000,
        duration: '4 Months',
        start_date: '2026-09-01',
        end_date: '2026-12-31',
      },
    ],
  },
];

async function main() {
  for (const item of DEMO_STUDENTS) {
    const { data: usersList } = await supabase.auth.admin.listUsers();
    let authUser = usersList?.users?.find((u) => u.email === item.email);

    if (!authUser) {
      const { data: created, error } = await supabase.auth.admin.createUser({
        email: item.email,
        password: DEMO_PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: item.full_name },
      });
      if (error) throw error;
      authUser = created.user;
    }

    await supabase.from('profiles').upsert({
      id: authUser.id,
      full_name: item.full_name,
      email: item.email,
      mobile: item.mobile,
      role: 'student',
    });

    const { data: studentRow, error: studentErr } = await supabase
      .from('students')
      .upsert(
        {
          profile_id: authUser.id,
          full_name: item.full_name,
          email: item.email,
          mobile: item.mobile,
          date_of_birth: item.date_of_birth,
          gender: item.gender,
          city: item.city,
          state: item.state,
          address: item.address,
          enrollment_number: item.enrollment_number,
          college_name: item.college_name,
          university_name: item.university_name,
          degree: item.degree,
          branch: item.branch,
          current_academic_year: item.current_academic_year,
          current_semester: item.current_semester,
          graduation_year: item.graduation_year,
          percentage_10th: item.percentage_10th,
          percentage_12th: item.percentage_12th,
          cgpa_scale: item.cgpa_scale,
          current_cgpa: item.current_cgpa,
          number_of_backlogs: item.number_of_backlogs,
          active_backlogs: item.active_backlogs,
          has_projects: item.has_projects,
          number_of_projects: item.number_of_projects,
          is_fresher: item.is_fresher,
          previous_internship: item.previous_internship,
          previous_work_experience: item.previous_work_experience,
          internship_status: item.internship_status,
          preferred_domain: item.preferred_domain || null,
          preferred_location: item.preferred_location || null,
          preferred_work_mode: item.preferred_work_mode || null,
          expected_stipend: item.expected_stipend ?? null,
          active_company_name: item.active_company_name || null,
          active_internship_role: item.active_internship_role || null,
          active_internship_domain: item.active_internship_domain || null,
          active_stipend: item.active_stipend ?? null,
          active_duration: item.active_duration || null,
          active_start_date: item.active_start_date || null,
          active_end_date: item.active_end_date || null,
          registration_completed: true,
        },
        { onConflict: 'profile_id' }
      )
      .select()
      .single();

    if (studentErr) throw studentErr;

    await supabase.from('student_skills').delete().eq('student_id', studentRow.id);
    const skillRows = [
      ...item.programming_languages.map((s) => ({ student_id: studentRow.id, skill_name: s, skill_category: 'programming_language' })),
      ...item.technical_domains.map((s) => ({ student_id: studentRow.id, skill_name: s, skill_category: 'technical_domain' })),
      ...item.frameworks.map((s) => ({ student_id: studentRow.id, skill_name: s, skill_category: 'framework' })),
      ...item.databases.map((s) => ({ student_id: studentRow.id, skill_name: s, skill_category: 'database' })),
      ...item.cloud.map((s) => ({ student_id: studentRow.id, skill_name: s, skill_category: 'cloud' })),
    ];
    if (skillRows.length > 0) {
      await supabase.from('student_skills').insert(skillRows);
    }

    await supabase.from('student_projects').delete().eq('student_id', studentRow.id);
    if (item.projects.length > 0) {
      await supabase.from('student_projects').insert(
        item.projects.map((p) => ({ student_id: studentRow.id, ...p }))
      );
    }

    await supabase.from('internship_experiences').delete().eq('student_id', studentRow.id);
    if (item.experiences.length > 0) {
      await supabase.from('internship_experiences').insert(
        item.experiences.map((e) => ({ student_id: studentRow.id, ...e }))
      );
    }

    if (item.internship_status === 'Looking for Internship') {
      await supabase.from('internship_preferences').upsert(
        {
          student_id: studentRow.id,
          preferred_domain: item.preferred_domain,
          preferred_location: item.preferred_location,
          work_mode: item.preferred_work_mode,
          expected_stipend: item.expected_stipend,
        },
        { onConflict: 'student_id' }
      );
    }

    console.log(`Seeded demo student: ${item.full_name}`);
  }
}

main().catch((err) => {
  console.error('Demo seed failed:', err.message || err);
  process.exit(1);
});
