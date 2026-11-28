import React from 'react';
import { requirePageRole } from '@/lib/auth/guards';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { fetchStudentWithRelationsByProfileId } from '@/lib/student/persistence';
import { StudentRegistrationForm } from '@/components/student/StudentRegistrationForm';

export default async function StudentEditPage() {
  const ctx = await requirePageRole('student');
  const supabase = await createServerSupabaseClient();
  const student = await fetchStudentWithRelationsByProfileId(supabase, ctx.userId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {student ? 'Edit Registration Details' : 'Complete Registration Details'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Keep your CGPA, projects, skills, resume, and internship status up to date.
        </p>
      </div>

      <StudentRegistrationForm
        mode={student ? 'student_edit' : 'student_create'}
        initialStudent={student}
        defaultProfile={{
          full_name: ctx.profile.full_name,
          email: ctx.profile.email,
          mobile: ctx.profile.mobile,
        }}
      />
    </div>
  );
}
