import { NextResponse } from 'next/server';
import { requireApiRole } from '@/lib/auth/guards';
import { createAdminSupabaseClient } from '@/lib/supabase/server';
import { studentRegistrationSchema } from '@/lib/validation/student';
import {
  fetchStudentWithRelationsById,
  upsertStudentRecord,
} from '@/lib/student/persistence';

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireApiRole('admin');
  if (!guard.ok) return guard.response;

  try {
    const adminSupabase = createAdminSupabaseClient();
    const student = await fetchStudentWithRelationsById(adminSupabase, params.id);

    if (!student) {
      return NextResponse.json({ error: 'Student record not found.' }, { status: 404 });
    }

    return NextResponse.json({ student });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to load student.' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireApiRole('admin');
  if (!guard.ok) return guard.response;

  try {
    const adminSupabase = createAdminSupabaseClient();
    const existing = await fetchStudentWithRelationsById(adminSupabase, params.id);

    if (!existing) {
      return NextResponse.json({ error: 'Student record not found.' }, { status: 404 });
    }

    const body = await request.json();
    const parsed = studentRegistrationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await upsertStudentRecord(
      adminSupabase,
      existing.profile_id,
      parsed.data,
      existing.id
    );

    return NextResponse.json({
      message: 'Student record updated successfully.',
      student: updated,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to update student record.';
    const status = msg.includes('already exists') ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const guard = await requireApiRole('admin');
  if (!guard.ok) return guard.response;

  try {
    const adminSupabase = createAdminSupabaseClient();
    const existing = await fetchStudentWithRelationsById(adminSupabase, params.id);

    if (!existing) {
      return NextResponse.json({ error: 'Student record not found.' }, { status: 404 });
    }

    const { error } = await adminSupabase
      .from('students')
      .delete()
      .eq('id', params.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'Student record deleted successfully.' });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete student record.' },
      { status: 500 }
    );
  }
}
