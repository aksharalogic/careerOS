import { useCallback, useMemo } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  CheckSquare,
  Code2,
  Compass,
  FileText,
  FolderGit2,
  MessageSquare,
  Square,
} from "lucide-react";
import { TECH_CAREERS_CATALOG } from "../data/careersCatalog";
import { ALL_LEARNING_TOPICS } from "../data/learningCurriculum";
import { api } from "../lib/api";
import { calculateReadinessMetrics } from "../lib/careerMetrics";
import type { CareerGraphState, ModuleId } from "../types/career";
import { SubtleArchCornerAccent } from "./ArchAccents";

interface DashboardViewProps {
  state: CareerGraphState;
  onNavigate: (id: ModuleId) => void;
  onStateChange: (next: CareerGraphState) => void;
  onError: (msg: string) => void;
}

export function DashboardView({
  state,
  onNavigate,
  onStateChange,
  onError,
}: DashboardViewProps) {
  const metrics = useMemo(() => calculateReadinessMetrics(state), [state]);
  const {
    totalTopics,
    completedTopics,
    learningPct,
    solvedProblems,
    verifiedSkillsCount: verifiedSkills,
    shippedProjects: completedProjects,
    readinessScore: readinessPct,
    weeklyTotalMinutes,
  } = metrics;

  const completedMilestones = useMemo(
    () => state.roadmap.filter((m) => m.completed).length,
    [state.roadmap]
  );

  const upcomingMilestones = useMemo(
    () => state.roadmap.filter((m) => !m.completed).slice(0, 3),
    [state.roadmap]
  );

  const { currentTopic, lastCompletedTopic, nextRecommendedTopic } = useMemo(() => {
    const current =
      ALL_LEARNING_TOPICS.find((t) => t.id === state.learningProgress.currentTopicId) ||
      ALL_LEARNING_TOPICS[0];
    const last = state.learningProgress.lastCompletedTopicId
      ? ALL_LEARNING_TOPICS.find((t) => t.id === state.learningProgress.lastCompletedTopicId) ||
        null
      : null;
    const idx = ALL_LEARNING_TOPICS.findIndex((t) => t.id === current.id);
    const next =
      ALL_LEARNING_TOPICS.slice(idx + 1).find(
        (t) => !state.learningProgress.completedTopicIds.includes(t.id)
      ) || current;
    return { currentTopic: current, lastCompletedTopic: last, nextRecommendedTopic: next };
  }, [
    state.learningProgress.currentTopicId,
    state.learningProgress.lastCompletedTopicId,
    state.learningProgress.completedTopicIds,
  ]);

  const handleToggleTask = useCallback(
    async (taskId: string) => {
      try {
        const next = await api.post<CareerGraphState>("/api/tasks/toggle", { taskId });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not update task");
      }
    },
    [onStateChange, onError]
  );

  const alternativeCareers = useMemo(
    () =>
      TECH_CAREERS_CATALOG.filter(
        (c) => c.title.toLowerCase() !== state.profile.targetRole.toLowerCase()
      ).slice(0, 4),
    [state.profile.targetRole]
  );

  const recommendedActions = useMemo(
    () => [
      {
        title: `Study: ${currentTopic.title}`,
        detail: `Stage ${currentTopic.stageNumber} · ${currentTopic.estimatedMinutes} min`,
        route: "learning" as ModuleId,
      },
      {
        title: "Practice 1 algorithm or SQL problem",
        detail: `${solvedProblems} problems solved so far`,
        route: "arena" as ModuleId,
      },
      {
        title:
          state.skills.find((s) => s.status === "missing")?.name ||
          "Check skill gaps with an Assessment",
        detail: "Updates your personalized study roadmap",
        route: "assessment" as ModuleId,
      },
    ],
    [currentTopic, solvedProblems, state.skills]
  );

  const maxDayMinutes = useMemo(
    () =>
      Math.max(
        state.profile.dailyGoalMinutes,
        ...state.learningProgress.weeklyActivityHours.map((d) => d.minutes),
        30
      ),
    [state.profile.dailyGoalMinutes, state.learningProgress.weeklyActivityHours]
  );

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  }, []);

  const statCards = useMemo(
    () => [
      {
        label: "Learning Progress",
        value: `${learningPct}%`,
        sub: `${completedTopics}/${totalTopics} lessons`,
        accent: "var(--text-sage)",
      },
      {
        label: "Coding Practice",
        value: `${solvedProblems}`,
        sub: `${state.arenaProgress.submissions.length} runs logged`,
        accent: "var(--text-primary)",
      },
      {
        label: "Skills Verified",
        value: `${verifiedSkills}/${state.skills.length}`,
        sub: `${completedMilestones} roadmap steps`,
        accent: "var(--text-slate)",
      },
      {
        label: "Projects Done",
        value: `${completedProjects}`,
        sub: `${state.projects.length} in Project Lab`,
        accent: "var(--text-terracotta)",
      },
      {
        label: "Learning Streak",
        value: `${state.learningProgress.streakDays}d`,
        sub: `${state.profile.dailyGoalMinutes}m daily goal`,
        accent: "var(--text-terracotta)",
      },
      {
        label: "Career Readiness",
        value: `${readinessPct}%`,
        sub: state.profile.targetRole,
        accent: "var(--text-sage)",
      },
    ],
    [
      learningPct,
      completedTopics,
      totalTopics,
      solvedProblems,
      state.arenaProgress.submissions.length,
      verifiedSkills,
      state.skills.length,
      completedMilestones,
      completedProjects,
      state.projects.length,
      state.learningProgress.streakDays,
      state.profile.dailyGoalMinutes,
      readinessPct,
      state.profile.targetRole,
    ]
  );

  return (
    <div className="space-y-6">
      {/* A. Welcome Section */}
      <section className="cos-card p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span>CareerOS · Learn. Build. Explore. Grow.</span>
            <span aria-hidden="true">·</span>
            <span>Level: {state.profile.learningLevel}</span>
            <span aria-hidden="true">·</span>
            <span>Goal: {state.profile.targetRole}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {greeting}, {state.profile.name}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Stay consistent step by step—your lessons, coding practice, projects, and placement
            tools stay synchronized around your {state.profile.targetRole} goal.
          </p>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <SubtleArchCornerAccent />
          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate("learning")}
              className="cos-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              Continue Learning
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("agent")}
              className="cos-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
            >
              Ask AI Coach
            </button>
          </div>
        </div>
      </section>

      {/* B. Progress Overview */}
      <section aria-label="Progress Overview" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((stat) => (
          <div key={stat.label} className="cos-card p-4 space-y-1.5">
            <p className="text-xs font-medium text-[var(--text-secondary)] truncate">
              {stat.label}
            </p>
            <p
              className="text-2xl font-bold font-mono tabular-nums"
              style={{ color: stat.accent }}
            >
              {stat.value}
            </p>
            <p className="text-xs text-[var(--text-secondary)] truncate">{stat.sub}</p>
          </div>
        ))}
      </section>

      {/* C. Continue Learning + D. Today's Tasks */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 cos-card p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--text-primary)]">Continue Learning</h2>
              <span className="text-xs font-mono tabular-nums text-[var(--text-sage)] font-semibold">
                Stage {currentTopic.stageNumber}
              </span>
            </div>

            <div className="cos-surface p-4 space-y-1.5">
              <p className="text-xs font-medium text-[var(--text-secondary)]">Current Topic</p>
              <p className="text-base font-bold text-[var(--text-primary)]">
                {currentTopic.title}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {currentTopic.stageTitle} · {currentTopic.estimatedMinutes} min
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-md border border-[var(--border-hairline)]">
                <span className="text-[var(--text-secondary)] block">Last Completed</span>
                <span className="font-semibold text-[var(--text-primary)] mt-0.5 block truncate">
                  {lastCompletedTopic ? lastCompletedTopic.title : "Ready to start Stage 1"}
                </span>
              </div>
              <div className="p-3 rounded-md border border-[var(--border-hairline)]">
                <span className="text-[var(--text-secondary)] block">Up Next</span>
                <span className="font-semibold text-[var(--text-primary)] mt-0.5 block truncate">
                  {nextRecommendedTopic.title}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("learning")}
            className="cos-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold cursor-pointer"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Resume Lesson
          </button>
        </div>

        <div className="lg:col-span-7 cos-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">Today&apos;s Tasks</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Tick off daily study, coding, and project milestones
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-[var(--text-secondary)]">
              {state.dailyTasks.filter((t) => t.completed).length}/{state.dailyTasks.length} done
            </span>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {state.dailyTasks.map((task) => (
              <div key={task.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task.id)}
                    aria-pressed={task.completed}
                    aria-label={`Mark ${task.title} ${task.completed ? "incomplete" : "complete"}`}
                    className="mt-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                  >
                    {task.completed ? (
                      <CheckSquare className="w-4 h-4 text-[var(--text-sage)]" aria-hidden="true" />
                    ) : (
                      <Square className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate ${
                        task.completed
                          ? "line-through text-[var(--text-secondary)]"
                          : "text-[var(--text-primary)]"
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {task.category} · {task.estimatedMinutes} min
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(task.targetModule)}
                  className="text-xs font-semibold text-[var(--text-terracotta)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Weekly Learning Progress + Upcoming Milestones */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 cos-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[var(--text-sage)]" aria-hidden="true" />
                Weekly Learning Progress
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                {weeklyTotalMinutes}m logged this week · {state.profile.dailyGoalMinutes}m daily target
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("analytics")}
              className="text-xs font-semibold text-[var(--text-terracotta)] hover:underline cursor-pointer"
            >
              Analytics
            </button>
          </div>

          <div
            role="img"
            aria-label={`Weekly learning minutes chart totaling ${weeklyTotalMinutes} minutes across 7 days`}
            className="grid grid-cols-7 gap-2.5 items-end h-28 pt-2 border-b border-[var(--border-hairline)] pb-2"
          >
            {state.learningProgress.weeklyActivityHours.map((entry) => {
              const heightPct = Math.max(10, Math.round((entry.minutes / maxDayMinutes) * 100));
              const metGoal = entry.minutes >= state.profile.dailyGoalMinutes;
              return (
                <div key={entry.day} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="text-[10px] font-mono tabular-nums text-[var(--text-secondary)]">
                    {entry.minutes}m
                  </span>
                  <div className="w-full max-w-[24px] flex-1 flex items-end bg-[var(--bg-stone)] rounded-t">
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
              <CalendarClock className="w-4 h-4 text-[var(--text-terracotta)]" aria-hidden="true" />
              Upcoming Milestones
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("learning")}
              className="text-xs font-semibold text-[var(--text-terracotta)] hover:underline cursor-pointer"
            >
              Full Roadmap
            </button>
          </div>
          {upcomingMilestones.length === 0 ? (
            <p className="cos-surface p-4 text-xs text-[var(--text-secondary)]">
              All scheduled weekly roadmap milestones are complete. Generate a new 4-week sprint in My Learning Path.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {upcomingMilestones.map((m) => (
                <div key={m.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-semibold text-[var(--text-primary)] truncate">
                      Week {m.week}: {m.title}
                    </p>
                    <p className="text-[var(--text-secondary)] truncate">{m.deliverable}</p>
                  </div>
                  <span className="font-mono text-[var(--text-slate)] shrink-0">
                    {m.estimatedHours}h
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* F. Recommended Actions + G. Quick Access */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 cos-card p-6 space-y-4">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Recommended Next Steps</h2>
          <div className="divide-y divide-[var(--border-hairline)]">
            {recommendedActions.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => onNavigate(item.route)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:text-[var(--text-terracotta)] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{item.detail}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 cos-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)]">Quick Access</h2>
            <span className="text-xs text-[var(--text-secondary)]">Jump directly into a workspace</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { id: "arena" as ModuleId, label: "Coding Arena", desc: "Practice JS, SQL, C, Py", icon: Code2 },
              { id: "agent" as ModuleId, label: "AI Career Coach", desc: "Step-by-step guidance", icon: MessageSquare },
              { id: "learning" as ModuleId, label: "Learning Roadmap", desc: "8-stage CSE path", icon: BookOpen },
              { id: "projects" as ModuleId, label: "Project Lab", desc: "Build real projects", icon: FolderGit2 },
              { id: "explorer" as ModuleId, label: "Career Explorer", desc: "Compare 13 CS paths", icon: Compass },
              { id: "resume" as ModuleId, label: "Resume Studio", desc: "Templates & ATS check", icon: FileText },
            ].map((q) => {
              const Icon = q.icon;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onNavigate(q.id)}
                  className="cos-surface p-3.5 text-left hover:border-[var(--accent-terracotta)] transition-colors cursor-pointer space-y-1.5"
                >
                  <Icon className="w-4 h-4 text-[var(--text-terracotta)]" aria-hidden="true" />
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{q.label}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{q.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* H. Career Discovery */}
      <section className="cos-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Explore Alternative CSE Career Paths
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Not every computer science student chooses full-stack—compare domains and switch goals anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("explorer")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-terracotta)] hover:underline whitespace-nowrap cursor-pointer"
          >
            Compare All 13 Careers
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {alternativeCareers.map((career) => (
            <button
              key={career.id}
              type="button"
              onClick={() => onNavigate("explorer")}
              className="cos-surface p-4 text-left hover:border-[var(--accent-terracotta)] transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[var(--text-slate)]">{career.domain}</p>
                <p className="text-sm font-bold text-[var(--text-primary)]">{career.title}</p>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                  {career.roleDescription}
                </p>
              </div>
              <p className="text-xs font-medium text-[var(--text-primary)] truncate">
                {career.languages.slice(0, 3).join(" · ")}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
