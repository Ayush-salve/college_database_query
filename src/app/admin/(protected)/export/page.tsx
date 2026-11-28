import React from 'react';
import Link from 'next/link';
import { Filter } from 'lucide-react';
import { AdminExportCenterClient } from '@/components/admin/AdminExportCenterClient';

export const dynamic = 'force-dynamic';

export default function AdminExportPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Export Student Records
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Download student cohorts as CSV or Excel (.xlsx) spreadsheets. For granular
            21-field filtering before export, use Data Explorer.
          </p>
        </div>
        <Link href="/admin/explorer" className="btn-secondary text-xs">
          <Filter className="h-4 w-4" />
          Filter in Data Explorer
        </Link>
      </div>

      <AdminExportCenterClient />
    </div>
  );
}
