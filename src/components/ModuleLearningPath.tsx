import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Lock,
  Sparkles,
} from "lucide-react";
import { ALL_LEARNING_TOPICS, FULL_STACK_STAGES } from "../data/learningCurriculum";
import { api } from "../lib/api";
import type { CareerGraphState, ModuleId, RoadmapMilestone } from "../types/career";

interface ModuleLearningPathProps {
  state: CareerGraphState;
  initialTopicId?: string | null;
  onStateChange: (next: CareerGraphState) => void;
  onNavigate: (id: ModuleId) => void;
  onError: (msg: string) => void;
}

export function ModuleLearningPath({
  state,
  initialTopicId,
  onStateChange,
  onNavigate,
  onError,
}: ModuleLearningPathProps) {
  const [viewMode, setViewMode] = useState<"curriculum" | "sprint">("curriculum");
  const [activeTopicId, setActiveTopicId] = useState<string>(
    initialTopicId || state.learningProgress.currentTopicId || ALL_LEARNING_TOPICS[0].id
  );
  const [expandedStage, setExpandedStage] = useState<number>(() => {
    const found = ALL_LEARNING_TOPICS.find(
      (t) => t.id === (initialTopicId || state.learningProgress.currentTopicId)
    );
    return found?.stageNumber || 1;
  });
  const [showExerciseAnswer, setShowExerciseAnswer] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [weeklyHours, setWeeklyHours] = useState(6);
  const [generatingPlan, setGeneratingPlan] = useState(false);

  useEffect(() => {
    if (initialTopicId) {
      setActiveTopicId(initialTopicId);
      const found = ALL_LEARNING_TOPICS.find((t) => t.id === initialTopicId);
      if (found) setExpandedStage(found.stageNumber);
    }
  }, [initialTopicId]);

  const completedSet = new Set(state.learningProgress.completedTopicIds);
  const totalTopics = ALL_LEARNING_TOPICS.length;
  const completedCount = completedSet.size;
  const pct = Math.round((completedCount / totalTopics) * 100);

  // Determine highest unlocked stage in progressive mode
  const highestUnlockedStage = state.profile.progressiveUnlock
    ? Math.min(
        8,
        FULL_STACK_STAGES.reduce((acc, st) => {
          const allDone = st.topics.every((t) => completedSet.has(t.id));
          return allDone ? Math.max(acc, st.stageNumber + 1) : acc;
        }, 1)
      )
    : 8;

  const activeTopic =
    ALL_LEARNING_TOPICS.find((t) => t.id === activeTopicId) || ALL_LEARNING_TOPICS[0];
  const isCompleted = completedSet.has(activeTopic.id);

  const handleToggleTopic = async (topicId: string) => {
    try {
      const next = await api.post<CareerGraphState>("/api/learning/toggle-topic", { topicId });
      onStateChange(next);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not update lesson status");
    }
  };

  const handleQuizSubmit = async () => {
    if (selectedQuizOption === null) return;
    const isCorrect = selectedQuizOption === activeTopic.quiz.correctIndex;
    const score = isCorrect ? 100 : 50;
    setQuizFeedback(
      isCorrect
        ? `Correct! ${activeTopic.quiz.explanation}`
        : `Not quite. ${activeTopic.quiz.explanation}`
    );
    try {
      const next = await api.post<CareerGraphState>("/api/learning/quiz", {
        topicId: activeTopic.id,
        scorePct: score,
      });
      onStateChange(next);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to save quiz score");
    }
  };

  const handleToggleMilestone = async (milestoneId: string) => {
    try {
      const next = await api.post<CareerGraphState>("/api/roadmap/toggle", { milestoneId });
      onStateChange(next);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not update milestone");
    }
  };

  const handleGeneratePlan = async () => {
    setGeneratingPlan(true);
    try {
      const res = await api.post<{ roadmap: RoadmapMilestone[]; state: CareerGraphState }>(
        "/api/ai/roadmap",
        { weeklyHours, horizonWeeks: 4 }
      );
      onStateChange(res.state);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not generate personalized weekly plan");
    } finally {
      setGeneratingPlan(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Progress Bar */}
      <section className="cos-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <span>Full-Stack & CSE Foundations</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {completedCount}/{totalTopics} topics completed ({pct}%)
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            My Learning Path
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Structured 8-stage path starting from zero programming knowledge through deployed full-stack projects.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center p-1 bg-[var(--bg-stone)] border border-[var(--border-hairline)] rounded-md">
            <button
              onClick={() => setViewMode("curriculum")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm cursor-pointer whitespace-nowrap ${
                viewMode === "curriculum"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              8-Stage Curriculum
            </button>
            <button
              onClick={() => setViewMode("sprint")}
              className={`px-3 py-1.5 text-xs font-semibold rounded-sm cursor-pointer whitespace-nowrap ${
                viewMode === "sprint"
                  ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              Weekly Study Plan ({state.roadmap.length})
            </button>
          </div>
        </div>
      </section>

      {viewMode === "curriculum" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Stage Navigator */}
          <aside className="lg:col-span-4 space-y-2.5">
            {FULL_STACK_STAGES.map((stage) => {
              const stageDoneCount = stage.topics.filter((t) => completedSet.has(t.id)).length;
              const isUnlocked = stage.stageNumber <= highestUnlockedStage;
              const isOpen = expandedStage === stage.stageNumber;

              return (
                <div key={stage.id} className="cos-card overflow-hidden">
                  <button
                    onClick={() => setExpandedStage(isOpen ? 0 : stage.stageNumber)}
                    className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--bg-stone)]/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                        <span>Stage {stage.stageNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {stageDoneCount}/{stage.topics.length}
                        </span>
                        {!isUnlocked && <Lock className="w-3 h-3 text-[var(--text-secondary)]" />}
                      </p>
                      <p className="text-sm font-bold text-[var(--text-primary)] truncate mt-0.5">
                        {stage.title}
                      </p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] bg-[var(--bg-stone)]/40">
                      {stage.topics.map((topic) => {
                        const done = completedSet.has(topic.id);
                        const selected = topic.id === activeTopic.id;
                        return (
                          <button
                            key={topic.id}
                            onClick={() => {
                              setActiveTopicId(topic.id);
                              setShowExerciseAnswer(false);
                              setSelectedQuizOption(null);
                              setQuizFeedback(null);
                            }}
                            className={`w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-xs cursor-pointer transition-colors ${
                              selected
                                ? "bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)]"
                                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              {done ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-sage)] shrink-0" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span className="truncate">{topic.title}</span>
                            </span>
                            <span className="font-mono tabular-nums shrink-0">
                              {topic.estimatedMinutes}m
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </aside>

          {/* Right Detailed Topic Workspace (All 8 items per topic) */}
          <section className="lg:col-span-8 cos-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
              <div>
                <p className="text-xs font-medium text-[var(--accent-terracotta)]">
                  Stage {activeTopic.stageNumber}: {activeTopic.stageTitle} ·{" "}
                  {activeTopic.estimatedMinutes} min
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-1">
                  {activeTopic.title}
                </h2>
              </div>
              <button
                onClick={() => handleToggleTopic(activeTopic.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                  isCompleted
                    ? "bg-[var(--accent-sage)] text-white"
                    : "cos-btn-primary"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? "Completed" : "Mark Lesson Complete"}
              </button>
            </div>

            {/* 1. Beginner-friendly explanation */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                1. Beginner-Friendly Explanation
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {activeTopic.explanation}
              </p>
            </div>

            {/* 2. Important concepts */}
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">2. Key Concepts</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--text-primary)]">
                {activeTopic.concepts.map((c, idx) => (
                  <li key={idx} className="cos-surface p-3 leading-relaxed">
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            {/* 3. Practical example */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  3. Practical Code Example ({activeTopic.exampleLanguage})
                </h3>
              </div>
              <pre className="p-4 rounded-md bg-[#161B26] text-[#F2EFE7] text-xs font-mono overflow-x-auto leading-relaxed">
                <code>{activeTopic.exampleCode}</code>
              </pre>
            </div>

            {/* 4. Learning resources & 7. Mini-project */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="cos-surface p-4 space-y-2">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  4. Learning Resources
                </h3>
                <ul className="space-y-2 text-xs">
                  {activeTopic.resources.map((r, i) => (
                    <li key={i}>
                      <span className="font-semibold text-[var(--text-primary)]">{r.title}</span>{" "}
                      <span className="text-[var(--text-secondary)]">
                        ({r.kind}) — {r.note}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cos-surface p-4 space-y-2">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  5. Mini-Project Task
                </h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {activeTopic.miniProject}
                </p>
                <button
                  onClick={() => onNavigate("projects")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-terracotta)] hover:underline cursor-pointer pt-1"
                >
                  Open Project Lab
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 5. Practice Exercise */}
            <div className="p-4 rounded-md border border-[var(--border-hairline)] space-y-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">6. Practice Exercise</h3>
              <p className="text-sm text-[var(--text-primary)]">{activeTopic.exercise.prompt}</p>
              <p className="text-xs text-[var(--text-secondary)]">
                Hint: {activeTopic.exercise.hint}
              </p>
              <button
                onClick={() => setShowExerciseAnswer(!showExerciseAnswer)}
                className="text-xs font-semibold text-[var(--accent-slate)] hover:underline cursor-pointer"
              >
                {showExerciseAnswer ? "Hide Sample Solution" : "Show Sample Solution"}
              </button>
              {showExerciseAnswer && (
                <pre className="p-3 rounded bg-[#161B26] text-[#F2EFE7] text-xs font-mono overflow-x-auto mt-2">
                  <code>{activeTopic.exercise.sampleAnswer}</code>
                </pre>
              )}
            </div>

            {/* 6. Interactive Quiz */}
            <div className="cos-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  7. Quick Concept Check Quiz
                </h3>
                {state.learningProgress.quizScores[activeTopic.id] !== undefined && (
                  <span className="text-xs font-mono text-[var(--accent-sage)] font-semibold">
                    Saved Score: {state.learningProgress.quizScores[activeTopic.id]}%
                  </span>
                )}
              </div>
              <p className="text-sm text-[var(--text-primary)]">{activeTopic.quiz.question}</p>
              <div className="space-y-2">
                {activeTopic.quiz.options.map((opt, idx) => (
                  <label
                    key={idx}
                    className={`flex items-center gap-2.5 p-2.5 rounded-md border text-xs cursor-pointer ${
                      selectedQuizOption === idx
                        ? "border-[var(--accent-terracotta)] bg-[var(--bg-surface)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)]/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`quiz-${activeTopic.id}`}
                      checked={selectedQuizOption === idx}
                      onChange={() => {
                        setSelectedQuizOption(idx);
                        setQuizFeedback(null);
                      }}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={handleQuizSubmit}
                  disabled={selectedQuizOption === null}
                  className="cos-btn-primary px-4 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  Check Answer
                </button>
                {quizFeedback && (
                  <p className="text-xs font-medium text-[var(--text-primary)]">{quizFeedback}</p>
                )}
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* Adaptive Weekly Study Plan View */
        <section className="space-y-5">
          <div className="cos-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Adaptive Weekly Milestones ({state.profile.targetRole})
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Automatically tailored by Gemini based on your skill gaps and weekly hours.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs text-[var(--text-secondary)] flex items-center gap-2">
                Hours/wk
                <input
                  type="number"
                  min={2}
                  max={35}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="cos-input w-16 px-2 py-1 text-xs font-mono"
                />
              </label>
              <button
                onClick={handleGeneratePlan}
                disabled={generatingPlan}
                className="cos-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {generatingPlan ? "Building Plan..." : "Regenerate with AI"}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {state.roadmap.map((m) => (
              <div
                key={m.id}
                className="cos-card p-5 flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    onClick={() => handleToggleMilestone(m.id)}
                    className="mt-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
                    aria-label={`Toggle ${m.title}`}
                  >
                    {m.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-[var(--accent-sage)]" />
                    ) : (
                      <BookOpen className="w-5 h-5" />
                    )}
                  </button>
                  <div className="space-y-1">
                    <p className="text-xs text-[var(--text-secondary)]">
                      Week {m.week} · {m.linkedSkill} · {m.estimatedHours}h
                    </p>
                    <h3
                      className={`text-sm font-bold ${
                        m.completed ? "line-through text-[var(--text-secondary)]" : "text-[var(--text-primary)]"
                      }`}
                    >
                      {m.title}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">{m.description}</p>
                    <p className="text-xs text-[var(--text-primary)] font-medium">
                      Deliverable: {m.deliverable}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
