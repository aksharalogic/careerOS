import { useCallback, useMemo, useState } from "react";
import { Award, ChevronDown, ChevronUp, Loader2, Mic, Send } from "lucide-react";
import { INTERVIEW_QUESTION_BANK, type InterviewQuestionItem } from "../data/gamesAndAssessments";
import { api } from "../lib/api";
import type { CareerGraphState, InterviewSession } from "../types/career";
import { IsoModuleEmblem } from "./ArchAccents";
import { StructuredMarkdown } from "./StructuredMarkdown";

interface ModuleInterviewsProps {
  state: CareerGraphState;
  onStateChange: (next: CareerGraphState) => void;
  onError: (msg: string) => void;
}

export function ModuleInterviews({ state, onStateChange, onError }: ModuleInterviewsProps) {
  const [tab, setTab] = useState<"mock" | "bank">("mock");
  const [bankFilter, setBankFilter] = useState<"All" | InterviewQuestionItem["category"]>("All");
  const [expandedQId, setExpandedQId] = useState<string | null>(INTERVIEW_QUESTION_BANK[0].id);

  const [selectedId, setSelectedId] = useState<string>(state.interviews[0]?.id || "");
  const [targetCompany, setTargetCompany] = useState("Full-Stack Engineering Team");
  const [focusArea, setFocusArea] = useState("React, REST APIs & Problem Solving");
  const [interviewType, setInterviewType] = useState<"behavioral" | "technical" | "system_design">(
    "technical"
  );
  const [answer, setAnswer] = useState("");
  const [starting, setStarting] = useState(false);
  const [sending, setSending] = useState(false);
  const [evaluating, setEvaluating] = useState(false);

  const activeSession = useMemo(
    () => state.interviews.find((s) => s.id === selectedId) || state.interviews[0] || null,
    [state.interviews, selectedId]
  );

  const filteredQuestions = useMemo(
    () =>
      INTERVIEW_QUESTION_BANK.filter(
        (q) => bankFilter === "All" || q.category === bankFilter
      ),
    [bankFilter]
  );

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setStarting(true);
    try {
      const res = await api.post<{ session: InterviewSession; state: CareerGraphState }>(
        "/api/ai/mock-interview/start",
        { targetCompany, focusArea, interviewType }
      );
      onStateChange(res.state);
      setSelectedId(res.session.id);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not start mock interview");
    } finally {
      setStarting(false);
    }
  };

  const handleSendAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession || !answer.trim()) return;
    setSending(true);
    try {
      const res = await api.post<{ session: InterviewSession; state: CareerGraphState }>(
        "/api/ai/mock-interview/turn",
        { sessionId: activeSession.id, answer: answer.trim() }
      );
      onStateChange(res.state);
      setAnswer("");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not submit answer");
    } finally {
      setSending(false);
    }
  };

  const handleEvaluate = useCallback(async () => {
    if (!activeSession) return;
    setEvaluating(true);
    try {
      const res = await api.post<{ session: InterviewSession; state: CareerGraphState }>(
        "/api/ai/mock-interview/evaluate",
        { sessionId: activeSession.id }
      );
      onStateChange(res.state);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not evaluate mock session");
    } finally {
      setEvaluating(false);
    }
  }, [activeSession, onStateChange, onError]);

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <IsoModuleEmblem module="interviews" className="w-10 h-10 shrink-0 hidden sm:block" />
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Technical, HR, DSA &amp; Full-Stack Rounds
            </p>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] mt-1">
              Interview Preparation
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Study curated Technical &amp; HR questions or practice live AI mock interviews with detailed feedback.
            </p>
          </div>
        </div>
        <div
          role="tablist"
          aria-label="Interview preparation mode"
          className="flex p-1 bg-[var(--bg-stone)] border border-[var(--border-hairline)] rounded-md shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "mock"}
            onClick={() => setTab("mock")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm cursor-pointer ${
              tab === "mock"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            AI Mock Interview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "bank"}
            onClick={() => setTab("bank")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-sm cursor-pointer ${
              tab === "bank"
                ? "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)]"
            }`}
          >
            Question Bank ({INTERVIEW_QUESTION_BANK.length})
          </button>
        </div>
      </section>

      {tab === "bank" ? (
        <section className="space-y-4">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter interview questions by category">
            {(["All", "Technical", "HR", "Programming", "DSA", "Full-Stack"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={bankFilter === cat}
                onClick={() => setBankFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  bankFilter === cat
                    ? "bg-[var(--accent-navy)] text-[#F5F3ED] border-transparent font-semibold"
                    : "cos-btn-secondary"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredQuestions.map((q) => {
              const open = expandedQId === q.id;
              return (
                <div key={q.id} className="cos-card overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setExpandedQId(open ? null : q.id)}
                    className="w-full p-5 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {q.category} · {q.difficulty}
                      </p>
                      <p className="text-sm font-bold text-[var(--text-primary)] mt-0.5">
                        {q.question}
                      </p>
                    </div>
                    {open ? (
                      <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                  {open && (
                    <div className="px-5 pb-5 pt-3 border-t border-[var(--border-hairline)] bg-[var(--bg-stone)] space-y-2.5 text-xs">
                      <StructuredMarkdown content={q.modelAnswer} className="text-xs" />
                      <div>
                        <p className="font-semibold text-[var(--text-primary)] mb-1">
                          Key Talking Points
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5 text-[var(--text-secondary)]">
                          {q.talkingPoints.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          <form onSubmit={handleStart} className="cos-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label htmlFor="int-company" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Target Role / Team
              </label>
              <input
                id="int-company"
                value={targetCompany}
                onChange={(e) => setTargetCompany(e.target.value)}
                required
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="int-type" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Round Type
              </label>
              <select
                id="int-type"
                value={interviewType}
                onChange={(e) =>
                  setInterviewType(e.target.value as "behavioral" | "technical" | "system_design")
                }
                className="cos-input w-full px-3 py-2 text-xs"
              >
                <option value="technical">Technical / DSA</option>
                <option value="behavioral">HR / Behavioral</option>
                <option value="system_design">Full-Stack Architecture</option>
              </select>
            </div>
            <div>
              <label htmlFor="int-focus" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Focus Topic
              </label>
              <input
                id="int-focus"
                value={focusArea}
                onChange={(e) => setFocusArea(e.target.value)}
                required
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={starting}
              className="cos-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
            >
              {starting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Mic className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {starting ? "Starting..." : "Start Mock Interview"}
            </button>
          </form>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-8 cos-card flex flex-col">
              <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {activeSession
                      ? `${activeSession.targetCompany} · ${activeSession.interviewType.replace("_", " ")}`
                      : "No active session"}
                  </p>
                  <h2 className="text-sm font-bold text-[var(--text-primary)]">
                    {activeSession?.focusArea || "Start a session above"}
                  </h2>
                </div>
                {activeSession && (
                  <button
                    type="button"
                    onClick={handleEvaluate}
                    disabled={evaluating || activeSession.turns.length < 2}
                    className="cos-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {evaluating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Award className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {evaluating ? "Grading..." : "Get AI Feedback"}
                  </button>
                )}
              </div>

              <div className="p-5 space-y-3 max-h-[380px] overflow-y-auto">
                {activeSession?.turns.map((turn, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-md border text-sm ${
                      turn.role === "interviewer"
                        ? "bg-[var(--bg-stone)] border-[var(--border-hairline)]"
                        : "bg-[var(--bg-surface)] border-[var(--accent-sage)] ml-6"
                    }`}
                  >
                    <p className="text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      {turn.role === "interviewer" ? "Interviewer" : state.profile.name}
                    </p>
                    <StructuredMarkdown content={turn.content} className="text-sm" />
                  </div>
                ))}
              </div>

              {activeSession && (
                <form
                  onSubmit={handleSendAnswer}
                  className="p-4 border-t border-[var(--border-hairline)] flex items-end gap-3"
                >
                  <textarea
                    id="int-reply"
                    aria-label="Interview response"
                    rows={2}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type your response as you would explain it in an interview..."
                    className="cos-input flex-1 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={sending || !answer.trim()}
                    className="cos-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {sending ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="w-4 h-4" aria-hidden="true" />
                    )}
                    Reply
                  </button>
                </form>
              )}
            </section>

            <aside className="lg:col-span-4 cos-card p-5 space-y-4 h-fit">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">AI Feedback &amp; Suggestions</h3>
              {activeSession?.evaluation ? (
                <div className="space-y-3 text-xs">
                  <div className="overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                    <table className="w-full text-left text-xs border-collapse tabular-nums">
                      <thead>
                        <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-stone)]">
                          <th className="py-1.5 px-3 font-semibold text-[var(--text-primary)]">
                            Dimension
                          </th>
                          <th className="py-1.5 px-3 font-semibold text-right text-[var(--text-primary)]">
                            Score (/5.0)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-hairline)]">
                        <tr>
                          <td className="py-1.5 px-3 text-[var(--text-secondary)]">Clarity</td>
                          <td className="py-1.5 px-3 text-right font-mono font-bold text-[var(--text-primary)]">
                            {activeSession.evaluation.clarityScore.toFixed(1)}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-1.5 px-3 text-[var(--text-secondary)]">
                            Technical Depth
                          </td>
                          <td className="py-1.5 px-3 text-right font-mono font-bold text-[var(--text-primary)]">
                            {activeSession.evaluation.technicalDepthScore.toFixed(1)}
                          </td>
                        </tr>
                        <tr>
                          <td className="py-1.5 px-3 text-[var(--text-secondary)]">
                            STAR Structure
                          </td>
                          <td className="py-1.5 px-3 text-right font-mono font-bold text-[var(--text-primary)]">
                            {activeSession.evaluation.starStructureScore.toFixed(1)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <StructuredMarkdown
                    content={activeSession.evaluation.overallSummary}
                    className="text-xs"
                  />
                  <div>
                    <p className="font-semibold text-[var(--text-sage)] mb-1">Strengths</p>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                      {activeSession.evaluation.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--text-terracotta)] mb-1">
                      Next Fixes
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                      {activeSession.evaluation.improvements.map((imp, i) => (
                        <li key={i}>{imp}</li>
                      ))}
                    </ul>
                  </div>
                  {activeSession.evaluation.recommendedDrill && (
                    <div className="cos-surface p-2.5 text-xs">
                      <span className="font-semibold text-[var(--text-primary)]">Next Drill: </span>
                      <span className="text-[var(--text-secondary)]">
                        {activeSession.evaluation.recommendedDrill}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-secondary)]">
                  Submit an answer and click &ldquo;Get AI Feedback&rdquo; to see rubric scores and improvement tips.
                </p>
              )}
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
