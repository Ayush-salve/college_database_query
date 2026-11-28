import React from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  GraduationCap,
  Search,
  UserMinus,
  Users,
} from 'lucide-react';
import type { AnalyticsSummary } from '@/lib/analytics/calculator';

export function AdminKpiGrid({ kpis }: { kpis: AnalyticsSummary['kpis'] }) {
  const cards = [
    {
      label: 'Total Registered Students',
      value: kpis.totalStudents,
      icon: Users,
      accent: 'text-brand-600 bg-brand-50 dark:bg-brand-950/60 dark:text-brand-400',
    },
    {
      label: 'Looking for Internship',
      value: kpis.lookingForInternship,
      icon: Search,
      accent: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400',
    },
    {
      label: 'Already Placed',
      value: kpis.alreadyPlaced,
      icon: CheckCircle2,
      accent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400',
    },
    {
      label: 'Currently Doing Internship',
      value: kpis.currentlyDoingInternship,
      icon: Clock,
      accent: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-400',
    },
    {
      label: 'Completed Internship',
      value: kpis.completedInternship,
      icon: GraduationCap,
      accent: 'text-violet-600 bg-violet-50 dark:bg-violet-950/60 dark:text-violet-400',
    },
    {
      label: 'Not Interested',
      value: kpis.notInterested,
      icon: UserMinus,
      accent: 'text-slate-600 bg-slate-100 dark:bg-slate-800 dark:text-slate-300',
    },
    {
      label: 'Average CGPA',
      value: kpis.averageCgpa.toFixed(2),
      icon: Award,
      accent: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400',
    },
    {
      label: 'With Previous Experience',
      value: kpis.withPreviousExperience,
      icon: Briefcase,
      accent: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-400',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="card-surface p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </p>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.accent}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {card.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
