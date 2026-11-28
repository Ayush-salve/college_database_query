import React from 'react';
import Link from 'next/link';
import { Edit3 } from 'lucide-react';
import { requirePageRole } from '@/lib/auth/guards';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { fetchStudentWithRelationsByProfileId } from '@/lib/student/persistence';
import { StudentRegistrationView } from '@/components/student/StudentRegistrationView';
import { StudentRegistrationForm } from '@/components/student/StudentRegistrationForm';

export default async function StudentRegistrationPage() {
  const ctx = await requirePageRole('student');
  const supabase = await createServerSupabaseClient();
  const student = await fetchStudentWithRelationsByProfileId(supabase, ctx.userId);

  if (!student) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Complete Your Internship Registration
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Fill in all required sections below to submit your profile to the placement database.
          </p>
        </div>
        <StudentRegistrationForm
          mode="student_create"
          defaultProfile={{
            full_name: ctx.profile.full_name,
            email: ctx.profile.email,
            mobile: ctx.profile.mobile,
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            My Internship Registration
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review your submitted academic, project, skill, and internship status information.
          </p>
        </div>
        <Link href="/student/edit" className="btn-primary">
          <Edit3 className="h-4 w-4" />
          Edit Details
        </Link>
      </div>

      <StudentRegistrationView student={student} />
    </div>
  );
}
