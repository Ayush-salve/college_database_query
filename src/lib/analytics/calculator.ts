import type { StudentWithRelations } from '@/types/student';

export interface ChartDatum {
  name: string;
  value: number;
}

export interface AnalyticsSummary {
  kpis: {
    totalStudents: number;
    lookingForInternship: number;
    alreadyPlaced: number;
    currentlyDoingInternship: number;
    completedInternship: number;
    notInterested: number;
    averageCgpa: number;
    highestCgpa: number;
    lowestCgpa: number;
    withPreviousExperience: number;
    fresherCount: number;
    atLeastTwoProjects: number;
    placementPercentage: number;
  };
  charts: {
    internshipStatusDistribution: ChartDatum[];
    branchDistribution: ChartDatum[];
    degreeDistribution: ChartDatum[];
    cgpaDistribution: ChartDatum[];
    domainDistribution: ChartDatum[];
    experienceVsFresher: ChartDatum[];
  };
  insights: {
    headline: string;
    bullets: string[];
    mostCommonBranch: string | null;
    mostCommonDomain: string | null;
    mostCommonSkill: string | null;
  };
}

export interface InsightGenerator {
  generate(students: StudentWithRelations[], kpis: AnalyticsSummary['kpis']): {
    headline: string;
    bullets: string[];
    mostCommonBranch: string | null;
    mostCommonDomain: string | null;
    mostCommonSkill: string | null;
  };
}

function getTopKey(counts: Map<string, number>): string | null {
  let topKey: string | null = null;
  let topCount = 0;
  for (const [key, count] of counts.entries()) {
    if (count > topCount) {
      topCount = count;
      topKey = key;
    }
  }
  return topKey;
}

