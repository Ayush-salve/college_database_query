/**
 * Protected CLI Script: Create or promote an Administrator user in Supabase Auth + profiles table.
 * Usage:
 *   Set NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD
 *   in .env.local (or environment), then run:
 *   node --env-file=.env.local scripts/create-admin.mjs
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

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
const adminEmail = process.env.ADMIN_SEED_EMAIL;
const adminPassword = process.env.ADMIN_SEED_PASSWORD;
const adminName = process.env.ADMIN_SEED_NAME || 'Placement Administrator';

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

if (!adminEmail || !adminPassword) {
  console.error('Missing ADMIN_SEED_EMAIL or ADMIN_SEED_PASSWORD.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) throw listError;

  let user = listData.users.find((u) => u.email?.toLowerCase() === adminEmail.toLowerCase());

  if (!user) {
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: { full_name: adminName },
    });
    if (createError) throw createError;
    user = created.user;
    console.log(`Created Supabase Auth user for ${adminEmail} (${user.id})`);
  } else {
    console.log(`Found existing Supabase Auth user for ${adminEmail} (${user.id})`);
  }

  const { error: profileError } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      full_name: adminName,
      email: adminEmail,
      role: 'admin',
    },
    { onConflict: 'id' }
  );

  if (profileError) throw profileError;

  console.log(`Successfully granted 'admin' role to ${adminEmail}.`);
}

main().catch((err) => {
  console.error('Failed to seed admin:', err.message || err);
  process.exit(1);
});
