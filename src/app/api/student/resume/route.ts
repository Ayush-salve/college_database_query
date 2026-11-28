import { NextResponse } from 'next/server';
import { getAuthenticatedContext, requireApiRole } from '@/lib/auth/guards';
import { createAdminSupabaseClient } from '@/lib/supabase/server';

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function POST(request: Request) {
  const guard = await requireApiRole('student');
  if (!guard.ok) return guard.response;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No resume file provided.' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Only PDF, DOC, and DOCX files are allowed.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Resume file must be 5 MB or smaller.' },
        { status: 400 }
      );
    }

    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${guard.context.userId}/${Date.now()}-${sanitizedName}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const adminSupabase = createAdminSupabaseClient();
    const { error: uploadError } = await adminSupabase.storage
      .from('resumes')
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'Resume uploaded successfully.',
      storagePath,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Resume upload error.' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const ctx = await getAuthenticatedContext();
  if (!ctx) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');

  if (!path) {
    return NextResponse.json({ error: 'Missing path parameter.' }, { status: 400 });
  }

  // External URL passthrough
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return NextResponse.json({ signedUrl: path });
  }

  // Enforce ownership unless user is admin
  if (ctx.profile.role !== 'admin' && !path.startsWith(`${ctx.userId}/`)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const adminSupabase = createAdminSupabaseClient();
  const { data, error } = await adminSupabase.storage
    .from('resumes')
    .createSignedUrl(path, 300);

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: error?.message || 'Could not generate signed URL.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ signedUrl: data.signedUrl });
}
