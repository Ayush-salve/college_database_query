import { NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  getSupabasePublicEnv,
} from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { url, anonKey } = getSupabasePublicEnv();
  const hasSecret = Boolean(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );
  const configured = Boolean(url && anonKey && hasSecret);

  if (!configured) {
    return NextResponse.json(
      {
        status: 'degraded',
        service: 'student-internship-management-system',
        supabase: {
          configured: false,
          connected: false,
          error: 'Supabase environment variables are missing.',
        },
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }

  try {
    const adminSupabase = createAdminSupabaseClient();
    const { error } = await adminSupabase
      .from('students')
      .select('id', { count: 'exact', head: true });

    if (error) {
      return NextResponse.json(
        {
          status: 'degraded',
          service: 'student-internship-management-system',
          supabase: {
            configured: true,
            connected: false,
            error: error.message,
          },
          timestamp: new Date().toISOString(),
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      status: 'ok',
      service: 'student-internship-management-system',
      supabase: {
        configured: true,
        connected: true,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: 'degraded',
        service: 'student-internship-management-system',
        supabase: {
          configured: true,
          connected: false,
          error: err instanceof Error ? err.message : 'Connection failed.',
        },
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
