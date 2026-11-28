'use client';

import React, { useState } from 'react';
import { ExternalLink, FileText, Loader2 } from 'lucide-react';
import type { StudentWithRelations } from '@/types/student';
import { useToast } from '@/components/ui/ToastProvider';

export function StudentRegistrationView({
  student,
}: {
  student: StudentWithRelations;
}) {
  const { showToast } = useToast();
  const [openingResume, setOpeningResume] = useState(false);

  const openResume = async () => {
    if (!student.resume_url) return;
    if (student.resume_url.startsWith('http')) {
      window.open(student.resume_url, '_blank', 'noopener,noreferrer');
      return;
    }

    setOpeningResume(true);
    try {
      const res = await fetch(
        `/api/student/resume?path=${encodeURIComponent(student.resume_url)}`
      );
      const data = await res.json();
      if (res.ok && data.signedUrl) {
        window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
      } else {
        showToast({
          type: 'error',
          title: 'Resume Error',
          description: data.error || 'Could not open resume file.',
        });
      }
    } finally {
      setOpeningResume(false);
    }
  };

  const skillsByCat = (cat: string) =>
    (student.student_skills || [])
      .filter((s) => s.skill_category === cat)
      .map((s) => s.skill_name);

  return (
    <div className="space-y-6">
      {/* Personal */}
      <div className="card-surface p-6">
        <h3 className="border-b border-slate-200 pb-3 text-sm font-bold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:text-slate-300">
          A. Personal Information
        </h3>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs text-slate-500">Full Name</dt>
            <dd className="font-medium">{student.full_name}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Email</dt>
            <dd className="font-medium break-all">{student.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Mobile</dt>
            <dd className="font-medium">{student.mobile}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Gender / DOB</dt>
            <dd className="font-medium">
              {student.gender || '—'} {student.date_of_birth ? `• ${student.date_of_birth}` : ''}
            </dd>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <dt className="text-xs text-slate-500">Location</dt>
            <dd className="font-medium">
              {[student.address, student.city, student.state].filter(Boolean).join(', ') || '—'}
            </dd>
          </div>
        </dl>
      </div>

      {/* College & Academics */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h3 className="border-b border-slate-200 pb-3 text-sm font-bold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:text-slate-300">
            B. College Details
          </h3>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Enrollment Number</dt>
              <dd className="font-mono font-semibold">{student.enrollment_number}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Degree &amp; Branch</dt>
              <dd className="font-medium">
                {student.degree} — {student.branch}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">College</dt>
              <dd className="font-medium">{student.college_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">University</dt>
              <dd className="font-medium">{student.university_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Academic Progress</dt>
              <dd className="font-medium">
                {student.current_academic_year || ''} (Sem {student.current_semester})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Expected Graduation</dt>
              <dd className="font-medium">{student.graduation_year}</dd>
            </div>
          </dl>
        </div>

        <div className="card-surface p-6">
          <h3 className="border-b border-slate-200 pb-3 text-sm font-bold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:text-slate-300">
            C. Academic Performance
          </h3>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Current CGPA</dt>
              <dd className="text-lg font-bold text-brand-600">
                {student.current_cgpa} / {student.cgpa_scale}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">10th Percentage</dt>
              <dd className="font-medium">{student.percentage_10th}%</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">12th Percentage</dt>
              <dd className="font-medium">
                {student.percentage_12th !== null ? `${student.percentage_12th}%` : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Diploma Percentage</dt>
              <dd className="font-medium">
                {student.diploma_percentage !== null
                  ? `${student.diploma_percentage}%`
                  : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Total Backlogs</dt>
              <dd className="font-medium">{student.number_of_backlogs}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Active Backlogs</dt>
              <dd className="font-medium">{student.active_backlogs}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Skills */}
      <div className="card-surface p-6">
        <h3 className="border-b border-slate-200 pb-3 text-sm font-bold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:text-slate-300">
          D. Technical Skills
        </h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: 'Programming Languages', items: skillsByCat('programming_language') },
            { label: 'Technical Domains', items: skillsByCat('technical_domain') },
            { label: 'Frameworks', items: skillsByCat('framework') },
            { label: 'Databases', items: skillsByCat('database') },
            { label: 'Cloud & DevOps', items: skillsByCat('cloud') },
            { label: 'Other Skills', items: skillsByCat('other') },
          ].map((group) => (
            <div key={group.label}>
              <p className="text-xs font-medium text-slate-500">{group.label}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {group.items.length > 0 ? (
                  group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                    >
                      {item}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">None listed</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Projects & Experience */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-6">
          <h3 className="border-b border-slate-200 pb-3 text-sm font-bold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:text-slate-300">
            E. Projects ({student.number_of_projects})
          </h3>
          <div className="mt-4 space-y-3">
            {student.student_projects.length > 0 ? (
              student.student_projects.map((p, idx) => (
                <div
                  key={p.id || idx}
                  className="rounded-lg border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-slate-900 dark:text-white">
                      {p.project_title}
                    </h4>
                    <div className="flex gap-2 text-xs">
                      {p.github_url && (
                        <a
                          href={p.github_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-600 hover:underline"
                        >
                          GitHub
                        </a>
                      )}
                      {p.live_url && (
                        <a
                          href={p.live_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-600 hover:underline"
                        >
                          Live
                        </a>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {p.description}
                  </p>
                  {p.technologies?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {p.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No projects listed.</p>
            )}
          </div>
        </div>

        <div className="card-surface p-6">
          <h3 className="border-b border-slate-200 pb-3 text-sm font-bold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:text-slate-300">
            F &amp; G. Experience &amp; Internship Status
          </h3>
          <div className="mt-4 space-y-3 text-sm">
            <div>
              <span className="text-xs text-slate-500">Current Internship Status: </span>
              <span className="ml-1 inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                {student.internship_status}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500">Profile Type:</span>{' '}
                <span className="font-medium">
                  {student.is_fresher ? 'Fresher' : 'Experienced'}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Previous Internship:</span>{' '}
                <span className="font-medium">
                  {student.previous_internship ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
            {student.active_company_name && (
              <div className="rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {student.active_company_name} — {student.active_internship_role || 'Intern'}
                </p>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                  Domain: {student.active_internship_domain || '—'} • Stipend:{' '}
                  {student.active_stipend !== null ? `₹${student.active_stipend}` : '—'}
                </p>
              </div>
            )}
            {student.internship_status === 'Looking for Internship' && (
              <div className="rounded-lg bg-brand-50/50 p-3 text-xs dark:bg-brand-950/30">
                <p className="font-semibold">
                  Preferred Domain: {student.preferred_domain || '—'}
                </p>
                <p className="mt-1 text-slate-600 dark:text-slate-400">
                  Location: {student.preferred_location || 'Any'} • Mode:{' '}
                  {student.preferred_work_mode || 'Any'} • Expected Stipend:{' '}
                  {student.expected_stipend !== null ? `₹${student.expected_stipend}` : '—'}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Links & Resume */}
      <div className="card-surface p-6">
        <h3 className="border-b border-slate-200 pb-3 text-sm font-bold uppercase tracking-wider text-slate-700 dark:border-slate-800 dark:text-slate-300">
          H. Links &amp; Resume
        </h3>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {student.linkedin_url && (
            <a
              href={student.linkedin_url}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary text-xs"
            >
              LinkedIn <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {student.github_url && (
            <a
              href={student.github_url}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary text-xs"
            >
              GitHub <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {student.portfolio_url && (
            <a
              href={student.portfolio_url}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary text-xs"
            >
              Portfolio <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {student.resume_url && (
            <button
              type="button"
              onClick={openResume}
              disabled={openingResume}
              className="btn-primary text-xs"
            >
              {openingResume ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileText className="h-3.5 w-3.5" />
              )}
              View Resume
            </button>
          )}
        </div>
        {student.additional_comments && (
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
            <span className="font-medium text-slate-800 dark:text-slate-200">Notes: </span>
            {student.additional_comments}
          </p>
        )}
      </div>
    </div>
  );
}
