import { CODING_PROBLEMS } from "../data/codingProblems.ts";
import { ALL_LEARNING_TOPICS } from "../data/learningCurriculum.ts";
import type { CareerGraphState } from "../types/career.ts";

export interface ReadinessMetrics {
  totalTopics: number;
  completedTopics: number;
  learningPct: number;
  totalProblems: number;
  solvedProblems: number;
  codingPct: number;
  shippedProjects: number;
  projectPct: number;
  verifiedSkillsCount: number;
  skillPct: number;
  avgAssessmentPct: number;
  readinessScore: number;
  weeklyTotalMinutes: number;
}

/**
 * Validates user-supplied external links and only permits http: or https: URLs.
 */
export function safeExternalUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Computes consistent CareerOS readiness metrics across Dashboard and Career Analytics
 * strictly from recorded student progress.
 */
export function calculateReadinessMetrics(state: CareerGraphState): ReadinessMetrics {
  const totalTopics = ALL_LEARNING_TOPICS.length;
  const completedTopics = state.learningProgress.completedTopicIds.length;
  const learningPct = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const totalProblems = CODING_PROBLEMS.length;
  const solvedProblems = state.arenaProgress.solvedProblemIds.length;
  const codingPct = totalProblems > 0 ? Math.round((solvedProblems / totalProblems) * 100) : 0;

  const shippedProjects = state.projects.filter(
    (p) => p.status === "completed" || p.status === "reviewed"
  ).length;
  const projectTarget = Math.max(state.projects.length, 2);
  const projectPct =
    state.projects.length > 0
      ? Math.min(100, Math.round((shippedProjects / projectTarget) * 100))
      : 0;

  const verifiedSkillsCount = state.skills.filter((s) => s.status === "verified").length;
  const skillPct =
    state.skills.length > 0
      ? Math.round((verifiedSkillsCount / state.skills.length) * 100)
      : 0;

  const avgAssessmentPct =
    state.assessmentResults.length > 0
      ? Math.round(
          state.assessmentResults.reduce((acc, r) => acc + r.scorePct, 0) /
            state.assessmentResults.length
        )
      : 0;

  const readinessScore = Math.round(
    learningPct * 0.3 +
      codingPct * 0.25 +
      projectPct * 0.2 +
      skillPct * 0.15 +
      avgAssessmentPct * 0.1
  );

  const weeklyTotalMinutes = state.learningProgress.weeklyActivityHours.reduce(
    (sum, entry) => sum + entry.minutes,
    0
  );

  return {
    totalTopics,
    completedTopics,
    learningPct,
    totalProblems,
    solvedProblems,
    codingPct,
    shippedProjects,
    projectPct,
    verifiedSkillsCount,
    skillPct,
    avgAssessmentPct,
    readinessScore,
    weeklyTotalMinutes,
  };
}
