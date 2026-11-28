import { NextResponse } from 'next/server';
import { requireApiRole } from '@/lib/auth/guards';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { studentRegistrationSchema } from '@/lib/validation/student';
import {
  fetchStudentWithRelationsByProfileId,
  upsertStudentRecord,
} from '@/lib/student/persistence';

export async function POST(request: Request) {
  const guard = await requireApiRole('student');
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = studentRegistrationSchema.safeParse({
      ...body,
      email: guard.context.email,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const existing = await fetchStudentWithRelationsByProfileId(
      supabase,
      guard.context.userId
    );

    const student = await upsertStudentRecord(
      supabase,
      guard.context.userId,
      parsed.data,
      existing?.id
    );

    return NextResponse.json(
      {
        message: 'Student internship registration saved successfully.',
        student,
      },
      { status: existing ? 200 : 201 }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to save registration.';
    const status = msg.includes('already exists') ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
