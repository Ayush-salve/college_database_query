import { NextResponse } from 'next/server';
import { requireApiRole } from '@/lib/auth/guards';
import {
  executeManualStudentSqlQuery,
  manualSqlRequestSchema,
} from '@/lib/filter-engine/manual-sql';
import { computeAnalyticsAndSummary } from '@/lib/analytics/calculator';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const guard = await requireApiRole('admin');
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = manualSqlRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.flatten().fieldErrors.sql?.[0] || 'Invalid SQL query request.',
        },
        { status: 400 }
      );
    }

    const { sql, page, pageSize } = parsed.data;
    const result = await executeManualStudentSqlQuery(sql, page, pageSize);
    const analytics = computeAnalyticsAndSummary(result.allMatchingStudents);

    return NextResponse.json({
      students: result.paginatedStudents,
      selectedColumns: result.selectedColumns,
      projectedRows: result.projectedRows,
      totalCount: result.totalCount,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
      analytics,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to execute SQL query.',
      },
      { status: 400 }
    );
  }
}
