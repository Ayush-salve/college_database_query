'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AnalyticsSummary } from '@/lib/analytics/calculator';

const COLORS = [
  '#4f46e5',
  '#10b981',
  '#f59e0b',
  '#0ea5e9',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#64748b',
];

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-64 items-center justify-center text-sm text-slate-400">
      {message}
    </div>
  );
}

export function AdminChartsGrid({ charts }: { charts: AnalyticsSummary['charts'] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* 1. Internship Status Distribution (Pie) */}
      <div className="card-surface p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Internship Status Distribution
        </h3>
        <p className="text-xs text-slate-500">Breakdown by current placement stage</p>
        {charts.internshipStatusDistribution.length === 0 ? (
          <EmptyChart message="No matching records to chart" />
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.internshipStatusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={82}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {charts.internshipStatusDistribution.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 2. Branch-wise Student Distribution (Bar) */}
      <div className="card-surface p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Branch-wise Student Distribution
        </h3>
        <p className="text-xs text-slate-500">Students per engineering/academic branch</p>
        {charts.branchDistribution.length === 0 ? (
          <EmptyChart message="No matching records to chart" />
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.branchDistribution} margin={{ bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10 }}
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                  height={56}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Students" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 3. Degree-wise Distribution (Bar) */}
      <div className="card-surface p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Degree-wise Distribution
        </h3>
        <p className="text-xs text-slate-500">Cohort split across degrees</p>
        {charts.degreeDistribution.length === 0 ? (
          <EmptyChart message="No matching records to chart" />
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.degreeDistribution}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Students" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 4. CGPA Distribution (Bar) */}
      <div className="card-surface p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          CGPA Distribution
        </h3>
        <p className="text-xs text-slate-500">Normalized to 10-point CGPA bands</p>
        <div className="mt-4 h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.cgpaDistribution}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" name="Students" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 5. Internship Domain Distribution (Pie) */}
      <div className="card-surface p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Internship Domain Distribution
        </h3>
        <p className="text-xs text-slate-500">Preferred or active technical domains</p>
        {charts.domainDistribution.length === 0 ? (
          <EmptyChart message="No domain data in current selection" />
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.domainDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={82}
                >
                  {charts.domainDistribution.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 6. Experience vs Fresher Distribution (Donut) */}
      <div className="card-surface p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Experience vs Fresher Distribution
        </h3>
        <p className="text-xs text-slate-500">Students with prior experience vs freshers</p>
        {charts.experienceVsFresher.length === 0 ? (
          <EmptyChart message="No matching records to chart" />
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.experienceVsFresher}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {charts.experienceVsFresher.map((_, idx) => (
                    <Cell key={idx} fill={idx === 0 ? '#6366f1' : '#14b8a6'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
