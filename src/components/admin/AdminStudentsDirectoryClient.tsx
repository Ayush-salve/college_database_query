'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import type { StudentWithRelations } from '@/types/student';
import type { SortableField } from '@/lib/filter-engine/schema';
import { FilteredStudentsTable } from '@/components/admin/FilteredStudentsTable';
import { useToast } from '@/components/ui/ToastProvider';

interface AdminStudentsDirectoryClientProps {
  initialStudents: StudentWithRelations[];
  initialTotalCount: number;
}

export function AdminStudentsDirectoryClient({
  initialStudents,
  initialTotalCount,
}: AdminStudentsDirectoryClientProps) {
  const { showToast } = useToast();
  const [students, setStudents] = useState<StudentWithRelations[]>(initialStudents);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortableField>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 15;
  const [totalPages, setTotalPages] = useState(
    Math.max(1, Math.ceil(initialTotalCount / pageSize))
  );
  const [loading, setLoading] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/students/filter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          combinator: 'AND',
          conditions: [],
          search,
          sortBy,
          sortOrder,
          page,
          pageSize,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setStudents(data.students);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      }
    } finally {
      setLoading(false);
    }
  }, [search, sortBy, sortOrder, page]);

  const isFirstMount = useRef(true);

  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    const timer = setTimeout(() => {
      fetchList();
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchList]);

  const handleExport = async (format: 'csv' | 'xlsx') => {
    const res = await fetch('/api/admin/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        combinator: 'AND',
        conditions: [],
        search,
        sortBy,
        sortOrder,
        format,
      }),
    });
    if (!res.ok) {
      showToast({ type: 'error', title: 'Export failed' });
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `students-${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="card-surface p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, email, college, or enrollment ID..."
            className="input-field pl-9"
          />
        </div>
      </div>

      <FilteredStudentsTable
        students={students}
        totalCount={totalCount}
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        loading={loading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onPageChange={setPage}
        onSortChange={(sb, so) => {
          setSortBy(sb);
          setSortOrder(so);
          setPage(1);
        }}
        onExport={handleExport}
        onRefresh={fetchList}
      />
    </div>
  );
}
