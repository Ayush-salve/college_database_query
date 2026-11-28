import React from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit3,
  FileCheck2,
  FolderGit2,
  GraduationCap,
} from 'lucide-react';
import { requirePageRole } from '@/lib/auth/guards';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { fetchStudentWithRelationsByProfileId } from '@/lib/student/persistence';

export default async function StudentDashboardPage() {
  const ctx = await requirePageRole('student');
  const supabase = await createServerSupabaseClient();
  const student = await fetchStudentWithRelationsByProfileId(supabase, ctx.userId);

  return (
    <div className="space-y-8">
      <div className="card-surface flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <GraduationCap className="h-3.5 w-3.5" />
            Student Portal
          </span>
          <h1 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
            Welcome, {ctx.profile.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Manage your college internship registration, projects, and placement status.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/student/registration" className="btn-secondary">
            <ClipboardList className="h-4 w-4" />
            View Registration Details
          </Link>
          <Link href="/student/edit" className="btn-primary">
            <Edit3 className="h-4 w-4" />
            {student ? 'Edit Registration Details' : 'Complete Registration'}
          </Link>
        </div>
      </div>

      {/* Registration Status Banner */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Registration Status
            </p>
            {student ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : (
              <Clock className="h-5 w-5 text-amber-500" />
            )}
          </div>
          <p className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            {student ? 'Submitted & Verified' : 'Pending Completion'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {student
              ? `Updated ${new Date(student.updated_at).toLocaleDateString()}`
              : 'Please fill out your registration form'}
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Internship Status
            </p>
            <FileCheck2 className="h-5 w-5 text-brand-600" />
          </div>
          <p className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            {student?.internship_status || 'Not Set'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {student?.active_internship_domain ||
              student?.preferred_domain ||
              'Set domain in edit form'}
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Current CGPA
            </p>
            <GraduationCap className="h-5 w-5 text-brand-600" />
          </div>
          <p className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            {student ? `${student.current_cgpa} / ${student.cgpa_scale}` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {student ? `${student.degree} • ${student.branch}` : 'Academic info pending'}
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Projects Listed
            </p>
            <FolderGit2 className="h-5 w-5 text-brand-600" />
          </div>
          <p className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            {student ? student.number_of_projects : 0}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {student?.student_skills?.length || 0} technical skills recorded
          </p>
        </div>
      </div>

      {!student && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 dark:border-amber-800 dark:bg-amber-950/40">
          <h2 className="text-base font-bold text-amber-900 dark:text-amber-200">
            Complete Your Internship Registration
          </h2>
          <p className="mt-1 text-sm text-amber-800 dark:text-amber-300">
            Your portal account is active, but your internship profile has not been submitted yet.
          </p>
          <Link href="/student/registration" className="btn-primary mt-4">
            Fill Registration Form Now
          </Link>
        </div>
      )}
    </div>
  );
}
