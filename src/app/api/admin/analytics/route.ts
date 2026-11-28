import { NextResponse } from 'next/server';
import { requireApiRole } from '@/lib/auth/guards';
import { filterQueryPayloadSchema } from '@/lib/filter-engine/schema';
import { executeStudentFilterQuery } from '@/lib/filter-engine/executor';
import { computeAnalyticsAndSummary } from '@/lib/analytics/calculator';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireApiRole('admin');
  if (!guard.ok) return guard.response;

  try {
    const payload = filterQueryPayloadSchema.parse({
      page: 1,
      pageSize: 200,
      conditions: [],
    });

    const result = await executeStudentFilterQuery(payload);
    const analytics = computeAnalyticsAndSummary(result.allMatchingStudents);

    return NextResponse.json({
      totalCount: result.totalCount,
      analytics,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load analytics.' },
      { status: 500 }
    );
  }
}
