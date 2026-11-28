import React from 'react';
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

interface BrandLogoProps {
  href?: string;
  compact?: boolean;
}

export function BrandLogo({ href = '/', compact = false }: BrandLogoProps) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm transition group-hover:bg-brand-700">
        <GraduationCap className="h-6 w-6" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="block text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-base">
            Student Internship
          </span>
          <span className="block text-xs font-medium text-brand-600 dark:text-brand-400">
            Management System
          </span>
        </div>
      )}
    </Link>
  );
}
