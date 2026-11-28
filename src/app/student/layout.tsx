import React from 'react';
import { requirePageRole } from '@/lib/auth/guards';
import { StudentShell } from '@/components/student/StudentShell';

export const dynamic = 'force-dynamic';

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requirePageRole('student');

  return (
    <StudentShell
      studentName={ctx.profile.full_name}
      studentEmail={ctx.profile.email}
    >
      {children}
    </StudentShell>
  );
}
