import React from 'react';
import { filterQueryPayloadSchema } from '@/lib/filter-engine/schema';
import { executeStudentFilterQuery } from '@/lib/filter-engine/executor';
import { computeAnalyticsAndSummary } from '@/lib/analytics/calculator';
import { AdminExplorerWorkspace } from '@/components/admin/AdminExplorerWorkspace';

export const dynamic = 'force-dynamic';

export default async function AdminExplorerPage() {
  const initialPayload = filterQueryPayloadSchema.parse({
    page: 1,
    pageSize: 15,
    sortBy: 'current_cgpa',
    sortOrder: 'desc',
    conditions: [],
  });

  const result = await executeStudentFilterQuery(initialPayload);
  const analytics = computeAnalyticsAndSummary(result.allMatchingStudents);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Student Data Explorer &amp; SQL Query Engine
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Build multi-condition AND/OR queries across student records, inspect the
          generated SQL query in real time, analyze matching cohorts, and export results.
        </p>
      </div>

      <AdminExplorerWorkspace
        initialStudents={result.paginatedStudents}
        initialTotalCount={result.totalCount}
        initialAnalytics={analytics}
      />
    </div>
  );
}
