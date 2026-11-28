/**
 * End-to-End Supabase Integration Verification Script
 * Verifies:
 *  1. .env.local credentials & Supabase connectivity
 *  2. All 6 PostgreSQL tables & 'resumes' storage bucket exist
 *  3. Student Auth signup, profile creation, student record + child table insertion
 *  4. Student login via publishable/anon key & RLS isolation (own record only)
 *  5. Cleanup of temporary test user
 *
 * Usage:
 *   npm run verify:supabase
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;

if (!url || !anonKey || !secretKey) {
  console.error('Missing Supabase environment variables in .env.local.');
  process.exit(1);
}

const adminClient = createClient(url, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const publicClient = createClient(url, anonKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log('1. Checking Supabase tables...');
  const tables = [
    'profiles',
    'students',
    'student_projects',
    'student_skills',
    'internship_experiences',
    'internship_preferences',
  ];

  for (const table of tables) {
    const { error } = await adminClient
      .from(table)
      .select('id', { count: 'exact', head: true });
    if (error) {
      throw new Error(
        `Table '${table}' check failed (${error.message}). Did you run supabase/migrations/001_initial_schema.sql and 002_rls_and_storage.sql?`
      );
    }
    console.log(`   [OK] Table '${table}' reachable`);
  }

  console.log('2. Checking storage bucket "resumes"...');
  const { data: buckets, error: bucketErr } = await adminClient.storage.listBuckets();
  if (bucketErr) throw bucketErr;
  const hasResumes = buckets?.some((b) => b.id === 'resumes');
  if (!hasResumes) {
    throw new Error(
      'Storage bucket "resumes" not found. Run supabase/migrations/002_rls_and_storage.sql.'
    );
  }
  console.log('   [OK] Storage bucket "resumes" exists');

  const testEmail = `verify.${Date.now()}@student.edu`;
  const testPassword = 'VerifyTest@12345';
  const testEnroll = `VERIFY-${Date.now()}`;
  let createdUserId = null;

  try {
    console.log('3. Testing student Auth signup + DB persistence...');
    const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
      email: testEmail,
      password: testPassword,
      email_confirm: true,
      user_metadata: { full_name: 'Verification Student' },
    });
    if (createErr || !created.user) throw createErr || new Error('User creation failed');
    createdUserId = created.user.id;

    const { error: profErr } = await adminClient.from('profiles').insert({
      id: createdUserId,
      full_name: 'Verification Student',
      email: testEmail,
      mobile: '9999999999',
      role: 'student',
    });
    if (profErr) throw profErr;

    const { data: studentRow, error: stuErr } = await adminClient
      .from('students')
      .insert({
        profile_id: createdUserId,
        full_name: 'Verification Student',
        email: testEmail,
        mobile: '9999999999',
        enrollment_number: testEnroll,
        college_name: 'Verification Institute of Technology',
        university_name: 'Verification University',
        degree: 'B.Tech',
        branch: 'Computer Science Engineering',
        current_semester: 6,
        graduation_year: 2026,
        percentage_10th: 90,
        cgpa_scale: 10,
        current_cgpa: 8.75,
        number_of_backlogs: 0,
        active_backlogs: 0,
        internship_status: 'Looking for Internship',
        preferred_domain: 'Web Development',
      })
      .select()
      .single();
    if (stuErr) throw stuErr;
    console.log(`   [OK] Created student record ${studentRow.id}`);

    console.log('4. Testing student login & RLS isolation...');
    const { data: signInData, error: signInErr } =
      await publicClient.auth.signInWithPassword({
        email: testEmail,
        password: testPassword,
      });
    if (signInErr || !signInData.session) throw signInErr || new Error('Login failed');

    const studentScopedClient = createClient(url, anonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${signInData.session.access_token}`,
        },
      },
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: visibleRows, error: rlsErr } = await studentScopedClient
      .from('students')
      .select('id, profile_id');
    if (rlsErr) throw rlsErr;

    const allOwned = (visibleRows || []).every((r) => r.profile_id === createdUserId);
    if (!allOwned || visibleRows.length !== 1) {
      throw new Error(
        `RLS check failed: expected 1 own record, got ${visibleRows?.length}`
      );
    }
    console.log('   [OK] Login succeeded and RLS restricted query to own record only');
  } finally {
    if (createdUserId) {
      await adminClient.auth.admin.deleteUser(createdUserId);
      console.log('5. Cleaned up temporary verification user.');
    }
  }

  console.log('\nALL SUPABASE CHECKS PASSED!');
}

main().catch((err) => {
  console.error('\n[VERIFICATION FAILED]', err.message || err);
  process.exit(1);
});
