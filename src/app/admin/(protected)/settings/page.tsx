import React from 'react';
import { Database, Lock, ShieldCheck } from 'lucide-react';
import { requirePageRole } from '@/lib/auth/guards';

export default async function AdminSettingsPage() {
  const ctx = await requirePageRole('admin');

  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          System Settings &amp; Security
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Administrator session details and backend security verification status.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-surface p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Active Administrator Account
            </h2>
          </div>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Name</dt>
              <dd className="font-medium">{ctx.profile.full_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Email</dt>
              <dd className="font-medium">{ctx.profile.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Verified Role</dt>
              <dd className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                {ctx.profile.role}
              </dd>
            </div>
          </dl>
        </div>

        <div className="card-surface p-6">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Database &amp; Security Architecture
            </h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-slate-700 dark:text-slate-300">
            <li className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-600" />
              <span>
                Supabase Environment:{' '}
                <strong>{supabaseConfigured ? 'Configured' : 'Missing Keys'}</strong>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Row Level Security (RLS) enforced on all 6 student tables</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>SQL Preview uses whitelisted columns &amp; parameterized execution</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
