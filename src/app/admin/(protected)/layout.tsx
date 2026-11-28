import React from 'react';
import { requirePageRole } from '@/lib/auth/guards';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requirePageRole('admin');

  return (
    <AdminShell
      adminName={ctx.profile.full_name}
      adminEmail={ctx.profile.email}
    >
      {children}
    </AdminShell>
  );
}
