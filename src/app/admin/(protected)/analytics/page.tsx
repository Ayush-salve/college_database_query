import React from 'react';
import { filterQueryPayloadSchema } from '@/lib/filter-engine/schema';
import { executeStudentFilterQuery } from '@/lib/filter-engine/executor';
import { computeAnalyticsAndSummary } from '@/lib/analytics/calculator';
import { AdminKpiGrid } from '@/components/admin/AdminKpiGrid';
import { AdminChartsGrid } from '@/components/admin/AdminChartsGrid';
import { DataSummaryInsights } from '@/components/admin/DataSummaryInsights';

export const dynamic = 'force-dynamic';

export default async function AdminAnalyticsPage() {
  const payload = filterQueryPayloadSchema.parse({
    page: 1,
    pageSize: 200,
    conditions: [],
  });
  const result = await executeStudentFilterQuery(payload);
  const analytics = computeAnalyticsAndSummary(result.allMatchingStudents);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Placement Analytics &amp; Insights
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Comprehensive distribution graphs and automated rule-based insights across all
          registered students. To analyze a filtered subset, use the Data Explorer.
        </p>
      </div>

      <AdminKpiGrid kpis={analytics.kpis} />
      <DataSummaryInsights analytics={analytics} />
      <AdminChartsGrid charts={analytics.charts} />
    </div>
  );
}
