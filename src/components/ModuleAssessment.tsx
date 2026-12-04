import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Sparkles, Target } from "lucide-react";
import { ASSESSMENT_DOMAINS, type AssessmentDomain } from "../data/gamesAndAssessments";
import { ALL_LEARNING_TOPICS } from "../data/learningCurriculum";
import { CODING_PROBLEMS } from "../data/codingProblems";
import { api } from "../lib/api";
import type {
  AssessmentResultRecord,
  CareerGraphState,
  ModuleId,
  SkillItem,
} from "../types/career";
import { IsoModuleEmblem } from "./ArchAccents";

interface ModuleAssessmentProps {
  state: CareerGraphState;
  onStateChange: (next: CareerGraphState) => void;
  onNavigate: (id: ModuleId, opts?: { topicId?: string; problemId?: string }) => void;
  onError: (msg: string) => void;
}

export function ModuleAssessment({
  state,
  onStateChange,
  onNavigate,
  onError,
}: ModuleAssessmentProps) {
  const [activeDomain, setActiveDomain] = useState<AssessmentDomain | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [latestResult, setLatestResult] = useState<AssessmentResultRecord | null>(
    state.assessmentResults[0] || null
  );
  const [submitting, setSubmitting] = useState(false);
  const [aiGapLoading, setAiGapLoading] = useState(false);

  useEffect(() => {
    setLatestResult(state.assessmentResults[0] || null);
  }, [state.assessmentResults]);

  const startAssessment = useCallback((domain: AssessmentDomain) => {
    setActiveDomain(domain);
    setAnswers({});
  }, []);

  const handleGrade = useCallback(async () => {
    if (!activeDomain) return;
    setSubmitting(true);
    try {
      let correctCount = 0;
      const strengths: string[] = [];
      const improvements: string[] = [];

      for (const q of activeDomain.questions) {
        if (answers[q.id] === q.correctIndex) {
          correctCount += 1;
          strengths.push(q.conceptTag);
        } else {
          improvements.push(q.conceptTag);
        }
      }

      const scorePct = Math.round((correctCount / activeDomain.questions.length) * 100);
      const res = await api.post<{ result: AssessmentResultRecord; state: CareerGraphState }>(
        "/api/assessment/submit",
        {
          domainId: activeDomain.id,
          domainName: activeDomain.name,
          scorePct,
          correctCount,
          totalQuestions: activeDomain.questions.length,
          strengths,
          improvements,
          recommendedTopicIds: activeDomain.recommendedTopicIds,
          recommendedProblemIds: activeDomain.recommendedProblemIds,
        }
      );

      onStateChange(res.state);
      setLatestResult(res.result);
      setActiveDomain(null);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not submit skill assessment");
    } finally {
      setSubmitting(false);
    }
  }, [activeDomain, answers, onStateChange, onError]);

  const handleAiSkillAudit = useCallback(async () => {
    setAiGapLoading(true);
    try {
      const res = await api.post<{ skills: SkillItem[]; state: CareerGraphState }>(
        "/api/ai/skill-gap",
        { evidenceText: state.profile.courseworkAndExperience }
      );
      onStateChange(res.state);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not run Gemini skill audit");
    } finally {
      setAiGapLoading(false);
    }
  }, [state.profile.courseworkAndExperience, onStateChange, onError]);

  const lastResultByDomain = useMemo(() => {
    const map = new Map<string, AssessmentResultRecord>();
    for (const r of state.assessmentResults) {
      if (!map.has(r.domainId)) map.set(r.domainId, r);
    }
    return map;
  }, [state.assessmentResults]);

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <IsoModuleEmblem module="assessment" className="w-10 h-10 shrink-0 hidden sm:block" />
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              6 Core CSE Domains · Results automatically update your skills & study recommendations
            </p>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] mt-1">Skill Assessment</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Test your readiness across Programming, Web, Data Structures, Databases, Problem Solving, and Technical Knowledge.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleAiSkillAudit}
          disabled={aiGapLoading}
          className="cos-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          {aiGapLoading ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {aiGapLoading ? "Auditing Skills..." : "Refresh AI Skill Matrix"}
        </button>
      </section>

      {activeDomain ? (
        <section className="cos-card p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="text-xs text-[var(--text-terracotta)] font-semibold">Active Assessment</p>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">{activeDomain.name}</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveDomain(null)}
              className="cos-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="space-y-5">
            {activeDomain.questions.map((q, idx) => (
              <fieldset key={q.id} className="cos-surface p-4 space-y-3">
                <legend className="text-sm font-semibold text-[var(--text-primary)] px-1">
                  {idx + 1}. {q.question}
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => (
                    <label
                      key={oIdx}
                      className={`flex items-center gap-2 p-2.5 rounded border text-xs cursor-pointer ${
                        answers[q.id] === oIdx
                          ? "border-[var(--accent-terracotta)] bg-[var(--bg-surface)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-surface)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={answers[q.id] === oIdx}
                        onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleGrade}
              disabled={
                submitting || Object.keys(answers).length < activeDomain.questions.length
              }
              className="cos-btn-primary px-5 py-2.5 text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {submitting ? "Grading..." : "Submit Assessment"}
            </button>
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ASSESSMENT_DOMAINS.map((domain) => {
            const last = lastResultByDomain.get(domain.id);
            return (
              <div key={domain.id} className="cos-card p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[var(--text-secondary)]">
                      {domain.questions.length} questions
                    </span>
                    {last && (
                      <span className="font-mono font-bold text-[var(--text-sage)]">
                        Last: {last.scorePct}%
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-[var(--text-primary)]">{domain.name}</h2>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {domain.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startAssessment(domain)}
                  className="cos-btn-primary w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold cursor-pointer"
                >
                  <Target className="w-3.5 h-3.5" aria-hidden="true" />
                  {last ? "Retake Assessment" : "Start Assessment"}
                </button>
              </div>
            );
          })}
        </section>
      )}

      {latestResult && (
        <section className="cos-card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="text-xs text-[var(--text-secondary)]">Latest Graded Report</p>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {latestResult.domainName} — {latestResult.scorePct}% ({latestResult.correctCount}/
                {latestResult.totalQuestions})
              </h2>
            </div>
            <span className="text-xs font-mono text-[var(--text-secondary)]">
              {new Date(latestResult.takenAt).toLocaleDateString()}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="cos-surface p-4 space-y-1.5">
              <p className="font-bold text-[var(--text-sage)]">Strengths</p>
              <p className="text-[var(--text-primary)]">
                {latestResult.strengths.length > 0
                  ? latestResult.strengths.join(" · ")
                  : "Complete a topic quiz to build foundational wins."}
              </p>
            </div>
            <div className="cos-surface p-4 space-y-1.5">
              <p className="font-bold text-[var(--text-terracotta)]">Areas Needing Improvement</p>
              <p className="text-[var(--text-primary)]">
                {latestResult.improvements.length > 0
                  ? latestResult.improvements.join(" · ")
                  : "Strong mastery across all tested concepts."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Recommended Lessons
              </h3>
              <div className="space-y-2">
                {latestResult.recommendedTopicIds.map((tid) => {
                  const topic = ALL_LEARNING_TOPICS.find((t) => t.id === tid);
                  if (!topic) return null;
                  return (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => onNavigate("learning", { topicId: tid })}
                      className="cos-surface w-full p-3 flex items-center justify-between text-xs hover:border-[var(--accent-terracotta)] cursor-pointer"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        Stage {topic.stageNumber}: {topic.title}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-terracotta)]" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                Suggested Coding Exercises
              </h3>
              <div className="space-y-2">
                {latestResult.recommendedProblemIds.map((pid) => {
                  const prob = CODING_PROBLEMS.find((p) => p.id === pid);
                  if (!prob) return null;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onNavigate("arena", { problemId: pid })}
                      className="cos-surface w-full p-3 flex items-center justify-between text-xs hover:border-[var(--accent-terracotta)] cursor-pointer"
                    >
                      <span className="font-semibold text-[var(--text-primary)]">
                        {prob.title} ({prob.difficulty})
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[var(--text-terracotta)]" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="cos-card p-6 space-y-4">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          Current Student Skill Matrix ({state.skills.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.skills.map((s) => (
            <div key={s.id} className="cos-surface p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">{s.category}</span>
                <span
                  className={`font-semibold ${
                    s.status === "verified"
                      ? "text-[var(--text-sage)]"
                      : s.status === "developing"
                      ? "text-[var(--text-slate)]"
                      : "text-[var(--text-terracotta)]"
                  }`}
                >
                  {s.status === "verified" ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Verified
                    </span>
                  ) : s.status === "developing" ? (
                    "Developing"
                  ) : (
                    "Focus Area"
                  )}
                </span>
              </div>
              <p className="text-sm font-bold text-[var(--text-primary)]">{s.name}</p>
              <p className="text-xs text-[var(--text-secondary)]">{s.evidence}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
