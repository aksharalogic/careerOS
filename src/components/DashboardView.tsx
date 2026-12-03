import {
  ArrowRight,
  BookOpen,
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
  const totalTopics = ALL_LEARNING_TOPICS.length;
  const completedTopics = state.learningProgress.completedTopicIds.length;
  const learningPct = Math.round((completedTopics / totalTopics) * 100);

  const solvedProblems = state.arenaProgress.solvedProblemIds.length;
  const verifiedSkills = state.skills.filter((s) => s.status === "verified").length;
  const completedProjects = state.projects.filter(
    (p) => p.status === "completed" || p.status === "reviewed"
  ).length;
  const completedMilestones = state.roadmap.filter((m) => m.completed).length;

  const readinessPct = Math.min(
    99,
    Math.round(
      learningPct * 0.3 +
        Math.min(100, solvedProblems * 12) * 0.2 +
        (verifiedSkills / (state.skills.length || 1)) * 25 +
        Math.min(100, completedProjects * 35) * 0.25
    )
  );

  const currentTopic =
    ALL_LEARNING_TOPICS.find((t) => t.id === state.learningProgress.currentTopicId) ||
    ALL_LEARNING_TOPICS[0];
  const lastCompletedTopic = state.learningProgress.lastCompletedTopicId
    ? ALL_LEARNING_TOPICS.find((t) => t.id === state.learningProgress.lastCompletedTopicId)
    : null;
  const currentIdx = ALL_LEARNING_TOPICS.findIndex((t) => t.id === currentTopic.id);
  const nextRecommendedTopic =
    ALL_LEARNING_TOPICS.slice(currentIdx + 1).find(
      (t) => !state.learningProgress.completedTopicIds.includes(t.id)
    ) || currentTopic;

  const handleToggleTask = async (taskId: string) => {
    try {
      const next = await api.post<CareerGraphState>("/api/tasks/toggle", { taskId });
      onStateChange(next);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not update task");
    }
  };

  // Alternative career paths matching student's interests (excluding exact current goal)
  const alternativeCareers = TECH_CAREERS_CATALOG.filter(
    (c) => c.title.toLowerCase() !== state.profile.targetRole.toLowerCase()
  ).slice(0, 4);

  const recommendedActions = [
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
  ];

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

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
              onClick={() => onNavigate("learning")}
              className="cos-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              Continue Learning
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate("agent")}
              className="cos-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer"
            >
              Ask AI Coach
            </button>
          </div>
        </div>
      </section>

      {/* B. Progress Overview */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          {
            label: "Learning Progress",
            value: `${learningPct}%`,
            sub: `${completedTopics}/${totalTopics} lessons`,
            accent: "var(--accent-sage)",
          },
          {
            label: "Coding Practice",
            value: `${solvedProblems}`,
            sub: `${state.arenaProgress.submissions.length} runs logged`,
            accent: "var(--accent-navy)",
          },
          {
            label: "Skills Verified",
            value: `${verifiedSkills}/${state.skills.length}`,
            sub: `${completedMilestones} roadmap steps`,
            accent: "var(--accent-slate)",
          },
          {
            label: "Projects Done",
            value: `${completedProjects}`,
            sub: `${state.projects.length} in Project Lab`,
            accent: "var(--accent-terracotta)",
          },
          {
            label: "Learning Streak",
            value: `${state.learningProgress.streakDays}d`,
            sub: `${state.profile.dailyGoalMinutes}m daily goal`,
            accent: "var(--accent-terracotta)",
          },
          {
            label: "Career Readiness",
            value: `${readinessPct}%`,
            sub: state.profile.targetRole,
            accent: "var(--accent-sage)",
          },
        ].map((stat) => (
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
              <span className="text-xs font-mono tabular-nums text-[var(--accent-sage)] font-semibold">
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
            onClick={() => onNavigate("learning")}
            className="cos-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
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
              <div
                key={task.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => handleToggleTask(task.id)}
                    aria-label={`Mark ${task.title} ${task.completed ? "incomplete" : "complete"}`}
                    className="mt-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                  >
                    {task.completed ? (
                      <CheckSquare className="w-4 h-4 text-[var(--accent-sage)]" />
                    ) : (
                      <Square className="w-4 h-4" />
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
                  onClick={() => onNavigate(task.targetModule)}
                  className="text-xs font-semibold text-[var(--accent-terracotta)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* E. Recommended Actions + F. Quick Access */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 cos-card p-6 space-y-4">
          <h2 className="text-base font-bold text-[var(--text-primary)]">Recommended Next Steps</h2>
          <div className="divide-y divide-[var(--border-hairline)]">
            {recommendedActions.map((item) => (
              <button
                key={item.title}
                onClick={() => onNavigate(item.route)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:text-[var(--accent-terracotta)] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {item.title}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{item.detail}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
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
                  onClick={() => onNavigate(q.id)}
                  className="cos-surface p-3.5 text-left hover:border-[var(--accent-terracotta)] transition-colors cursor-pointer space-y-1.5"
                >
                  <Icon className="w-4 h-4 text-[var(--accent-terracotta)]" />
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{q.label}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{q.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* G. Career Discovery */}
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
            onClick={() => onNavigate("explorer")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-terracotta)] hover:underline whitespace-nowrap cursor-pointer"
          >
            Compare All 13 Careers
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {alternativeCareers.map((career) => (
            <button
              key={career.id}
              onClick={() => onNavigate("explorer")}
              className="cos-surface p-4 text-left hover:border-[var(--accent-terracotta)] transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[var(--accent-slate)]">{career.domain}</p>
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
