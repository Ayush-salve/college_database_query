import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { z } from 'zod';
import { requireApiRole } from '@/lib/auth/guards';
import { filterQueryPayloadSchema } from '@/lib/filter-engine/schema';
import { executeStudentFilterQuery } from '@/lib/filter-engine/executor';
import { executeManualStudentSqlQuery } from '@/lib/filter-engine/manual-sql';
import type { StudentWithRelations } from '@/types/student';

const exportRequestSchema = filterQueryPayloadSchema.extend({
  format: z.enum(['csv', 'xlsx']).default('csv'),
  manualSql: z.string().optional(),
});

function escapeCsvCell(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function mapStudentToExportRow(s: StudentWithRelations) {
  const programmingLanguages = (s.student_skills || [])
    .filter((sk) => sk.skill_category === 'programming_language')
    .map((sk) => sk.skill_name)
    .join('; ');

  const technicalSkills = (s.student_skills || [])
    .filter((sk) => sk.skill_category !== 'programming_language')
    .map((sk) => sk.skill_name)
    .join('; ');

  return {
    enrollment_number: s.enrollment_number,
    full_name: s.full_name,
    email: s.email,
    mobile: s.mobile,
    college_name: s.college_name,
    university_name: s.university_name,
    degree: s.degree,
    branch: s.branch,
    current_semester: s.current_semester,
    graduation_year: s.graduation_year,
    current_cgpa: s.current_cgpa,
    percentage_10th: s.percentage_10th,
    percentage_12th: s.percentage_12th ?? '',
    number_of_backlogs: s.number_of_backlogs,
    active_backlogs: s.active_backlogs,
    number_of_projects: s.number_of_projects,
    is_fresher: s.is_fresher ? 'Fresher' : 'Experienced',
    previous_internship: s.previous_internship ? 'Yes' : 'No',
    internship_status: s.internship_status,
    internship_domain: s.active_internship_domain || s.preferred_domain || '',
    company_name: s.active_company_name || '',
    role: s.active_internship_role || '',
    stipend: s.active_stipend ?? s.expected_stipend ?? '',
    preferred_work_mode: s.preferred_work_mode || '',
    preferred_location: s.preferred_location || '',
    city: s.city || '',
    state: s.state || '',
    programming_languages: programmingLanguages,
    technical_skills: technicalSkills,
    linkedin_url: s.linkedin_url || '',
    github_url: s.github_url || '',
  };
}

export async function POST(request: Request) {
  const guard = await requireApiRole('admin');
  if (!guard.ok) return guard.response;

  try {
    const body = await request.json();
    const parsed = exportRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid export request payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { format, manualSql, ...filterPayload } = parsed.data;
    const manualResult = manualSql?.trim()
      ? await executeManualStudentSqlQuery(manualSql, 1, 200)
      : null;
    const result =
      manualResult ??
      (await executeStudentFilterQuery({
        ...filterPayload,
        page: 1,
        pageSize: 200,
      }));

    const customColumns = manualResult?.selectedColumns ?? null;
    const rows =
      customColumns && manualResult?.allProjectedRows
        ? manualResult.allProjectedRows
        : result.allMatchingStudents.map(mapStudentToExportRow);
    const timestamp = new Date().toISOString().slice(0, 10);

    if (format === 'csv') {
      const headers = customColumns
        ? customColumns.map((c) => c.key)
        : rows.length > 0
        ? Object.keys(rows[0])
        : [
            'enrollment_number',
            'full_name',
            'email',
            'mobile',
            'college_name',
            'degree',
            'branch',
            'current_cgpa',
            'internship_status',
            'graduation_year',
          ];

      const headerLine = customColumns
        ? customColumns.map((c) => escapeCsvCell(c.label)).join(',')
        : headers.join(',');

      const csvLines = [
        headerLine,
        ...rows.map((row) =>
          headers.map((h) => escapeCsvCell((row as Record<string, unknown>)[h])).join(',')
        ),
      ];

      return new NextResponse(csvLines.join('\r\n'), {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="filtered-students-${timestamp}.csv"`,
        },
      });
    }

    // Excel (.xlsx) export using ExcelJS
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Student Internship Management System';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('Filtered Students');

    const columns = customColumns
      ? customColumns.map((c) => ({
          header: c.label,
          key: c.key,
          width: 24,
        }))
      : [
      { header: 'Enrollment No.', key: 'enrollment_number', width: 20 },
      { header: 'Full Name', key: 'full_name', width: 24 },
      { header: 'Email', key: 'email', width: 28 },
      { header: 'Mobile', key: 'mobile', width: 16 },
      { header: 'College', key: 'college_name', width: 28 },
      { header: 'University', key: 'university_name', width: 26 },
      { header: 'Degree', key: 'degree', width: 12 },
      { header: 'Branch', key: 'branch', width: 32 },
      { header: 'Semester', key: 'current_semester', width: 10 },
      { header: 'Graduation Year', key: 'graduation_year', width: 15 },
      { header: 'CGPA', key: 'current_cgpa', width: 10 },
      { header: '10th %', key: 'percentage_10th', width: 10 },
      { header: '12th %', key: 'percentage_12th', width: 10 },
      { header: 'Backlogs', key: 'number_of_backlogs', width: 10 },
      { header: 'Active Backlogs', key: 'active_backlogs', width: 14 },
      { header: 'Projects', key: 'number_of_projects', width: 10 },
      { header: 'Profile Type', key: 'is_fresher', width: 14 },
      { header: 'Prev. Internship', key: 'previous_internship', width: 16 },
      { header: 'Internship Status', key: 'internship_status', width: 24 },
      { header: 'Domain', key: 'internship_domain', width: 22 },
      { header: 'Company', key: 'company_name', width: 22 },
      { header: 'Role', key: 'role', width: 22 },
      { header: 'Stipend', key: 'stipend', width: 12 },
      { header: 'Work Mode', key: 'preferred_work_mode', width: 14 },
      { header: 'Preferred Location', key: 'preferred_location', width: 18 },
      { header: 'City', key: 'city', width: 16 },
      { header: 'State', key: 'state', width: 16 },
      { header: 'Programming Languages', key: 'programming_languages', width: 28 },
      { header: 'Technical Skills', key: 'technical_skills', width: 32 },
      { header: 'LinkedIn', key: 'linkedin_url', width: 30 },
      { header: 'GitHub', key: 'github_url', width: 30 },
        ];

    sheet.columns = columns;
    sheet.getRow(1).font = { bold: true };

    for (const r of rows) {
      sheet.addRow(r);
    }

    const buffer = await workbook.xlsx.writeBuffer();

    return new NextResponse(Buffer.from(new Uint8Array(buffer as ArrayBuffer)), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="filtered-students-${timestamp}.xlsx"`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to export records.' },
      { status: 500 }
    );
  }
}
