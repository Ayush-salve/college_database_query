import React from 'react';
import Link from 'next/link';
import { ArrowRight, Filter } from 'lucide-react';
import { filterQueryPayloadSchema } from '@/lib/filter-engine/schema';
import { executeStudentFilterQuery } from '@/lib/filter-engine/executor';
import { computeAnalyticsAndSummary } from '@/lib/analytics/calculator';
import { AdminKpiGrid } from '@/components/admin/AdminKpiGrid';
import { AdminChartsGrid } from '@/components/admin/AdminChartsGrid';
import { DataSummaryInsights } from '@/components/admin/DataSummaryInsights';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const payload = filterQueryPayloadSchema.parse({
    page: 1,
    pageSize: 200,
    conditions: [],
  });
  const result = await executeStudentFilterQuery(payload);
  const analytics = computeAnalyticsAndSummary(result.allMatchingStudents);

  return (
    <div className="space-y-6">
      <div className="card-surface flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Placement &amp; Internship Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Live summary across {analytics.kpis.totalStudents} registered student record
            {analytics.kpis.totalStudents === 1 ? '' : 's'} in Supabase PostgreSQL.
          </p>
        </div>

        <Link href="/admin/explorer" className="btn-primary">
          <Filter className="h-4 w-4" />
          Open Student Data Explorer
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <AdminKpiGrid kpis={analytics.kpis} />

      <DataSummaryInsights analytics={analytics} />

      <AdminChartsGrid charts={analytics.charts} />
    </div>
  );
}
