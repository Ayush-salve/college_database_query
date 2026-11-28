import { NextResponse } from 'next/server';
import { requireApiRole } from '@/lib/auth/guards';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { studentRegistrationSchema } from '@/lib/validation/student';
import {
  fetchStudentWithRelationsByProfileId,
  upsertStudentRecord,
} from '@/lib/student/persistence';

export const dynamic = 'force-dynamic';

export async function GET() {
  const guard = await requireApiRole('student');
  if (!guard.ok) return guard.response;

  try {
    const supabase = await createServerSupabaseClient();
    const student = await fetchStudentWithRelationsByProfileId(
      supabase,
      guard.context.userId
    );

    return NextResponse.json({
      profile: guard.context.profile,
      student,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load profile.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const guard = await requireApiRole('student');
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = studentRegistrationSchema.safeParse({
      ...body,
      email: guard.context.email, // Prevent changing auth email via student profile form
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

    const updated = await upsertStudentRecord(
      supabase,
      guard.context.userId,
      parsed.data,
      existing?.id
    );

    return NextResponse.json({
      message: 'Registration details updated successfully.',
      student: updated,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to update registration.';
    const status = msg.includes('already exists') ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
