import { NextResponse } from 'next/server';
import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { Profile, UserRole } from '@/types/student';

export interface AuthSessionContext {
  userId: string;
  email: string;
  profile: Profile;
}

export async function getAuthenticatedContext(): Promise<AuthSessionContext | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email || profile.email,
    profile: profile as Profile,
  };
}

export async function requirePageRole(role: UserRole): Promise<AuthSessionContext> {
  const ctx = await getAuthenticatedContext();

  if (!ctx) {
    redirect(role === 'admin' ? '/admin/login' : '/login');
  }

  if (ctx.profile.role !== role) {
    redirect(ctx.profile.role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
  }

  return ctx;
}

export async function requireApiRole(
  role: UserRole
): Promise<{ ok: true; context: AuthSessionContext } | { ok: false; response: NextResponse }> {
  const ctx = await getAuthenticatedContext();

  if (!ctx) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Authentication required. Please log in.' },
        { status: 401 }
      ),
    };
  }

  if (ctx.profile.role !== role) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: `Forbidden. ${role === 'admin' ? 'Administrator' : 'Student'} access required.` },
        { status: 403 }
      ),
    };
  }

  return { ok: true, context: ctx };
}
