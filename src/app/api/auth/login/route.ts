import { NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
} from '@/lib/supabase/server';
import { loginSchema } from '@/lib/validation/student';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid credentials format',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email, password, expectedRole } = parsed.data;
    const supabase = await createServerSupabaseClient();

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    // Read authoritative role using server-only admin client after verified password check
    const adminSupabase = createAdminSupabaseClient();
    const { data: profile, error: profileError } = await adminSupabase
      .from('profiles')
      .select('id, full_name, email, role')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: 'User profile not found. Please contact the placement office.' },
        { status: 403 }
      );
    }

    if (expectedRole && profile.role !== expectedRole) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          error:
            expectedRole === 'admin'
              ? 'Access denied. This portal is restricted to administrators only.'
              : 'Please use the Administrator Login portal for admin accounts.',
        },
        { status: 403 }
      );
    }

    const redirectTo =
      profile.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';

    return NextResponse.json({
      message: 'Signed in successfully.',
      user: profile,
      redirectTo,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Authentication service error.' },
      { status: 500 }
    );
  }
}
