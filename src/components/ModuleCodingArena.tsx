import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Info, Lightbulb, Play, RotateCcw, XCircle } from "lucide-react";
import { CODING_PROBLEMS, type CodingCategory } from "../data/codingProblems";
import { api } from "../lib/api";
import type { CareerGraphState } from "../types/career";

interface ModuleCodingArenaProps {
  state: CareerGraphState;
  initialProblemId?: string | null;
  onStateChange: (next: CareerGraphState) => void;
  onError: (msg: string) => void;
}

interface RunResult {
  executed: boolean;
  executionMode: "live-js" | "live-sql" | "guided-demo";
  passedAll: boolean;
  stdout: string;
  error?: string;
  demoNotice?: string;
  results: Array<{
    label: string;
    passed: boolean;
    expected: string;
    actual: string;
  }>;
  sqlRows?: Array<Record<string, unknown>>;
  state: CareerGraphState;
}

const CATEGORIES: Array<"All" | CodingCategory> = [
  "All",
  "JavaScript",
  "SQL",
  "Python",
  "C Programming",
  "Java",
  "Data Structures",
  "Algorithms",
  "Problem Solving",
];

export function ModuleCodingArena({
  state,
  initialProblemId,
  onStateChange,
  onError,
}: ModuleCodingArenaProps) {
  const [difficultyFilter, setDifficultyFilter] = useState<
    "All" | "Beginner" | "Intermediate" | "Advanced"
  >("All");
  const [categoryFilter, setCategoryFilter] = useState<"All" | CodingCategory>("All");
  const [selectedId, setSelectedId] = useState<string>(initialProblemId || CODING_PROBLEMS[0].id);

  const problem = useMemo(
    () => CODING_PROBLEMS.find((p) => p.id === selectedId) || CODING_PROBLEMS[0],
    [selectedId]
  );

  const [code, setCode] = useState(problem.starterCode);
  const [showHints, setShowHints] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);

  useEffect(() => {
    if (initialProblemId) {
      const target = CODING_PROBLEMS.find((p) => p.id === initialProblemId);
      if (target) {
        setSelectedId(target.id);
        setCode(target.starterCode);
        setRunResult(null);
      }
    }
  }, [initialProblemId]);

  const selectProblem = useCallback((id: string) => {
    const target = CODING_PROBLEMS.find((p) => p.id === id);
    if (!target) return;
    setSelectedId(target.id);
    setCode(target.starterCode);
    setShowHints(false);
    setShowSolution(false);
    setRunResult(null);
  }, []);

  const filteredProblems = useMemo(
    () =>
      CODING_PROBLEMS.filter((p) => {
        const diffOk = difficultyFilter === "All" || p.difficulty === difficultyFilter;
        const catOk = categoryFilter === "All" || p.category === categoryFilter;
        return diffOk && catOk;
      }),
    [difficultyFilter, categoryFilter]
  );

  useEffect(() => {
    if (filteredProblems.length > 0 && !filteredProblems.some((p) => p.id === selectedId)) {
      const next = filteredProblems[0];
      setSelectedId(next.id);
      setCode(next.starterCode);
      setShowHints(false);
      setShowSolution(false);
      setRunResult(null);
    }
  }, [filteredProblems, selectedId]);

  const handleRunCode = useCallback(async () => {
    setRunning(true);
    try {
      const res = await api.post<RunResult>("/api/arena/run", {
        problemId: problem.id,
        code,
      });
      setRunResult(res);
      if (res.state) onStateChange(res.state);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not execute code");
    } finally {
      setRunning(false);
    }
  }, [problem.id, code, onStateChange, onError]);

  const solvedSet = useMemo(
    () => new Set(state.arenaProgress.solvedProblemIds),
    [state.arenaProgress.solvedProblemIds]
  );

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Interactive Programming Workspace · Solved {solvedSet.size}/{CODING_PROBLEMS.length} · Streak{" "}
            <span className="font-mono tabular-nums font-semibold text-[var(--text-terracotta)]">
              {state.arenaProgress.codingStreak}
            </span>
          </p>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Coding Arena</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Live sandboxed test execution for JavaScript &amp; SQL. C, Python, and Java run in clearly labeled Guided Demo mode.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by difficulty">
          {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={difficultyFilter === d}
              onClick={() => setDifficultyFilter(d)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                difficultyFilter === d
                  ? "bg-[var(--accent-navy)] text-[#F5F3ED] border-transparent"
                  : "cos-btn-secondary"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={categoryFilter === cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
              categoryFilter === cat
                ? "border-[var(--accent-terracotta)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold"
                : "border-[var(--border-hairline)] bg-[var(--bg-stone)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="cos-card divide-y divide-[var(--border-hairline)] max-h-[260px] overflow-y-auto">
            {filteredProblems.map((p) => {
              const solved = solvedSet.has(p.id);
              const active = p.id === problem.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-current={active ? "true" : undefined}
                  onClick={() => selectProblem(p.id)}
                  className={`w-full p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    active ? "bg-[var(--bg-stone)]" : "hover:bg-[var(--bg-stone)]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {p.title}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {p.category} · {p.difficulty} · {p.supportsLiveExecution ? "Live Runner" : "Demo Mode"}
                    </p>
                  </div>
                  {solved && (
                    <CheckCircle2
                      className="w-4 h-4 text-[var(--text-sage)] shrink-0"
                      aria-label="Solved"
                    />
                  )}
                </button>
              );
            })}
            {filteredProblems.length === 0 && (
              <p className="p-4 text-xs text-[var(--text-secondary)]">
                No problems match that filter combination.
              </p>
            )}
          </div>

          <div className="cos-card p-5 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>
                  {problem.category} · {problem.difficulty}
                </span>
                <span className="font-mono uppercase">{problem.language}</span>
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{problem.title}</h2>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {problem.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="cos-surface p-3">
                <span className="block font-semibold text-[var(--text-secondary)]">Sample Input</span>
                <code className="block font-mono text-[var(--text-primary)] mt-1">
                  {problem.sampleInput}
                </code>
              </div>
              <div className="cos-surface p-3">
                <span className="block font-semibold text-[var(--text-secondary)]">Expected Output</span>
                <code className="block font-mono text-[var(--text-primary)] mt-1">
                  {problem.expectedOutput}
                </code>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                aria-expanded={showHints}
                onClick={() => setShowHints((prev) => !prev)}
                className="cos-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
                {showHints ? "Hide Hints" : "Show Hints"}
              </button>
              <button
                type="button"
                aria-expanded={showSolution}
                onClick={() => setShowSolution((prev) => !prev)}
                className="cos-btn-secondary px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                {showSolution ? "Hide Solution" : "Solution Explanation"}
              </button>
            </div>

            {showHints && (
              <ul className="cos-surface p-3.5 space-y-1.5 text-xs text-[var(--text-primary)] list-disc pl-6">
                {problem.hints.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            )}

            {showSolution && (
              <div className="cos-surface p-4 space-y-2 text-xs">
                <p className="text-[var(--text-primary)] leading-relaxed">
                  {problem.solutionExplanation}
                </p>
                <pre className="p-3 rounded bg-[#161B26] text-[#F2EFE7] font-mono overflow-x-auto">
                  <code>{problem.solutionCode}</code>
                </pre>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {!problem.supportsLiveExecution && (
            <div className="cos-surface border border-[var(--accent-terracotta)] p-3.5 flex items-start gap-2.5 text-xs">
              <Info className="w-4 h-4 text-[var(--text-terracotta)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  Guided Demo Editor ({problem.language.toUpperCase()})
                </p>
                <p className="text-[var(--text-secondary)] mt-0.5">
                  Remote {problem.language.toUpperCase()} compilation is not enabled on this server. Write and review your code here, or select a JavaScript / SQL problem for real test-case execution.
                </p>
              </div>
            </div>
          )}

          <div className="cos-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 bg-[var(--bg-stone)]">
              <span className="text-xs font-mono font-semibold text-[var(--text-primary)]">
                editor.{problem.language === "javascript" ? "js" : problem.language} ·{" "}
                {problem.supportsLiveExecution ? "Live Test Runner Ready" : "Guided Demo Mode"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCode(problem.starterCode);
                    setRunResult(null);
                  }}
                  className="cos-btn-secondary inline-flex items-center gap-1 px-2.5 py-1.5 text-xs cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRunCode}
                  disabled={running}
                  className="cos-btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold disabled:opacity-60 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  {running
                    ? "Running..."
                    : problem.supportsLiveExecution
                    ? "Run & Test Code"
                    : "Check Mode"}
                </button>
              </div>
            </div>

            <textarea
              id="coding-arena-editor"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !running) {
                  e.preventDefault();
                  handleRunCode();
                }
              }}
              spellCheck={false}
              rows={13}
              aria-label="Coding Arena Editor"
              className="w-full p-4 bg-[#141923] text-[#F2EFE7] font-mono text-xs leading-relaxed resize-y"
            />
          </div>

          {runResult && (
            <div className="cos-card p-5 space-y-3" aria-live="polite">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  {runResult.executed ? "Execution Output" : "Demo Status"}
                </h3>
                {runResult.executed && (
                  <span
                    className={`text-xs font-semibold ${
                      runResult.passedAll
                        ? "text-[var(--text-sage)]"
                        : "text-[var(--text-terracotta)]"
                    }`}
                  >
                    {runResult.passedAll ? "All Test Cases Passed" : "Review Failing Cases"}
                  </span>
                )}
              </div>

              {runResult.demoNotice && (
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {runResult.demoNotice}
                </p>
              )}

              {runResult.error && (
                <div
                  role="alert"
                  className="p-3 rounded bg-red-500/10 border border-red-500/30 text-xs font-mono text-[var(--text-terracotta)]"
                >
                  {runResult.error}
                </div>
              )}

              {runResult.stdout && (
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">Console / Result</p>
                  <pre className="p-3 rounded bg-[#161B26] text-[#F2EFE7] text-xs font-mono overflow-x-auto">
                    {runResult.stdout}
                  </pre>
                </div>
              )}

              {runResult.results.length > 0 && (
                <div className="space-y-2">
                  {runResult.results.map((tc, i) => (
                    <div
                      key={i}
                      className="cos-surface p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                    >
                      <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                        {tc.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--text-sage)]" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-4 h-4 text-[var(--text-terracotta)]" aria-hidden="true" />
                        )}
                        {tc.label}
                      </span>
                      <span className="font-mono text-[var(--text-secondary)]">
                        Expected: {tc.expected} · Got: {tc.actual}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
