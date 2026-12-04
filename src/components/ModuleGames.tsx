import { useCallback, useEffect, useMemo, useState } from "react";
import { Award, CheckCircle2, Clock, Gamepad2, Trophy, XCircle } from "lucide-react";
import { TECH_GAME_CHALLENGES, type GameChallenge } from "../data/gamesAndAssessments";
import { api } from "../lib/api";
import type { CareerGraphState } from "../types/career";

interface ModuleGamesProps {
  state: CareerGraphState;
  onStateChange: (next: CareerGraphState) => void;
  onError: (msg: string) => void;
}

export function ModuleGames({ state, onStateChange, onError }: ModuleGamesProps) {
  const [typeFilter, setTypeFilter] = useState<"All" | GameChallenge["type"]>("All");
  const [activeChallenge, setActiveChallenge] = useState<GameChallenge>(TECH_GAME_CHALLENGES[0]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [resultMsg, setResultMsg] = useState<{ correct: boolean; text: string } | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(45);
  const [timerActive, setTimerActive] = useState<boolean>(false);

  useEffect(() => {
    if (!timerActive || secondsLeft <= 0) return;
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [timerActive, secondsLeft]);

  const selectChallenge = useCallback((ch: GameChallenge) => {
    setActiveChallenge(ch);
    setSelectedOption(null);
    setResultMsg(null);
    if (ch.type === "Timed Quiz") {
      setSecondsLeft(30);
      setTimerActive(true);
    } else {
      setTimerActive(false);
    }
  }, []);

  const filtered = useMemo(
    () =>
      TECH_GAME_CHALLENGES.filter(
        (c) => typeFilter === "All" || c.type === typeFilter
      ),
    [typeFilter]
  );

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((c) => c.id === activeChallenge.id)) {
      selectChallenge(filtered[0]);
    }
  }, [filtered, activeChallenge.id, selectChallenge]);

  const handleSubmit = async () => {
    if (selectedOption === null) return;
    setTimerActive(false);
    const correct = selectedOption === activeChallenge.correctIndex;
    setResultMsg({
      correct,
      text: correct
        ? `Correct (+${activeChallenge.points} XP)! ${activeChallenge.explanation}`
        : `Not quite. ${activeChallenge.explanation}`,
    });

    if (correct) {
      try {
        const next = await api.post<CareerGraphState>("/api/games/complete", {
          challengeId: activeChallenge.id,
          points: activeChallenge.points,
          badgeReward: activeChallenge.badgeReward,
        });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not save game points");
      }
    }
  };

  const completedSet = useMemo(
    () => new Set(state.gameProgress.completedChallengeIds),
    [state.gameProgress.completedChallengeIds]
  );

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            Interactive CS Concept Games · Level{" "}
            <span className="font-mono font-bold text-[var(--text-primary)]">
              {state.gameProgress.level}
            </span>{" "}
            ·{" "}
            <span className="font-mono font-bold text-[var(--text-terracotta)]">
              {state.gameProgress.points} XP
            </span>
          </p>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Tech Games</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Sharpen debugging, SQL queries, algorithm selection, and output tracing while earning badges.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="cos-surface px-3.5 py-2 flex items-center gap-2 text-xs">
            <Trophy className="w-4 h-4 text-[var(--text-terracotta)]" aria-hidden="true" />
            <span>
              <strong>{completedSet.size}</strong>/{TECH_GAME_CHALLENGES.length} solved
            </span>
          </div>
          <div className="cos-surface px-3.5 py-2 flex items-center gap-2 text-xs">
            <Award className="w-4 h-4 text-[var(--text-sage)]" aria-hidden="true" />
            <span>
              <strong>{state.gameProgress.earnedBadges.length}</strong> badges
            </span>
          </div>
        </div>
      </section>

      <section className="cos-card p-4 flex flex-wrap items-center gap-4 text-xs">
        <span className="font-semibold text-[var(--text-secondary)]">Earned Badges:</span>
        {state.gameProgress.earnedBadges.length > 0 ? (
          <span className="font-medium text-[var(--text-primary)]">
            {state.gameProgress.earnedBadges.join(" · ")}
          </span>
        ) : (
          <span className="text-[var(--text-secondary)]">Solve your first challenge to unlock a badge.</span>
        )}
      </section>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter challenges by game type">
        {(["All", "Debugging", "Output Puzzle", "SQL Challenge", "Algorithm Match", "Timed Quiz"] as const).map(
          (t) => (
            <button
              key={t}
              type="button"
              aria-pressed={typeFilter === t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                typeFilter === t
                  ? "bg-[var(--accent-navy)] text-[#F5F3ED] border-transparent font-semibold"
                  : "cos-btn-secondary"
              }`}
            >
              {t}
            </button>
          )
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 cos-card divide-y divide-[var(--border-hairline)]" aria-label="Challenge list">
          {filtered.map((ch) => {
            const done = completedSet.has(ch.id);
            const active = ch.id === activeChallenge.id;
            return (
              <button
                key={ch.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => selectChallenge(ch)}
                className={`w-full p-4 text-left flex items-center justify-between gap-2 cursor-pointer ${
                  active ? "bg-[var(--bg-stone)]" : "hover:bg-[var(--bg-stone)]"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs text-[var(--text-secondary)]">
                    {ch.type} · +{ch.points} XP
                  </p>
                  <p className="text-sm font-bold text-[var(--text-primary)] truncate">{ch.title}</p>
                </div>
                {done ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--text-sage)] shrink-0" aria-label="Completed" />
                ) : (
                  <Gamepad2 className="w-4 h-4 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </aside>

        <section className="lg:col-span-8 cos-card p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="text-xs font-semibold text-[var(--text-terracotta)]">
                {activeChallenge.type} · +{activeChallenge.points} XP
                {activeChallenge.badgeReward ? ` · Unlocks "${activeChallenge.badgeReward}"` : ""}
              </p>
              <h2 className="text-xl font-bold text-[var(--text-primary)] mt-0.5">
                {activeChallenge.title}
              </h2>
            </div>
            {activeChallenge.type === "Timed Quiz" && (
              <span
                aria-live="off"
                className="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[var(--text-terracotta)]"
              >
                <Clock className="w-4 h-4" aria-hidden="true" />
                {secondsLeft}s
              </span>
            )}
          </div>

          <p className="text-sm text-[var(--text-primary)] leading-relaxed">
            {activeChallenge.prompt}
          </p>

          {activeChallenge.codeSnippet && (
            <pre className="p-4 rounded-md bg-[#161B26] text-[#F2EFE7] font-mono text-xs overflow-x-auto leading-relaxed">
              <code>{activeChallenge.codeSnippet}</code>
            </pre>
          )}

          <fieldset className="space-y-2.5">
            <legend className="sr-only">Choose the best answer</legend>
            {activeChallenge.options.map((opt, idx) => (
              <label
                key={idx}
                className={`flex items-start gap-2.5 p-3 rounded-md border text-xs cursor-pointer ${
                  selectedOption === idx
                    ? "border-[var(--accent-terracotta)] bg-[var(--bg-stone)]"
                    : "border-[var(--border-hairline)]"
                }`}
              >
                <input
                  type="radio"
                  name={activeChallenge.id}
                  checked={selectedOption === idx}
                  onChange={() => {
                    setSelectedOption(idx);
                    setResultMsg(null);
                  }}
                  className="mt-0.5"
                />
                <span className="leading-relaxed">{opt}</span>
              </label>
            ))}
          </fieldset>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={selectedOption === null || (activeChallenge.type === "Timed Quiz" && secondsLeft <= 0)}
              className="cos-btn-primary px-5 py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              Submit Answer
            </button>
            {activeChallenge.type === "Timed Quiz" && secondsLeft <= 0 && (
              <button
                type="button"
                onClick={() => selectChallenge(activeChallenge)}
                className="cos-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Time&apos;s Up — Retry
              </button>
            )}
            {resultMsg && (
              <p
                role="status"
                className={`text-xs font-semibold flex items-center gap-1.5 ${
                  resultMsg.correct
                    ? "text-[var(--text-sage)]"
                    : "text-[var(--text-terracotta)]"
                }`}
              >
                {resultMsg.correct ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{resultMsg.text}</span>
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
