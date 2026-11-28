import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { StudentRegistrationForm } from '@/components/student/StudentRegistrationForm';

export default function PublicStudentRegistrationPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              Already registered? Sign In
            </Link>
            <Link href="/" className="btn-secondary text-xs">
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Student Internship Registration Form
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Complete all sections below to create your student account and submit your
            internship profile to the college placement database.
          </p>
        </div>

        <StudentRegistrationForm mode="public_signup" />
      </main>
    </div>
  );
}