function toChartArray(counts: Map<string, number>): ChartDatum[] {
  return Array.from(counts.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

/**
 * Deterministic rule-based summary generator.
 * Designed behind the InsightGenerator interface so an LLM provider can be plugged in later without changing callers.
 */
export class RuleBasedInsightGenerator implements InsightGenerator {
  generate(students: StudentWithRelations[], kpis: AnalyticsSummary['kpis']) {
    if (students.length === 0) {
      return {
        headline: 'No students match the currently selected filters.',
        bullets: [
          'Adjust or clear active filters in the Student Data Explorer to inspect student records and analytics.',
        ],
        mostCommonBranch: null,
        mostCommonDomain: null,
        mostCommonSkill: null,
      };
    }

    const branchCounts = new Map<string, number>();
    const domainCounts = new Map<string, number>();
    const skillCounts = new Map<string, number>();

    for (const s of students) {
      branchCounts.set(s.branch, (branchCounts.get(s.branch) || 0) + 1);

      const domain = s.active_internship_domain || s.preferred_domain;
      if (domain) {
        domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
      }

      for (const sk of s.student_skills || []) {
        skillCounts.set(sk.skill_name, (skillCounts.get(sk.skill_name) || 0) + 1);
      }
    }

    const mostCommonBranch = getTopKey(branchCounts);
    const mostCommonDomain = getTopKey(domainCounts);
    const mostCommonSkill = getTopKey(skillCounts);

    const bullets: string[] = [
      `${kpis.lookingForInternship} student${kpis.lookingForInternship === 1 ? ' is' : 's are'} currently looking for internships.`,
      `${kpis.alreadyPlaced} student${kpis.alreadyPlaced === 1 ? ' has' : 's have'} already been placed (${kpis.placementPercentage}% placement rate).`,
      `${kpis.currentlyDoingInternship} student${kpis.currentlyDoingInternship === 1 ? ' is' : 's are'} currently doing internships and ${kpis.completedInternship} completed prior internships.`,
      `Average CGPA is ${kpis.averageCgpa.toFixed(2)} (Highest: ${kpis.highestCgpa.toFixed(2)}, Lowest: ${kpis.lowestCgpa.toFixed(2)}).`,
      `${kpis.atLeastTwoProjects} student${kpis.atLeastTwoProjects === 1 ? ' has' : 's have'} completed at least 2 projects.`,
      `${kpis.withPreviousExperience} student${kpis.withPreviousExperience === 1 ? ' has' : 's have'} previous internship or work experience (${kpis.fresherCount} freshers).`,
    ];

    if (mostCommonBranch) {
      bullets.push(`Most represented branch is ${mostCommonBranch}.`);
    }
    if (mostCommonDomain) {
      bullets.push(`Most common internship domain is ${mostCommonDomain}.`);
    }
    if (mostCommonSkill) {
      bullets.push(`Most common technical skill is ${mostCommonSkill}.`);
    }

    return {
      headline: `Total ${kpis.totalStudents} student${kpis.totalStudents === 1 ? '' : 's'} match the selected criteria.`,
      bullets,
      mostCommonBranch,
      mostCommonDomain,
      mostCommonSkill,
    };
  }
}

export function computeAnalyticsAndSummary(
  students: StudentWithRelations[],
  insightGenerator: InsightGenerator = new RuleBasedInsightGenerator()
): AnalyticsSummary {
  const totalStudents = students.length;

  let lookingForInternship = 0;
  let alreadyPlaced = 0;
  let currentlyDoingInternship = 0;
  let completedInternship = 0;
  let notInterested = 0;
  let withPreviousExperience = 0;
  let fresherCount = 0;
  let atLeastTwoProjects = 0;

  let cgpaSum = 0;
  let highestCgpa = 0;
  let lowestCgpa = totalStudents > 0 ? Number.POSITIVE_INFINITY : 0;

  const statusCounts = new Map<string, number>();
  const branchCounts = new Map<string, number>();
  const degreeCounts = new Map<string, number>();
  const domainCounts = new Map<string, number>();

  const cgpaBuckets = new Map<string, number>([
    ['< 6.0', 0],
    ['6.0 - 6.99', 0],
    ['7.0 - 7.99', 0],
    ['8.0 - 8.99', 0],
    ['9.0 - 10.0', 0],
  ]);

  for (const s of students) {
    statusCounts.set(s.internship_status, (statusCounts.get(s.internship_status) || 0) + 1);
    branchCounts.set(s.branch, (branchCounts.get(s.branch) || 0) + 1);
    degreeCounts.set(s.degree, (degreeCounts.get(s.degree) || 0) + 1);

    const domain = s.active_internship_domain || s.preferred_domain;
    if (domain) {
      domainCounts.set(domain, (domainCounts.get(domain) || 0) + 1);
    } else {
      for (const sk of s.student_skills || []) {
        if (sk.skill_category === 'technical_domain') {
          domainCounts.set(sk.skill_name, (domainCounts.get(sk.skill_name) || 0) + 1);
        }
      }
    }

    switch (s.internship_status) {
      case 'Looking for Internship':
        lookingForInternship += 1;
        break;
      case 'Already Placed':
        alreadyPlaced += 1;
        break;
      case 'Currently Doing Internship':
        currentlyDoingInternship += 1;
        break;
      case 'Completed Internship':
        completedInternship += 1;
        break;
      case 'Not Interested Currently':
        notInterested += 1;
        break;
    }

    if (s.previous_internship || s.previous_work_experience || !s.is_fresher) {
      withPreviousExperience += 1;
    }
    if (s.is_fresher) {
      fresherCount += 1;
    }
    if (s.number_of_projects >= 2) {
      atLeastTwoProjects += 1;
    }

    // Normalize 4-point CGPA to 10-point for comparable stats if mixed
    const cgpa = s.cgpa_scale === 4 ? (s.current_cgpa / 4) * 10 : s.current_cgpa;
    cgpaSum += cgpa;
    if (cgpa > highestCgpa) highestCgpa = cgpa;
    if (cgpa < lowestCgpa) lowestCgpa = cgpa;

    if (cgpa < 6) {
      cgpaBuckets.set('< 6.0', (cgpaBuckets.get('< 6.0') || 0) + 1);
    } else if (cgpa < 7) {
      cgpaBuckets.set('6.0 - 6.99', (cgpaBuckets.get('6.0 - 6.99') || 0) + 1);
    } else if (cgpa < 8) {
      cgpaBuckets.set('7.0 - 7.99', (cgpaBuckets.get('7.0 - 7.99') || 0) + 1);
    } else if (cgpa < 9) {
      cgpaBuckets.set('8.0 - 8.99', (cgpaBuckets.get('8.0 - 8.99') || 0) + 1);
    } else {
      cgpaBuckets.set('9.0 - 10.0', (cgpaBuckets.get('9.0 - 10.0') || 0) + 1);
    }
  }

  const averageCgpa = totalStudents > 0 ? Number((cgpaSum / totalStudents).toFixed(2)) : 0;
  const placementPercentage =
    totalStudents > 0 ? Number(((alreadyPlaced / totalStudents) * 100).toFixed(1)) : 0;

  const kpis = {
    totalStudents,
    lookingForInternship,
    alreadyPlaced,
    currentlyDoingInternship,
    completedInternship,
    notInterested,
    averageCgpa,
    highestCgpa: totalStudents > 0 ? Number(highestCgpa.toFixed(2)) : 0,
    lowestCgpa: totalStudents > 0 && Number.isFinite(lowestCgpa) ? Number(lowestCgpa.toFixed(2)) : 0,
    withPreviousExperience,
    fresherCount,
    atLeastTwoProjects,
    placementPercentage,
  };

  const insights = insightGenerator.generate(students, kpis);

  return {
    kpis,
    charts: {
      internshipStatusDistribution: toChartArray(statusCounts),
      branchDistribution: toChartArray(branchCounts),
      degreeDistribution: toChartArray(degreeCounts),
      cgpaDistribution: Array.from(cgpaBuckets.entries()).map(([name, value]) => ({
        name,
        value,
      })),
      domainDistribution: toChartArray(domainCounts),
      experienceVsFresher: [
        { name: 'Fresher', value: fresherCount },
        { name: 'Experienced', value: Math.max(0, totalStudents - fresherCount) },
      ].filter((d) => d.value > 0),
    },
    insights,
  };
}
