'use client';

import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  FileSpreadsheet,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import type { StudentWithRelations } from '@/types/student';
import type { SortableField } from '@/lib/filter-engine/schema';
import type { SelectedSqlColumn } from '@/lib/filter-engine/manual-sql';
import { StudentRegistrationView } from '@/components/student/StudentRegistrationView';
import { StudentRegistrationForm } from '@/components/student/StudentRegistrationForm';
import { useToast } from '@/components/ui/ToastProvider';

interface FilteredStudentsTableProps {
  students: StudentWithRelations[];
  customColumns?: SelectedSqlColumn[] | null;
  customRows?: Record<string, unknown>[] | null;
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
  loading: boolean;
  sortBy: SortableField;
  sortOrder: 'asc' | 'desc';
  onPageChange: (page: number) => void;
  onSortChange: (sortBy: SortableField, sortOrder: 'asc' | 'desc') => void;
  onExport: (format: 'csv' | 'xlsx') => Promise<void>;
  onRefresh: () => void;
}

const STATUS_BADGE_MAP: Record<string, string> = {
  'Looking for Internship':
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
  'Already Placed':
    'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
  'Currently Doing Internship':
    'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
  'Completed Internship':
    'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800',
  'Not Interested Currently':
    'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

function formatCustomCell(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.join(', ');
  return String(value);
}

export function FilteredStudentsTable({
  students,
  customColumns = null,
  customRows = null,
  totalCount,
  page,
  pageSize,
  totalPages,
  loading,
  sortBy,
  sortOrder,
  onPageChange,
  onSortChange,
  onExport,
  onRefresh,
}: FilteredStudentsTableProps) {
  const isCustomColumnView = Boolean(customColumns && customColumns.length > 0 && customRows);
  const { showToast } = useToast();
  const [viewingStudent, setViewingStudent] = useState<StudentWithRelations | null>(null);
  const [editingStudent, setEditingStudent] = useState<StudentWithRelations | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<StudentWithRelations | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<'csv' | 'xlsx' | null>(null);

  const toggleSort = (col: SortableField) => {
    if (sortBy === col) {
      onSortChange(col, sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      onSortChange(col, 'desc');
    }
  };

  const handleExport = async (format: 'csv' | 'xlsx') => {
    setExportingFormat(format);
    try {
      await onExport(format);
    } finally {
      setExportingFormat(null);
    }
  };

  const confirmDelete = async () => {
    if (!deletingStudent) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/students/${deletingStudent.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        showToast({ type: 'error', title: 'Delete Failed', description: data.error });
      } else {
        showToast({
          type: 'success',
          title: 'Record Deleted',
          description: `${deletingStudent.full_name} was removed.`,
        });
        setDeletingStudent(null);
        onRefresh();
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <section className="card-surface overflow-hidden">
        {/* Table Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Matching Student Records
            </h3>
            <p className="text-xs text-slate-500">
              Showing {students.length} of {totalCount} matching student
              {totalCount === 1 ? '' : 's'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={exportingFormat !== null || totalCount === 0}
              onClick={() => handleExport('csv')}
              className="btn-secondary text-xs"
            >
              {exportingFormat === 'csv' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Export CSV
            </button>
            <button
              type="button"
              disabled={exportingFormat !== null || totalCount === 0}
              onClick={() => handleExport('xlsx')}
              className="btn-primary text-xs"
            >
              {exportingFormat === 'xlsx' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileSpreadsheet className="h-3.5 w-3.5" />
              )}
              Export Excel (.xlsx)
            </button>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              {isCustomColumnView ? (
                <tr>
                  {customColumns!.map((col) => (
                    <th key={col.key} className="whitespace-nowrap px-4 py-3 font-mono">
                      {col.label}
                    </th>
                  ))}
                </tr>
              ) : (
                <tr>
                  <th className="px-4 py-3">Student ID</th>
                  <th
                    className="cursor-pointer px-4 py-3 hover:text-brand-600"
                    onClick={() => toggleSort('full_name')}
                  >
                    Student Name
                  </th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">College</th>
                  <th className="px-4 py-3">Degree</th>
                  <th className="px-4 py-3">Branch</th>
                  <th
                    className="cursor-pointer px-4 py-3 hover:text-brand-600"
                    onClick={() => toggleSort('current_cgpa')}
                  >
                    CGPA
                  </th>
                  <th
                    className="cursor-pointer px-4 py-3 hover:text-brand-600"
                    onClick={() => toggleSort('number_of_projects')}
                  >
                    Projects
                  </th>
                  <th className="px-4 py-3">Experience</th>
                  <th className="px-4 py-3">Internship Status</th>
                  <th className="px-4 py-3">Domain</th>
                  <th
                    className="cursor-pointer px-4 py-3 hover:text-brand-600"
                    onClick={() => toggleSort('graduation_year')}
                  >
                    Grad Year
                  </th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              )}
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td
                      colSpan={isCustomColumnView ? customColumns!.length : 13}
                      className="px-4 py-4"
                    >
                      <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
                    </td>
                  </tr>
                ))
              ) : isCustomColumnView ? (
                customRows!.length === 0 ? (
                  <tr>
                    <td
                      colSpan={customColumns!.length}
                      className="px-4 py-12 text-center text-sm text-slate-500"
                    >
                      No student records match the current SQL query.
                    </td>
                  </tr>
                ) : (
                  customRows!.map((row, rowIdx) => (
                    <tr
                      key={rowIdx}
                      className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      {customColumns!.map((col) => (
                        <td
                          key={col.key}
                          className="whitespace-nowrap px-4 py-3 text-slate-800 dark:text-slate-200"
                        >
                          {formatCustomCell(row[col.key])}
                        </td>
                      ))}
                    </tr>
                  ))
                )
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={13} className="px-4 py-12 text-center text-sm text-slate-500">
                    No student records match the current filter criteria.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr
                    key={s.id}
                    className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-slate-700 dark:text-slate-300">
                      {s.enrollment_number}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900 dark:text-white">
                      {s.full_name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-400">
                      {s.email}
                    </td>
                    <td className="max-w-[160px] truncate px-4 py-3" title={s.college_name}>
                      {s.college_name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{s.degree}</td>
                    <td className="max-w-[170px] truncate px-4 py-3" title={s.branch}>
                      {s.branch}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-bold text-brand-600">
                      {s.current_cgpa}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-center">
                      {s.number_of_projects}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {s.is_fresher ? 'Fresher' : 'Experienced'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE_MAP[s.internship_status] || ''
                        }`}
                      >
                        {s.internship_status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 dark:text-slate-300">
                      {s.active_internship_domain || s.preferred_domain || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{s.graduation_year}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingStudent(s)}
                          title="View Details"
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingStudent(s)}
                          title="Edit Record"
                          className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-amber-600 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingStudent(s)}
                          title="Delete Record"
                          className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-3.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <span>
            Page {page} of {totalPages} ({totalCount} total records, {pageSize} per page)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => onPageChange(page - 1)}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => onPageChange(page + 1)}
              className="btn-secondary px-3 py-1.5 text-xs"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* View Modal */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-slate-50 p-6 shadow-2xl dark:bg-slate-950">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {viewingStudent.full_name}
                </h3>
                <p className="text-xs text-slate-500">
                  Enrollment: {viewingStudent.enrollment_number}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingStudent(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <StudentRegistrationView student={viewingStudent} />
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-slate-50 p-6 shadow-2xl dark:bg-slate-950">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Edit Student Record: {editingStudent.full_name}
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <StudentRegistrationForm
              mode="admin_edit"
              initialStudent={editingStudent}
              onSuccess={() => {
                setEditingStudent(null);
                onRefresh();
              }}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Confirm Delete Student Record
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Are you sure you want to permanently remove{' '}
              <strong>{deletingStudent.full_name}</strong> (
              {deletingStudent.enrollment_number}) from the internship database?
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeletingStudent(null)}
                className="btn-secondary text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
