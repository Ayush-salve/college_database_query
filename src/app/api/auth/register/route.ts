import { NextResponse } from 'next/server';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { accountRegisterSchema, studentRegistrationSchema } from '@/lib/validation/student';
import { upsertStudentRecord } from '@/lib/student/persistence';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const accountParsed = accountRegisterSchema.safeParse(body);
    if (!accountParsed.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: accountParsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { full_name, email, mobile, password } = accountParsed.data;
    const hasStudentPayload = Boolean(body.enrollment_number || body.college_name);

    let validatedStudentPayload = null;
    if (hasStudentPayload) {
      const studentParsed = studentRegistrationSchema.safeParse({
        ...body,
        full_name,
        email,
        mobile,
      });
      if (!studentParsed.success) {
        return NextResponse.json(
          {
            error: 'Student registration validation failed',
            details: studentParsed.error.flatten().fieldErrors,
          },
          { status: 400 }
        );
      }
      validatedStudentPayload = studentParsed.data;
    }

    const adminSupabase = createAdminSupabaseClient();

    // Check duplicate email in profiles/students
    const { data: existingProfile } = await adminSupabase
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        { error: 'An account with this email address already exists.' },
        { status: 409 }
      );
    }

    if (validatedStudentPayload) {
      const { data: existingEnrollment } = await adminSupabase
        .from('students')
        .select('id')
        .eq('enrollment_number', validatedStudentPayload.enrollment_number)
        .maybeSingle();

      if (existingEnrollment) {
        return NextResponse.json(
          { error: 'A student with this College Enrollment / Registration Number already exists.' },
          { status: 409 }
        );
      }
    }

    // Create auth user with email confirmed for immediate portal access
    const { data: createdUser, error: createError } = await adminSupabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name,
      },
    });

    if (createError || !createdUser.user) {
      return NextResponse.json(
        { error: createError?.message || 'Failed to create user account.' },
        { status: 400 }
      );
    }

    const userId = createdUser.user.id;

    // Always force 'student' role server-side; ignore any client-supplied role
    const { error: profileError } = await adminSupabase.from('profiles').insert({
      id: userId,
      full_name,
      email,
      mobile,
      role: 'student',
    });

    if (profileError) {
      await adminSupabase.auth.admin.deleteUser(userId);
      return NextResponse.json(
        { error: `Failed to initialize profile: ${profileError.message}` },
        { status: 500 }
      );
    }

    let studentRecord = null;
    if (validatedStudentPayload) {
      try {
        studentRecord = await upsertStudentRecord(
          adminSupabase,
          userId,
          validatedStudentPayload
        );
      } catch (err) {
        await adminSupabase.auth.admin.deleteUser(userId);
        return NextResponse.json(
          { error: err instanceof Error ? err.message : 'Failed to save student registration.' },
          { status: 400 }
        );
      }
    }

    // Sign the newly created student in via SSR cookies
    const serverSupabase = await createServerSupabaseClient();
    const { error: signInError } = await serverSupabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      return NextResponse.json(
        {
          message:
            'Account created and saved, but automatic sign-in failed. Please log in manually.',
          user: {
            id: userId,
            email,
            full_name,
            role: 'student',
          },
          student: studentRecord,
          redirectTo: '/login',
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        message: validatedStudentPayload
          ? 'Student account and internship registration completed successfully.'
          : 'Student account created successfully.',
        user: {
          id: userId,
          email,
          full_name,
          role: 'student',
        },
        student: studentRecord,
        redirectTo: validatedStudentPayload ? '/student/dashboard' : '/student/registration',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred during registration.' },
      { status: 500 }
    );
  }
}
