'use client';

import React, { useState } from 'react';
import { Download, FileSpreadsheet, Loader2 } from 'lucide-react';
import {
  BRANCH_OPTIONS,
  DEGREE_OPTIONS,
  INTERNSHIP_STATUS_OPTIONS,
} from '@/types/student';
import type { FilterCondition } from '@/lib/filter-engine/schema';
import { useToast } from '@/components/ui/ToastProvider';

export function AdminExportCenterClient() {
  const { showToast } = useToast();
  const [degree, setDegree] = useState('');
  const [branch, setBranch] = useState('');
  const [status, setStatus] = useState('');
  const [minCgpa, setMinCgpa] = useState('');
  const [exporting, setExporting] = useState<'csv' | 'xlsx' | null>(null);

  const handleDownload = async (format: 'csv' | 'xlsx') => {
    setExporting(format);
    try {
      const conditions: FilterCondition[] = [];
      if (degree) {
        conditions.push({ id: 'exp-deg', field: 'degree', operator: 'eq', value: degree });
      }
      if (branch) {
        conditions.push({ id: 'exp-br', field: 'branch', operator: 'eq', value: branch });
      }
      if (status) {
        conditions.push({
          id: 'exp-st',
          field: 'internship_status',
          operator: 'eq',
          value: status,
        });
      }
      if (minCgpa !== '') {
        conditions.push({
          id: 'exp-cgpa',
          field: 'current_cgpa',
          operator: 'gte',
          value: Number(minCgpa),
        });
      }

      const res = await fetch('/api/admin/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          combinator: 'AND',
          conditions,
          sortBy: 'current_cgpa',
          sortOrder: 'desc',
          format,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast({
          type: 'error',
          title: 'Export Failed',
          description: err.error || 'Unable to generate file.',
        });
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `student-internship-export-${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      showToast({
        type: 'success',
        title: 'Download Started',
        description: `Exported filtered dataset as ${format.toUpperCase()}.`,
      });
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="card-surface p-6">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">
        Quick Cohort Export
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Leave fields blank to export all registered students, or filter by degree,
        branch, internship status, and minimum CGPA.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium">Degree</label>
          <select
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className="input-field"
          >
            <option value="">All Degrees</option>
            {DEGREE_OPTIONS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium">Branch</label>
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="input-field"
          >
            <option value="">All Branches</option>
            {BRANCH_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium">Internship Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="input-field"
          >
            <option value="">All Statuses</option>
            {INTERNSHIP_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium">Minimum CGPA</label>
          <input
            type="number"
            step="0.1"
            min={0}
            max={10}
            value={minCgpa}
            onChange={(e) => setMinCgpa(e.target.value)}
            placeholder="e.g. 7.5"
            className="input-field"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={exporting !== null}
          onClick={() => handleDownload('csv')}
          className="btn-secondary"
        >
          {exporting === 'csv' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Download CSV
        </button>

        <button
          type="button"
          disabled={exporting !== null}
          onClick={() => handleDownload('xlsx')}
          className="btn-primary"
        >
          {exporting === 'xlsx' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="h-4 w-4" />
          )}
          Download Excel (.xlsx)
        </button>
      </div>
    </div>
  );
}
