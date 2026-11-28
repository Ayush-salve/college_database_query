import React from 'react';
import { filterQueryPayloadSchema } from '@/lib/filter-engine/schema';
import { executeStudentFilterQuery } from '@/lib/filter-engine/executor';
import { AdminStudentsDirectoryClient } from '@/components/admin/AdminStudentsDirectoryClient';

export const dynamic = 'force-dynamic';

export default async function AdminAllStudentsPage() {
  const payload = filterQueryPayloadSchema.parse({
    page: 1,
    pageSize: 15,
    sortBy: 'created_at',
    sortOrder: 'desc',
    conditions: [],
  });
  const result = await executeStudentFilterQuery(payload);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          All Registered Students
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Browse, search, inspect, edit, or delete student internship registrations.
        </p>
      </div>

      <AdminStudentsDirectoryClient
        initialStudents={result.paginatedStudents}
        initialTotalCount={result.totalCount}
      />
    </div>
  );
}
