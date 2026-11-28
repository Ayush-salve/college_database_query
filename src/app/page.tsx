import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Code2,
  Database,
  FileSpreadsheet,
  Filter,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <BrandLogo />
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#home" className="hover:text-brand-600 dark:hover:text-brand-400">
              Home
            </a>
            <a href="#about" className="hover:text-brand-600 dark:hover:text-brand-400">
              About System
            </a>
            <a href="#workflow" className="hover:text-brand-600 dark:hover:text-brand-400">
              Workflow
            </a>
            <a href="#contact" className="hover:text-brand-600 dark:hover:text-brand-400">
              Contact
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:inline-flex"
            >
              Student Login
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >
              <UserPlus className="h-4 w-4" />
              <span>Register</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="home"
          className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-white to-slate-50 py-16 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950/60 dark:text-brand-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>College Training &amp; Placement Cell Portal</span>
                </div>
                <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
                  Student Internship Management &amp; Analytics System
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                  A centralized academic placement platform for collecting verified student
                  internship profiles, segregating cohorts using multi-condition filters,
                  previewing live PostgreSQL queries, and generating real-time placement analytics.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link href="/register" className="btn-primary px-5 py-3 text-sm">
                    <UserPlus className="h-4 w-4" />
                    Student Registration
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/login" className="btn-secondary px-5 py-3 text-sm">
                    <UserCheck className="h-4 w-4" />
                    Student Login
                  </Link>
                  <Link
                    href="/admin/login"
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-900 bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                  >
                    <Lock className="h-4 w-4" />
                    Administrator Login
                  </Link>
                </div>
              </div>

              {/* Live SQL Explorer Preview Card */}
              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 text-slate-100 shadow-xl dark:border-slate-700">
                  <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      <span className="ml-2 font-mono text-xs text-slate-400">
                        admin-data-explorer.sql
                      </span>
                    </div>
                    <span className="rounded bg-brand-500/20 px-2 py-0.5 text-[11px] font-medium text-brand-300">
                      Live Query Preview
                    </span>
                  </div>
                  <pre className="overflow-x-auto p-5 font-mono text-xs leading-6 text-slate-200">
                    <code>{`SELECT
    s.full_name,
    s.college_name,
    s.degree,
    s.branch,
    s.current_cgpa,
    s.internship_status
FROM students s
WHERE s.degree = 'B.Tech'
  AND s.branch = 'Computer Science Engineering'
  AND s.current_cgpa >= 8
  AND s.internship_status = 'Looking for Internship'
  AND s.number_of_projects >= 2
ORDER BY s.current_cgpa DESC;`}</code>
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About the System */}
        <section id="about" className="py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Built for Placement Officers &amp; Students
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">
                Every student profile, academic metric, skill set, and internship record is
                stored in PostgreSQL with Row Level Security and exposed to administrators
                through an intelligent filtering engine.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Database,
                  title: 'Normalized Student Profiles',
                  desc: 'Captures personal info, college details, CGPA & backlogs, multiple projects, skills, experience, and internship status.',
                },
                {
                  icon: Filter,
                  title: '21-Field Dynamic Data Explorer',
                  desc: 'Combine dropdowns, multi-select skills, CGPA/stipend ranges, and AND/OR logic to segregate student cohorts instantaneously.',
                },
                {
                  icon: Code2,
                  title: 'Automatic SQL Query Generator',
                  desc: 'Generates transparent, syntax-highlighted PostgreSQL SELECT previews as filters change while executing safely via parameterized builders.',
                },
                {
                  icon: BarChart3,
                  title: 'Reactive Recharts Analytics',
                  desc: 'Interactive pie, bar, and donut charts plus automated rule-based summaries update automatically for the filtered cohort.',
                },
                {
                  icon: FileSpreadsheet,
                  title: 'Filtered CSV & Excel Export',
                  desc: 'Download shortlisted student records directly as CSV or Excel (.xlsx) matching only the active query filters.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Strict Role-Based Security',
                  desc: 'Supabase Auth and PostgreSQL Row Level Security ensure students only access their own records while admins oversee all.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="card-surface p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section
          id="workflow"
          className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              How the Portal Works
            </h2>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
                <span className="inline-block rounded-md bg-brand-100 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  Student Workflow
                </span>
                <ol className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  <li>1. Create your student portal account and verify enrollment number.</li>
                  <li>2. Complete sections A–H: academics, skills, projects, experience, and internship status.</li>
                  <li>3. Upload your resume securely to private cloud storage.</li>
                  <li>4. Log in anytime to review or update your placement status.</li>
                </ol>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
                <span className="inline-block rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white dark:bg-slate-700">
                  Administrator Workflow
                </span>
                <ol className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  <li>1. Authenticate via the dedicated Administrator Portal.</li>
                  <li>2. Inspect real-time KPIs and placement distributions on the dashboard.</li>
                  <li>3. Use Data Explorer to combine AND/OR filters and inspect live SQL queries.</li>
                  <li>4. Review automated cohort insights and export filtered lists to CSV or Excel.</li>
                </ol>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        id="contact"
        className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <BrandLogo />
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Centralized College Internship &amp; Placement Management Portal powered by
              Next.js, Supabase PostgreSQL, and Row Level Security.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Quick Access
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/register" className="hover:text-brand-600">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-brand-600">
                  Student Login
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-brand-600">
                  Administrator Login
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Training &amp; Placement Office
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-600" />
                <span>placements@college.edu</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-600" />
                <span>+91 (020) 2550-7100</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-600" />
                <span>Placement Cell, Academic Block A</span>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
