'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { StudentWithRelations } from '@/types/student';
import type {
  FilterCondition,
  FilterQueryPayload,
  SortableField,
} from '@/lib/filter-engine/schema';
import type { SelectedSqlColumn } from '@/lib/filter-engine/manual-sql';
import { generateSqlQueryPreview } from '@/lib/filter-engine/sql-generator';
import type { AnalyticsSummary } from '@/lib/analytics/calculator';
import { FilterBuilderPanel } from '@/components/admin/FilterBuilderPanel';
import { SqlQueryViewer } from '@/components/admin/SqlQueryViewer';
import { AdminKpiGrid } from '@/components/admin/AdminKpiGrid';
import { FilteredStudentsTable } from '@/components/admin/FilteredStudentsTable';
import { DataSummaryInsights } from '@/components/admin/DataSummaryInsights';
import { AdminChartsGrid } from '@/components/admin/AdminChartsGrid';
import { useToast } from '@/components/ui/ToastProvider';

interface AdminExplorerWorkspaceProps {
  initialStudents: StudentWithRelations[];
  initialTotalCount: number;
  initialAnalytics: AnalyticsSummary;
}

export function AdminExplorerWorkspace({
  initialStudents,
  initialTotalCount,
  initialAnalytics,
}: AdminExplorerWorkspaceProps) {
  const { showToast } = useToast();

  const [combinator, setCombinator] = useState<'AND' | 'OR'>('AND');
  const [conditions, setConditions] = useState<FilterCondition[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortableField>('current_cgpa');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [students, setStudents] = useState<StudentWithRelations[]>(initialStudents);
  const [totalCount, setTotalCount] = useState(initialTotalCount);
  const [totalPages, setTotalPages] = useState(
    Math.max(1, Math.ceil(initialTotalCount / pageSize))
  );
  const [analytics, setAnalytics] = useState<AnalyticsSummary>(initialAnalytics);
  const [loading, setLoading] = useState(false);

  const [manualMode, setManualMode] = useState(false);
  const [manualSql, setManualSql] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [customColumns, setCustomColumns] = useState<SelectedSqlColumn[] | null>(null);
  const [customRows, setCustomRows] = useState<Record<string, unknown>[] | null>(null);

  // Live SQL Preview updates immediately on every filter state change
  const currentPayload: FilterQueryPayload = useMemo(
    () => ({
      combinator,
      conditions,
      search,
      sortBy,
      sortOrder,
      page,
      pageSize,
    }),
    [combinator, conditions, search, sortBy, sortOrder, page]
  );

  const liveSqlPreview = useMemo(
    () => generateSqlQueryPreview(currentPayload),
    [currentPayload]
  );

  const runFilterQuery = useCallback(
    async (overridePayload?: FilterQueryPayload) => {
      const targetPayload = overridePayload || currentPayload;
      setLoading(true);
      try {
        const res = await fetch('/api/admin/students/filter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(targetPayload),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast({
            type: 'error',
            title: 'Filter Error',
            description: data.error || 'Could not execute query.',
          });
          return;
        }
        setStudents(data.students);
        setCustomColumns(null);
        setCustomRows(null);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
        setPage(data.page);
        setAnalytics(data.analytics);
      } catch {
        showToast({
          type: 'error',
          title: 'Network Error',
          description: 'Failed to reach filter API.',
        });
      } finally {
        setLoading(false);
      }
    },
    [currentPayload, showToast]
  );

  const isFirstMount = useRef(true);

  const runManualSqlQuery = useCallback(
    async (targetPage = 1, sqlOverride?: string, silent = false) => {
      const sqlToRun = (sqlOverride ?? manualSql).trim();
      if (!sqlToRun) {
        if (!silent) setManualError('Please enter a SQL SELECT query.');
        return;
      }

      if (!silent) setLoading(true);
      setManualError(null);
      try {
        const res = await fetch('/api/admin/students/sql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sql: sqlToRun,
            page: targetPage,
            pageSize,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (!silent) {
            const msg = data.error || 'Could not execute SQL query.';
            setManualError(msg);
            showToast({
              type: 'error',
              title: 'SQL Query Error',
              description: msg,
            });
          }
          return;
        }
        setStudents(data.students);
        setCustomColumns(data.selectedColumns ?? null);
        setCustomRows(data.projectedRows ?? null);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
        setPage(data.page);
        setAnalytics(data.analytics);
      } catch {
        if (!silent) {
          const msg = 'Failed to reach SQL execution API.';
          setManualError(msg);
          showToast({
            type: 'error',
            title: 'Network Error',
            description: msg,
          });
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [manualSql, showToast]
  );

  // Live-update table columns & rows as manual SQL query changes (debounced)
  useEffect(() => {
    if (!manualMode) return;
    const trimmed = manualSql.trim();
    if (!trimmed) return;
    const timer = setTimeout(() => {
      runManualSqlQuery(1, trimmed, true);
    }, 400);
    return () => clearTimeout(timer);
  }, [manualMode, manualSql, runManualSqlQuery]);

  // Reactive re-query when search, sort, or page changes (debounced for search)
  useEffect(() => {
    if (isFirstMount.current) {
      isFirstMount.current = false;
      return;
    }
    if (manualMode) return;
    const timer = setTimeout(() => {
      runFilterQuery();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, sortBy, sortOrder, page, conditions, combinator, manualMode, runFilterQuery]);

  const handleToggleManualMode = (enable: boolean) => {
    setManualError(null);
    if (enable) {
      const nextSql = manualSql.trim() ? manualSql : liveSqlPreview.sql;
      if (!manualSql.trim()) {
        setManualSql(nextSql);
      }
      setManualMode(true);
      runManualSqlQuery(1, nextSql, true);
    } else {
      setManualMode(false);
      setCustomColumns(null);
      setCustomRows(null);
      setPage(1);
      runFilterQuery({ ...currentPayload, page: 1 });
    }
  };

  const handleClearAll = () => {
    setManualMode(false);
    setManualError(null);
    setCustomColumns(null);
    setCustomRows(null);
    setCombinator('AND');
    setConditions([]);
    setSearch('');
    setSortBy('current_cgpa');
    setSortOrder('desc');
    setPage(1);
  };

  const handleExport = async (format: 'csv' | 'xlsx') => {
    try {
      const res = await fetch('/api/admin/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...currentPayload,
          ...(manualMode && manualSql.trim() ? { manualSql } : {}),
          format,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast({
          type: 'error',
          title: 'Export Failed',
          description: err.error || 'Could not export filtered records.',
        });
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `filtered-students-${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      showToast({
        type: 'success',
        title: 'Export Complete',
        description: `Downloaded ${totalCount} filtered student records as ${format.toUpperCase()}.`,
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Export Error',
        description: 'Network error while generating export.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Dynamic Filter Builder */}
      <FilterBuilderPanel
        combinator={combinator}
        conditions={conditions}
        search={search}
        sortBy={sortBy}
        sortOrder={sortOrder}
        loading={loading}
        onChangeCombinator={(c) => {
          setManualMode(false);
          setManualError(null);
          setCombinator(c);
          setPage(1);
        }}
        onChangeConditions={(next) => {
          setManualMode(false);
          setManualError(null);
          setConditions(next);
          setPage(1);
        }}
        onChangeSearch={(s) => {
          setManualMode(false);
          setManualError(null);
          setSearch(s);
          setPage(1);
        }}
        onChangeSort={(sb, so) => {
          setManualMode(false);
          setManualError(null);
          setSortBy(sb);
          setSortOrder(so);
          setPage(1);
        }}
        onApply={() => {
          setManualMode(false);
          setManualError(null);
          runFilterQuery();
        }}
        onClearAll={handleClearAll}
      />

      {/* 2. Automatic SQL Query Generator / Manual SQL Editor */}
      <SqlQueryViewer
        sql={liveSqlPreview.sql}
        hasActiveFilters={liveSqlPreview.hasActiveFilters}
        activeFilterCount={liveSqlPreview.activeFilterCount}
        onReset={handleClearAll}
        isManualMode={manualMode}
        manualSql={manualSql}
        manualError={manualError}
        runningManual={loading}
        onToggleManualMode={handleToggleManualMode}
        onChangeManualSql={(next) => {
          setManualSql(next);
          if (manualError) setManualError(null);
        }}
        onRunManualSql={() => runManualSqlQuery(1)}
      />

      {/* 3. Reactive Top KPI Summary */}
      <AdminKpiGrid kpis={analytics.kpis} />

      {/* 4. Filtered Student Data Table */}
      <FilteredStudentsTable
        students={students}
        customColumns={manualMode ? customColumns : null}
        customRows={manualMode ? customRows : null}
        totalCount={totalCount}
        page={page}
        pageSize={pageSize}
        totalPages={totalPages}
        loading={loading}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          if (manualMode) {
            runManualSqlQuery(nextPage);
          }
        }}
        onSortChange={(sb, so) => {
          setManualMode(false);
          setManualError(null);
          setSortBy(sb);
          setSortOrder(so);
        }}
        onExport={handleExport}
        onRefresh={() => (manualMode ? runManualSqlQuery(page) : runFilterQuery())}
      />

      {/* 5. Automatic Data Summary & Insights */}
      <DataSummaryInsights analytics={analytics} />

      {/* 6. Reactive Recharts Visualizations */}
      <AdminChartsGrid charts={analytics.charts} />
    </div>
  );
}
