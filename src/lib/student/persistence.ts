import type { SupabaseClient } from '@supabase/supabase-js';
import type { ValidatedStudentPayload } from '@/lib/validation/student';
import type { SkillCategory, StudentWithRelations } from '@/types/student';

export async function fetchStudentWithRelationsByProfileId(
  supabase: SupabaseClient,
  profileId: string
): Promise<StudentWithRelations | null> {
  const { data, error } = await supabase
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
    .eq('profile_id', profileId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) return null;

  return normalizeStudentRelations(data);
}

export async function fetchStudentWithRelationsById(
  supabase: SupabaseClient,
  studentId: string
): Promise<StudentWithRelations | null> {
  const { data, error } = await supabase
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
    .eq('id', studentId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) return null;

  return normalizeStudentRelations(data);
}

function normalizeStudentRelations(raw: unknown): StudentWithRelations {
  const r = raw as StudentWithRelations & {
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
}

export async function upsertStudentRecord(
  supabase: SupabaseClient,
  profileId: string,
  payload: ValidatedStudentPayload,
  existingStudentId?: string
): Promise<StudentWithRelations> {
  // Duplicate check on email and enrollment_number
  const { data: dupEmail } = await supabase
    .from('students')
    .select('id, profile_id')
    .eq('email', payload.email)
    .maybeSingle();

  if (dupEmail && dupEmail.profile_id !== profileId && dupEmail.id !== existingStudentId) {
    throw new Error('A student record with this email address already exists.');
  }

  const { data: dupEnroll } = await supabase
    .from('students')
    .select('id, profile_id')
    .eq('enrollment_number', payload.enrollment_number)
    .maybeSingle();

  if (dupEnroll && dupEnroll.profile_id !== profileId && dupEnroll.id !== existingStudentId) {
    throw new Error('A student with this College Enrollment / Registration Number already exists.');
  }

  // Keep profile basic info synchronized
  const { error: profUpdateErr } = await supabase
    .from('profiles')
    .update({
      full_name: payload.full_name,
      mobile: payload.mobile,
    })
    .eq('id', profileId);
  if (profUpdateErr) {
    throw new Error(`Failed updating profile: ${profUpdateErr.message}`);
  }

  const computedProjectCount = payload.has_projects
    ? Math.max(payload.number_of_projects, payload.projects.length)
    : 0;

  const studentUpsertData = {
    profile_id: profileId,
    full_name: payload.full_name,
    email: payload.email,
    mobile: payload.mobile,
    date_of_birth: payload.date_of_birth || null,
    gender: payload.gender || null,
    city: payload.city || null,
    state: payload.state || null,
    address: payload.address || null,
    enrollment_number: payload.enrollment_number,
    college_name: payload.college_name,
    university_name: payload.university_name,
    degree: payload.degree,
    branch: payload.branch,
    current_academic_year: payload.current_academic_year || null,
    current_semester: payload.current_semester,
    graduation_year: payload.graduation_year,
    percentage_10th: payload.percentage_10th,
    percentage_12th: payload.percentage_12th ?? null,
    diploma_percentage: payload.diploma_percentage ?? null,
    cgpa_scale: payload.cgpa_scale,
    current_cgpa: payload.current_cgpa,
    number_of_backlogs: payload.number_of_backlogs,
    active_backlogs: payload.active_backlogs,
    has_projects: payload.has_projects,
    number_of_projects: computedProjectCount,
    is_fresher: payload.is_fresher,
    previous_internship: payload.previous_internship,
    previous_work_experience: payload.previous_work_experience,
    internship_status: payload.internship_status,
    preferred_domain:
      payload.internship_status === 'Looking for Internship'
        ? payload.preferred_domain || null
        : null,
    preferred_location:
      payload.internship_status === 'Looking for Internship'
        ? payload.preferred_location || null
        : null,
    preferred_work_mode:
      payload.internship_status === 'Looking for Internship'
        ? payload.preferred_work_mode || null
        : null,
    expected_stipend:
      payload.internship_status === 'Looking for Internship'
        ? payload.expected_stipend ?? null
        : null,
    active_company_name:
      payload.internship_status === 'Already Placed' ||
      payload.internship_status === 'Currently Doing Internship' ||
      payload.internship_status === 'Completed Internship'
        ? payload.active_company_name || null
        : null,
    active_internship_role:
      payload.internship_status === 'Already Placed' ||
      payload.internship_status === 'Currently Doing Internship' ||
      payload.internship_status === 'Completed Internship'
        ? payload.active_internship_role || null
        : null,
    active_internship_domain:
      payload.internship_status === 'Already Placed' ||
      payload.internship_status === 'Currently Doing Internship' ||
      payload.internship_status === 'Completed Internship'
        ? payload.active_internship_domain || null
        : null,
    active_stipend:
      payload.internship_status === 'Already Placed' ||
      payload.internship_status === 'Currently Doing Internship'
        ? payload.active_stipend ?? null
        : null,
    active_duration:
      payload.internship_status === 'Already Placed' ||
      payload.internship_status === 'Completed Internship'
        ? payload.active_duration || null
        : null,
    active_start_date:
      payload.internship_status === 'Already Placed' ||
      payload.internship_status === 'Currently Doing Internship'
        ? payload.active_start_date || null
        : null,
    active_end_date:
      payload.internship_status === 'Currently Doing Internship'
        ? payload.active_end_date || null
        : null,
    linkedin_url: payload.linkedin_url || null,
    github_url: payload.github_url || null,
    portfolio_url: payload.portfolio_url || null,
    resume_url: payload.resume_url || null,
    additional_comments: payload.additional_comments || null,
    registration_completed: true,
  };

  const { data: studentRow, error: studentError } = await supabase
    .from('students')
    .upsert(studentUpsertData, { onConflict: 'profile_id' })
    .select()
    .single();

  if (studentError || !studentRow) {
    if (studentError?.code === '23505') {
      throw new Error(
        'A student with this email address or College Enrollment / Registration Number already exists.'
      );
    }
    throw new Error(studentError?.message || 'Failed to save student record.');
  }

  const studentId = studentRow.id as string;

  // Sync student_skills
  const { error: delSkillsErr } = await supabase
    .from('student_skills')
    .delete()
    .eq('student_id', studentId);
  if (delSkillsErr) throw new Error(`Failed clearing skills: ${delSkillsErr.message}`);
  const skillBuckets: { category: SkillCategory; items: string[] }[] = [
    { category: 'programming_language', items: payload.programming_languages },
    { category: 'technical_domain', items: payload.technical_skills },
    { category: 'framework', items: payload.frameworks },
    { category: 'database', items: payload.databases },
    { category: 'cloud', items: payload.cloud_skills },
    { category: 'other', items: payload.other_skills },
  ];

  const skillRows: { student_id: string; skill_name: string; skill_category: SkillCategory }[] = [];
  const seen = new Set<string>();
  for (const bucket of skillBuckets) {
    for (const rawSkill of bucket.items) {
      const skillName = rawSkill.trim();
      if (!skillName) continue;
      const key = `${bucket.category}::${skillName.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      skillRows.push({
        student_id: studentId,
        skill_name: skillName,
        skill_category: bucket.category,
      });
    }
  }
  if (skillRows.length > 0) {
    const { error: skillErr } = await supabase.from('student_skills').insert(skillRows);
    if (skillErr) throw new Error(`Failed saving skills: ${skillErr.message}`);
  }

  // Sync student_projects
  const { error: delProjErr } = await supabase
    .from('student_projects')
    .delete()
    .eq('student_id', studentId);
  if (delProjErr) throw new Error(`Failed clearing projects: ${delProjErr.message}`);
  if (payload.has_projects && payload.projects.length > 0) {
    const projectRows = payload.projects.map((p) => ({
      student_id: studentId,
      project_title: p.project_title,
      description: p.description,
      technologies: p.technologies,
      github_url: p.github_url || null,
      live_url: p.live_url || null,
    }));
    const { error: projErr } = await supabase.from('student_projects').insert(projectRows);
    if (projErr) throw new Error(`Failed saving projects: ${projErr.message}`);
  }

  // Sync internship_experiences
  const { error: delExpErr } = await supabase
    .from('internship_experiences')
    .delete()
    .eq('student_id', studentId);
  if (delExpErr) throw new Error(`Failed clearing experiences: ${delExpErr.message}`);
  const experienceRows: {
    student_id: string;
    experience_type: 'previous' | 'placed' | 'current' | 'completed';
    company_name: string;
    role: string;
    domain: string | null;
    stipend: number | null;
    duration: string | null;
    start_date: string | null;
    end_date: string | null;
    description: string | null;
  }[] = [];

  if ((payload.previous_internship || payload.previous_work_experience) && payload.previous_company_name) {
    experienceRows.push({
      student_id: studentId,
      experience_type: 'previous',
      company_name: payload.previous_company_name,
      role: payload.previous_internship_role || 'Intern',
      domain: null,
      stipend: null,
      duration: payload.previous_internship_duration || null,
      start_date: null,
      end_date: null,
      description: payload.experience_description || null,
    });
  }

  if (
    (payload.internship_status === 'Already Placed' ||
      payload.internship_status === 'Currently Doing Internship' ||
      payload.internship_status === 'Completed Internship') &&
    payload.active_company_name
  ) {
    const expType =
      payload.internship_status === 'Already Placed'
        ? 'placed'
        : payload.internship_status === 'Currently Doing Internship'
        ? 'current'
        : 'completed';

    experienceRows.push({
      student_id: studentId,
      experience_type: expType,
      company_name: payload.active_company_name,
      role: payload.active_internship_role || 'Intern',
      domain: payload.active_internship_domain || null,
      stipend: payload.active_stipend ?? null,
      duration: payload.active_duration || null,
      start_date: payload.active_start_date || null,
      end_date: payload.active_end_date || null,
      description: null,
    });
  }

  if (experienceRows.length > 0) {
    const { error: expErr } = await supabase.from('internship_experiences').insert(experienceRows);
    if (expErr) throw new Error(`Failed saving experiences: ${expErr.message}`);
  }

  // Sync internship_preferences
  if (payload.internship_status === 'Looking for Internship') {
    const { error: prefErr } = await supabase.from('internship_preferences').upsert(
      {
        student_id: studentId,
        preferred_domain: payload.preferred_domain || null,
        preferred_location: payload.preferred_location || null,
        duration: payload.preferred_duration || null,
        work_mode: payload.preferred_work_mode || null,
        expected_stipend: payload.expected_stipend ?? null,
      },
      { onConflict: 'student_id' }
    );
    if (prefErr) throw new Error(`Failed saving preferences: ${prefErr.message}`);
  } else {
    const { error: delPrefErr } = await supabase
      .from('internship_preferences')
      .delete()
      .eq('student_id', studentId);
    if (delPrefErr) throw new Error(`Failed clearing preferences: ${delPrefErr.message}`);
  }

  const full = await fetchStudentWithRelationsById(supabase, studentId);
  if (!full) throw new Error('Failed to load saved student record.');
  return full;
}
