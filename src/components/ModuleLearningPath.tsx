import { useCallback, useEffect, useMemo, useState } from "react";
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
import { IsoModuleEmblem } from "./ArchAccents";
import { StructuredMarkdown } from "./StructuredMarkdown";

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
  const [lessonDensity, setLessonDensity] = useState<"concise" | "full">("concise");
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);
  const [weeklyHours, setWeeklyHours] = useState(6);
  const [generatingPlan, setGeneratingPlan] = useState(false);

  useEffect(() => {
    if (initialTopicId) {
      setActiveTopicId(initialTopicId);
      setShowExerciseAnswer(false);
      setSelectedQuizOption(null);
      setQuizFeedback(null);
      const found = ALL_LEARNING_TOPICS.find((t) => t.id === initialTopicId);
      if (found) setExpandedStage(found.stageNumber);
    }
  }, [initialTopicId]);

  const completedSet = useMemo(
    () => new Set(state.learningProgress.completedTopicIds),
    [state.learningProgress.completedTopicIds]
  );
  const totalTopics = ALL_LEARNING_TOPICS.length;
  const completedCount = completedSet.size;
  const pct = Math.round((completedCount / totalTopics) * 100);

  const highestUnlockedStage = useMemo(
    () =>
      state.profile.progressiveUnlock
        ? Math.min(
            8,
            FULL_STACK_STAGES.reduce((acc, st) => {
              const allDone = st.topics.every((t) => completedSet.has(t.id));
              return allDone ? Math.max(acc, st.stageNumber + 1) : acc;
            }, 1)
          )
        : 8,
    [state.profile.progressiveUnlock, completedSet]
  );

  const activeTopic = useMemo(
    () => ALL_LEARNING_TOPICS.find((t) => t.id === activeTopicId) || ALL_LEARNING_TOPICS[0],
    [activeTopicId]
  );
  const isCompleted = completedSet.has(activeTopic.id);

  const handleToggleTopic = useCallback(
    async (topicId: string) => {
      try {
        const next = await api.post<CareerGraphState>("/api/learning/toggle-topic", { topicId });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not update lesson status");
      }
    },
    [onStateChange, onError]
  );

  const handleQuizSubmit = useCallback(async () => {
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
  }, [selectedQuizOption, activeTopic, onStateChange, onError]);

  const handleToggleMilestone = useCallback(
    async (milestoneId: string) => {
      try {
        const next = await api.post<CareerGraphState>("/api/roadmap/toggle", { milestoneId });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not update milestone");
      }
    },
    [onStateChange, onError]
  );

  const handleGeneratePlan = useCallback(async () => {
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
  }, [weeklyHours, onStateChange, onError]);

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <IsoModuleEmblem module="learning" className="w-10 h-10 shrink-0 hidden sm:block" />
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <span>Full-Stack &amp; CSE Foundations</span>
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
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div
            role="tablist"
            aria-label="Learning path view mode"
            className="flex items-center p-1 bg-[var(--bg-stone)] border border-[var(--border-hairline)] rounded-md"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === "curriculum"}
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
              type="button"
              role="tab"
              aria-selected={viewMode === "sprint"}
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
          <aside className="lg:col-span-4 space-y-2.5" aria-label="Curriculum stages">
            {FULL_STACK_STAGES.map((stage) => {
              const stageDoneCount = stage.topics.filter((t) => completedSet.has(t.id)).length;
              const isUnlocked = stage.stageNumber <= highestUnlockedStage;
              const isOpen = expandedStage === stage.stageNumber;

              return (
                <div key={stage.id} className="cos-card overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedStage(isOpen ? 0 : stage.stageNumber)}
                    className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--bg-stone)] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                        <span>Stage {stage.stageNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {stageDoneCount}/{stage.topics.length}
                        </span>
                        {!isUnlocked && (
                          <Lock className="w-3 h-3 text-[var(--text-secondary)]" aria-label="Locked stage" />
                        )}
                      </p>
                      <p className="text-sm font-bold text-[var(--text-primary)] truncate mt-0.5">
                        {stage.title}
                      </p>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] bg-[var(--bg-stone)]">
                      {stage.topics.map((topic) => {
                        const done = completedSet.has(topic.id);
                        const selected = topic.id === activeTopic.id;
                        return (
                          <button
                            key={topic.id}
                            type="button"
                            aria-current={selected ? "true" : undefined}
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
                                <CheckCircle2
                                  className="w-3.5 h-3.5 text-[var(--text-sage)] shrink-0"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Circle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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

          <section className="lg:col-span-8 cos-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
              <div>
                <p className="text-xs font-medium text-[var(--text-terracotta)]">
                  Stage {activeTopic.stageNumber}: {activeTopic.stageTitle} ·{" "}
                  {activeTopic.estimatedMinutes} min
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-1">
                  {activeTopic.title}
                </h2>
              </div>
              <button
                type="button"
                aria-pressed={isCompleted}
                onClick={() => handleToggleTopic(activeTopic.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                  isCompleted
                    ? "bg-[#445940] text-[#F5F3ED]"
                    : "cos-btn-primary"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {isCompleted ? "Completed" : "Mark Lesson Complete"}
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  1. Core Summary &amp; Key Concepts
                </h3>
                <div className="flex p-0.5 bg-[var(--bg-stone)] border border-[var(--border-hairline)] rounded-md">
                  <button
                    type="button"
                    aria-pressed={lessonDensity === "concise"}
                    onClick={() => setLessonDensity("concise")}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-sm cursor-pointer ${
                      lessonDensity === "concise"
                        ? "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    Concise
                  </button>
                  <button
                    type="button"
                    aria-pressed={lessonDensity === "full"}
                    onClick={() => setLessonDensity("full")}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-sm cursor-pointer ${
                      lessonDensity === "full"
                        ? "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    Full Notes
                  </button>
                </div>
              </div>

              <StructuredMarkdown content={activeTopic.explanation} className="text-sm" />

              {lessonDensity === "concise" ? (
                <div className="overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-stone)]">
                        <th className="py-2 px-3 font-semibold text-[var(--text-primary)]">
                          Concept
                        </th>
                        <th className="py-2 px-3 font-semibold text-[var(--text-primary)]">
                          Key Takeaway
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {activeTopic.concepts.map((c, idx) => {
                        const colonIdx = c.indexOf(":");
                        const label = colonIdx > 0 ? c.slice(0, colonIdx).trim() : `Point ${idx + 1}`;
                        const detail = colonIdx > 0 ? c.slice(colonIdx + 1).trim() : c;
                        return (
                          <tr key={idx}>
                            <td className="py-2 px-3 font-semibold text-[var(--text-primary)] whitespace-nowrap align-top">
                              {label}
                            </td>
                            <td className="py-2 px-3 text-[var(--text-secondary)] align-top">
                              {detail}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[var(--text-primary)]">
                  {activeTopic.concepts.map((c, idx) => (
                    <li key={idx} className="cos-surface p-3 leading-relaxed">
                      {c}
                    </li>
                  ))}
                </ul>
              )}
            </div>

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
                <StructuredMarkdown content={activeTopic.miniProject} className="text-xs" />
                <button
                  type="button"
                  onClick={() => onNavigate("projects")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-terracotta)] hover:underline cursor-pointer pt-1"
                >
                  Open Project Lab
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-4 rounded-md border border-[var(--border-hairline)] space-y-2">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">6. Practice Exercise</h3>
              <StructuredMarkdown content={activeTopic.exercise.prompt} className="text-sm" />
              <div className="text-xs text-[var(--text-secondary)] flex items-start gap-1.5">
                <span className="font-semibold text-[var(--text-primary)] shrink-0">Hint:</span>
                <StructuredMarkdown content={activeTopic.exercise.hint} className="text-xs" />
              </div>
              <button
                type="button"
                aria-expanded={showExerciseAnswer}
                onClick={() => setShowExerciseAnswer((prev) => !prev)}
                className="text-xs font-semibold text-[var(--text-slate)] hover:underline cursor-pointer"
              >
                {showExerciseAnswer ? "Hide Sample Solution" : "Show Sample Solution"}
              </button>
              {showExerciseAnswer && (
                <pre className="p-3 rounded bg-[#161B26] text-[#F2EFE7] text-xs font-mono overflow-x-auto mt-2">
                  <code>{activeTopic.exercise.sampleAnswer}</code>
                </pre>
              )}
            </div>

            <div className="cos-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  7. Quick Concept Check Quiz
                </h3>
                {state.learningProgress.quizScores[activeTopic.id] !== undefined && (
                  <span className="text-xs font-mono text-[var(--text-sage)] font-semibold">
                    Saved Score: {state.learningProgress.quizScores[activeTopic.id]}%
                  </span>
                )}
              </div>
              <fieldset className="space-y-2">
                <legend className="text-sm text-[var(--text-primary)] mb-2">
                  {activeTopic.quiz.question}
                </legend>
                {activeTopic.quiz.options.map((opt, idx) => (
                  <label
                    key={idx}
                    className={`flex items-center gap-2.5 p-2.5 rounded-md border text-xs cursor-pointer ${
                      selectedQuizOption === idx
                        ? "border-[var(--accent-terracotta)] bg-[var(--bg-surface)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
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
              </fieldset>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleQuizSubmit}
                  disabled={selectedQuizOption === null}
                  className="cos-btn-primary px-4 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  Check Answer
                </button>
                {quizFeedback && (
                  <p role="status" className="text-xs font-medium text-[var(--text-primary)]">
                    {quizFeedback}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      ) : (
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
              <label
                htmlFor="learning-weekly-hours"
                className="text-xs text-[var(--text-secondary)] flex items-center gap-2"
              >
                Hours/wk
                <input
                  id="learning-weekly-hours"
                  type="number"
                  min={2}
                  max={35}
                  value={weeklyHours}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setWeeklyHours(Number.isFinite(val) ? Math.min(35, Math.max(2, val)) : 6);
                  }}
                  className="cos-input w-16 px-2 py-1 text-xs font-mono"
                />
              </label>
              <button
                type="button"
                onClick={handleGeneratePlan}
                disabled={generatingPlan}
                className="cos-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {generatingPlan ? "Building Plan..." : "Regenerate with AI"}
              </button>
            </div>
          </div>

          <div className="cos-card overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-stone)]">
                  <th className="py-2.5 px-4 font-semibold text-[var(--text-primary)] w-12">Done</th>
                  <th className="py-2.5 px-3 font-semibold text-[var(--text-primary)] w-16">Week</th>
                  <th className="py-2.5 px-4 font-semibold text-[var(--text-primary)]">
                    Milestone &amp; Deliverable
                  </th>
                  <th className="py-2.5 px-4 font-semibold text-[var(--text-primary)]">Skill</th>
                  <th className="py-2.5 px-4 font-semibold text-right text-[var(--text-primary)]">
                    Hours
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {state.roadmap.map((m) => (
                  <tr key={m.id} className="hover:bg-[var(--bg-stone)] transition-colors">
                    <td className="py-3 px-4 align-top">
                      <button
                        type="button"
                        onClick={() => handleToggleMilestone(m.id)}
                        aria-pressed={m.completed}
                        className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                        aria-label={`Toggle ${m.title}`}
                      >
                        {m.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--text-sage)]" aria-hidden="true" />
                        ) : (
                          <BookOpen className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-3 align-top font-mono font-semibold text-[var(--text-secondary)]">
                      W{m.week}
                    </td>
                    <td className="py-3 px-4 align-top space-y-1">
                      <p
                        className={`text-sm font-bold ${
                          m.completed
                            ? "line-through text-[var(--text-secondary)]"
                            : "text-[var(--text-primary)]"
                        }`}
                      >
                        {m.title}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{m.description}</p>
                      <p className="text-xs font-medium text-[var(--text-sage)]">
                        Deliverable: {m.deliverable}
                      </p>
                    </td>
                    <td className="py-3 px-4 align-top text-[var(--text-secondary)] whitespace-nowrap">
                      {m.linkedSkill}
                    </td>
                    <td className="py-3 px-4 align-top text-right font-mono font-semibold text-[var(--text-primary)]">
                      {m.estimatedHours}h
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
