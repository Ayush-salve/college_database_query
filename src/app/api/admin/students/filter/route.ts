import { NextResponse } from 'next/server';
import { requireApiRole } from '@/lib/auth/guards';
import { filterQueryPayloadSchema } from '@/lib/filter-engine/schema';
import { executeStudentFilterQuery } from '@/lib/filter-engine/executor';
import { generateSqlQueryPreview } from '@/lib/filter-engine/sql-generator';
import { computeAnalyticsAndSummary } from '@/lib/analytics/calculator';

export async function POST(request: Request) {
  const guard = await requireApiRole('admin');
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = filterQueryPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid filter query payload',
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const result = await executeStudentFilterQuery(payload);
    const analytics = computeAnalyticsAndSummary(result.allMatchingStudents);
    const sqlPreview = generateSqlQueryPreview(payload);

    return NextResponse.json({
      students: result.paginatedStudents,
      totalCount: result.totalCount,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
      analytics,
      sqlPreview,
    });
  } catch (error) {
    console.error('Filter execution error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to execute filter query.' },
      { status: 500 }
    );
  }
}
