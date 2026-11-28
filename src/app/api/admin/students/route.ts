import { NextResponse } from 'next/server';
import { requireApiRole } from '@/lib/auth/guards';
import { filterQueryPayloadSchema } from '@/lib/filter-engine/schema';
import { executeStudentFilterQuery } from '@/lib/filter-engine/executor';
import { computeAnalyticsAndSummary } from '@/lib/analytics/calculator';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const guard = await requireApiRole('admin');
  if (!guard.ok) return guard.response;

  try {
    const { searchParams } = new URL(request.url);
    const parsed = filterQueryPayloadSchema.safeParse({
      search: searchParams.get('search') || '',
      sortBy: searchParams.get('sortBy') || 'created_at',
      sortOrder: searchParams.get('sortOrder') || 'desc',
      page: searchParams.get('page') || 1,
      pageSize: searchParams.get('pageSize') || 20,
      conditions: [],
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await executeStudentFilterQuery(parsed.data);
    const analytics = computeAnalyticsAndSummary(result.allMatchingStudents);

    return NextResponse.json({
      students: result.paginatedStudents,
      totalCount: result.totalCount,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
      analytics,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch students.' },
      { status: 500 }
    );
  }
}
