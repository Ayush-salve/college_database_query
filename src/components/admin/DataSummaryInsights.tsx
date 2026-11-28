import React from 'react';
import { BarChart2, Sparkles } from 'lucide-react';
import type { AnalyticsSummary } from '@/lib/analytics/calculator';

export function DataSummaryInsights({ analytics }: { analytics: AnalyticsSummary }) {
  const { kpis, insights } = analytics;

  return (
    <section className="card-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
            <BarChart2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Data Analytics &amp; Summary
            </h3>
            <p className="text-xs text-slate-500">
              Automatically calculated from the currently filtered records
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-brand-600" />
          Dynamic Cohort Insights
        </span>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {insights.headline}
          </p>
          <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {insights.bullets.map((bullet, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-[11px] font-medium text-slate-500">Highest CGPA</p>
            <p className="mt-1 text-lg font-bold text-emerald-600">
              {kpis.highestCgpa.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-[11px] font-medium text-slate-500">Lowest CGPA</p>
            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {kpis.lowestCgpa.toFixed(2)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-[11px] font-medium text-slate-500">Placement %</p>
            <p className="mt-1 text-lg font-bold text-brand-600">
              {kpis.placementPercentage}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-[11px] font-medium text-slate-500">2+ Projects</p>
            <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              {kpis.atLeastTwoProjects}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-[11px] font-medium text-slate-500">Top Branch</p>
            <p className="mt-1 truncate text-xs font-bold text-slate-900 dark:text-white" title={insights.mostCommonBranch || '—'}>
              {insights.mostCommonBranch || '—'}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-[11px] font-medium text-slate-500">Top Skill</p>
            <p className="mt-1 truncate text-xs font-bold text-slate-900 dark:text-white" title={insights.mostCommonSkill || '—'}>
              {insights.mostCommonSkill || '—'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
