import { useMemo } from "react";
import { ArrowRight, Award, BarChart3, CheckCircle2, Code2, Target } from "lucide-react";
import { calculateReadinessMetrics } from "../lib/careerMetrics";
import type { CareerGraphState, ModuleId } from "../types/career";
import { IsoModuleEmblem } from "./ArchAccents";

interface ModuleAnalyticsProps {
  state: CareerGraphState;
  onNavigate: (id: ModuleId) => void;
}

export function ModuleAnalytics({ state, onNavigate }: ModuleAnalyticsProps) {
  const {
    profile,
    learningProgress,
    arenaProgress,
    projects,
    skills,
    assessmentResults,
    gameProgress,
    interviews,
    contextEvents,
  } = state;

  const metrics = useMemo(() => calculateReadinessMetrics(state), [state]);
  const {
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
  } = metrics;

  const maxDayMinutes = useMemo(
    () =>
      Math.max(
        profile.dailyGoalMinutes,
        ...learningProgress.weeklyActivityHours.map((d) => d.minutes),
        30
      ),
    [profile.dailyGoalMinutes, learningProgress.weeklyActivityHours]
  );

  const weakestArea: { label: string; module: ModuleId; note: string } = useMemo(
    () =>
      learningPct <= codingPct && learningPct <= projectPct
        ? {
            label: "Continue Learning Path",
            module: "learning",
            note: `${completedTopics} of ${totalTopics} structured topics completed.`,
          }
        : codingPct <= projectPct
        ? {
            label: "Practice Coding Arena",
            module: "arena",
            note: `${solvedProblems} of ${totalProblems} problems solved so far.`,
          }
        : {
            label: "Ship a Project Milestone",
            module: "projects",
            note: `${shippedProjects} of ${projects.length} projects completed.`,
          },
    [
      learningPct,
      codingPct,
      projectPct,
      completedTopics,
      totalTopics,
      solvedProblems,
      totalProblems,
      shippedProjects,
      projects.length,
    ]
  );

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <IsoModuleEmblem module="analytics" className="w-10 h-10 shrink-0 hidden sm:block" />
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Computed from Recorded Activity · Goal: {profile.targetRole}
            </p>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Career Analytics
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Every metric below reflects your actual completed lessons, coding submissions, graded assessments, and shipped project milestones.
            </p>
          </div>
        </div>

        <div className="cos-surface px-5 py-4 flex items-center gap-5 shrink-0">
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Overall Readiness
            </p>
            <p className="text-3xl font-bold tabular-nums text-[var(--text-primary)]">
              {readinessScore}%
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(weakestArea.module)}
            className="cos-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            {weakestArea.label}
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cos-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Learning Topics</span>
            <span className="font-mono font-bold text-[var(--text-sage)]">{learningPct}%</span>
          </div>
          <p className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {completedTopics} / {totalTopics}
          </p>
          <div
            className="h-1.5 bg-[var(--bg-stone)] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={learningPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Learning topics completion"
          >
            <div className="h-full bg-[var(--accent-sage)]" style={{ width: `${learningPct}%` }} />
          </div>
        </div>

        <div className="cos-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Coding Arena</span>
            <span className="font-mono font-bold text-[var(--text-terracotta)]">{codingPct}%</span>
          </div>
          <p className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {solvedProblems} / {totalProblems}
          </p>
          <div
            className="h-1.5 bg-[var(--bg-stone)] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={codingPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Coding arena completion"
          >
            <div className="h-full bg-[var(--accent-terracotta)]" style={{ width: `${codingPct}%` }} />
          </div>
        </div>

        <div className="cos-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Verified Skills</span>
            <span className="font-mono font-bold text-[var(--text-slate)]">{skillPct}%</span>
          </div>
          <p className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {verifiedSkillsCount} / {skills.length}
          </p>
          <div
            className="h-1.5 bg-[var(--bg-stone)] rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={skillPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Verified skills percentage"
          >
            <div className="h-full bg-[var(--accent-slate)]" style={{ width: `${skillPct}%` }} />
          </div>
        </div>

        <div className="cos-card p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Mock &amp; Assessments</span>
            <span className="font-mono font-bold text-[var(--text-primary)]">
              {assessmentResults.length} graded
            </span>
          </div>
          <p className="text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {assessmentResults.length > 0 ? `${avgAssessmentPct}% avg` : "Not taken"}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)]">
            {interviews.length} interview sessions logged
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 cos-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[var(--text-sage)]" aria-hidden="true" />
                Weekly Study Activity
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {weeklyTotalMinutes} minutes logged this week · Daily goal: {profile.dailyGoalMinutes} min
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-[var(--text-terracotta)]">
              {learningProgress.streakDays}-day streak
            </span>
          </div>

          <div
            role="img"
            aria-label={`Weekly study activity chart: ${weeklyTotalMinutes} total minutes logged across 7 days`}
            className="grid grid-cols-7 gap-3 items-end h-44 pt-4 border-b border-[var(--border-hairline)] pb-2"
          >
            {learningProgress.weeklyActivityHours.map((entry) => {
              const heightPct = Math.max(8, Math.round((entry.minutes / maxDayMinutes) * 100));
              const metGoal = entry.minutes >= profile.dailyGoalMinutes;
              return (
                <div key={entry.day} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[10px] font-mono tabular-nums text-[var(--text-secondary)]">
                    {entry.minutes}m
                  </span>
                  <div className="w-full max-w-[28px] flex-1 flex items-end bg-[var(--bg-stone)] rounded-t">
                    <div
                      className={`w-full rounded-t ${
                        metGoal ? "bg-[var(--accent-sage)]" : "bg-[var(--accent-slate)]"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[var(--text-primary)]">
                    {entry.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 cos-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Code2 className="w-4 h-4 text-[var(--text-terracotta)]" aria-hidden="true" />
              Recent Coding Submissions
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("arena")}
              className="text-xs font-semibold text-[var(--text-terracotta)] hover:underline cursor-pointer"
            >
              Open Arena →
            </button>
          </div>

          {arenaProgress.submissions.length === 0 ? (
            <div className="cos-surface p-5 text-xs text-[var(--text-secondary)]">
              No coding submissions recorded yet. Solve a JavaScript or SQL problem in Coding Arena to track accuracy here.
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {arenaProgress.submissions.slice(0, 6).map((sub) => (
                <div
                  key={sub.id}
                  className="cos-surface px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--text-primary)] truncate">
                      {sub.problemTitle}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {sub.language.toUpperCase()} · {sub.passedCount}/{sub.totalCount} tests
                    </p>
                  </div>
                  <span
                    className={`font-semibold shrink-0 ${
                      sub.passed ? "text-[var(--text-sage)]" : "text-[var(--text-terracotta)]"
                    }`}
                  >
                    {sub.passed ? "Passed" : "Needs Work"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 cos-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Target className="w-4 h-4 text-[var(--text-slate)]" aria-hidden="true" />
              Skill Assessments &amp; Badges
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("assessment")}
              className="text-xs font-semibold text-[var(--text-terracotta)] hover:underline cursor-pointer"
            >
              New Check →
            </button>
          </div>

          {assessmentResults.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)] cos-surface p-4">
              Take any of the 6 domain quizzes in Skill Assessment to chart your baseline scores.
            </p>
          ) : (
            <div className="space-y-2.5">
              {assessmentResults.slice(0, 4).map((res) => (
                <div key={res.id} className="cos-surface p-3 text-xs flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{res.domainName}</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {res.correctCount}/{res.totalQuestions} correct
                    </p>
                  </div>
                  <span className="font-mono font-bold text-[var(--text-sage)]">
                    {res.scorePct}%
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
            <p className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-[var(--text-terracotta)]" aria-hidden="true" />
              Tech Games Progress (Level {gameProgress.level} · {gameProgress.points} XP)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {gameProgress.earnedBadges.length === 0 ? (
                <span className="text-xs text-[var(--text-secondary)]">
                  Complete challenges in Tech Games to earn badges.
                </span>
              ) : (
                gameProgress.earnedBadges.map((b) => (
                  <span
                    key={b}
                    className="px-2 py-0.5 text-[11px] rounded bg-[var(--bg-stone)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                  >
                    {b}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 cos-card p-6 space-y-4">
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Recorded Workspace Activity
          </h2>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {contextEvents.slice(0, 12).map((ev) => (
              <div
                key={ev.id}
                className="cos-surface px-3.5 py-2.5 flex items-start justify-between gap-3 text-xs"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-[var(--text-sage)] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[var(--text-primary)] font-medium">{ev.summary}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] capitalize">
                      {ev.sourceModule} · {ev.eventType}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] text-[var(--text-secondary)] whitespace-nowrap shrink-0">
                  {new Date(ev.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
