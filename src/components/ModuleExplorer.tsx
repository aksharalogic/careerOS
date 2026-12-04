import { useCallback, useMemo, useState } from "react";
import { CheckCircle2, Compass, Loader2, Scale } from "lucide-react";
import { TECH_CAREERS_CATALOG } from "../data/careersCatalog";
import { api } from "../lib/api";
import type { CareerGraphState, DiscoveryTrack, ModuleId } from "../types/career";
import { IsoModuleEmblem } from "./ArchAccents";

interface ModuleExplorerProps {
  state: CareerGraphState;
  onStateChange: (next: CareerGraphState) => void;
  onNavigate: (id: ModuleId) => void;
  onError: (msg: string) => void;
}

export function ModuleExplorer({
  state,
  onStateChange,
  onNavigate,
  onError,
}: ModuleExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>(
    TECH_CAREERS_CATALOG.find(
      (c) => c.title.toLowerCase() === state.profile.targetRole.toLowerCase()
    )?.id || TECH_CAREERS_CATALOG[0].id
  );
  const [compareIds, setCompareIds] = useState<string[]>(["fullstack", "ai"]);
  const [showCompare, setShowCompare] = useState(false);
  const [adopting, setAdopting] = useState<string | null>(null);
  const [reflection, setReflection] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const activeCareer = useMemo(
    () => TECH_CAREERS_CATALOG.find((c) => c.id === selectedId) || TECH_CAREERS_CATALOG[0],
    [selectedId]
  );

  const comparedCareers = useMemo(
    () => TECH_CAREERS_CATALOG.filter((c) => compareIds.includes(c.id)),
    [compareIds]
  );

  const handleSetGoal = useCallback(
    async (roleTitle: string, careerGoalId?: string) => {
      setAdopting(roleTitle);
      try {
        const next = await api.post<CareerGraphState>("/api/discovery/adopt", {
          roleTitle,
          careerGoalId,
        });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not update career goal");
      } finally {
        setAdopting(null);
      }
    },
    [onStateChange, onError]
  );

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);

  const handleAiMatch = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setAiLoading(true);
      try {
        const res = await api.post<{ tracks: DiscoveryTrack[]; state: CareerGraphState }>(
          "/api/ai/discover",
          { reflection }
        );
        onStateChange(res.state);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not run AI career recommendation");
      } finally {
        setAiLoading(false);
      }
    },
    [reflection, onStateChange, onError]
  );

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <IsoModuleEmblem module="explorer" className="w-10 h-10 shrink-0 hidden sm:block" />
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              13 Computer Science Career Tracks · Current Goal:{" "}
              <strong className="text-[var(--text-primary)]">{state.profile.targetRole}</strong>
            </p>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Career Explorer</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Compare software, AI, data, security, cloud, design, and mobile paths before committing to your roadmap.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCompare((prev) => !prev)}
          aria-expanded={showCompare}
          className="cos-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Scale className="w-4 h-4" aria-hidden="true" />
          {showCompare ? "Hide Comparison" : `Compare Careers (${compareIds.length})`}
        </button>
      </section>

      {showCompare && (
        <section className="cos-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Side-by-Side Career Comparison (pick up to 3)
            </h2>
            <span className="text-xs text-[var(--text-secondary)]">
              Toggle careers below to swap columns
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-hairline)]">
                  <th className="py-2.5 pr-4 text-[var(--text-secondary)] font-semibold">Dimension</th>
                  {comparedCareers.map((c) => (
                    <th key={c.id} className="py-2.5 px-3 font-bold text-[var(--text-primary)]">
                      {c.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-secondary)]">Languages</td>
                  {comparedCareers.map((c) => (
                    <td key={c.id} className="py-2.5 px-3 text-[var(--text-primary)]">
                      {c.languages.join(", ")}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-secondary)]">Core Stack</td>
                  {comparedCareers.map((c) => (
                    <td key={c.id} className="py-2.5 px-3 text-[var(--text-primary)]">
                      {c.technologies.join(", ")}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-secondary)]">Starter Projects</td>
                  {comparedCareers.map((c) => (
                    <td key={c.id} className="py-2.5 px-3 text-[var(--text-primary)]">
                      {c.beginnerProjectIdeas.slice(0, 2).join(" · ")}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-[var(--text-secondary)]">Entry Roles</td>
                  {comparedCareers.map((c) => (
                    <td key={c.id} className="py-2.5 px-3 text-[var(--text-primary)]">
                      {c.entryLevelOpportunities.join(", ")}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 cos-card max-h-[620px] overflow-y-auto" aria-label="Career tracks list">
          <ul className="divide-y divide-[var(--border-hairline)]">
            {TECH_CAREERS_CATALOG.map((c) => {
              const isSelected = c.id === activeCareer.id;
              const isGoal = state.profile.targetRole.toLowerCase() === c.title.toLowerCase();
              const isCompared = compareIds.includes(c.id);

              return (
                <li
                  key={c.id}
                  className={`p-3 flex items-center justify-between gap-2 transition-colors ${
                    isSelected ? "bg-[var(--bg-stone)]" : "hover:bg-[var(--bg-stone)]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    aria-pressed={isSelected}
                    className="min-w-0 flex-1 text-left cursor-pointer rounded-sm p-1"
                  >
                    <span className="block text-xs text-[var(--text-secondary)]">{c.domain}</span>
                    <span className="block text-sm font-bold text-[var(--text-primary)] truncate">
                      {c.title}
                    </span>
                    {isGoal && (
                      <span className="block text-[11px] font-semibold text-[var(--text-sage)]">
                        Active Goal
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleCompare(c.id);
                      setShowCompare(true);
                    }}
                    aria-pressed={isCompared}
                    aria-label={`${isCompared ? "Remove" : "Add"} ${c.title} in comparison`}
                    className={`px-2 py-1 text-[11px] font-medium rounded border cursor-pointer shrink-0 ${
                      isCompared
                        ? "border-[var(--accent-terracotta)] text-[var(--text-terracotta)]"
                        : "border-[var(--border-hairline)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {isCompared ? "Comparing" : "+ Compare"}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <section className="lg:col-span-8 cos-card p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <p className="text-xs font-medium text-[var(--text-slate)]">{activeCareer.domain}</p>
              <h2 className="text-2xl font-bold text-[var(--text-primary)] mt-0.5">
                {activeCareer.title}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate("learning")}
                className="cos-btn-secondary px-3 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                View Roadmap
              </button>
              <button
                type="button"
                onClick={() => handleSetGoal(activeCareer.title, activeCareer.id)}
                disabled={
                  state.profile.targetRole.toLowerCase() === activeCareer.title.toLowerCase() ||
                  adopting === activeCareer.title
                }
                className="cos-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold disabled:opacity-55 cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {state.profile.targetRole.toLowerCase() === activeCareer.title.toLowerCase()
                  ? "Current Career Goal"
                  : adopting === activeCareer.title
                  ? "Updating..."
                  : "Set as My Career Goal"}
              </button>
            </div>
          </div>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {activeCareer.roleDescription}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="cos-surface p-4 space-y-1.5">
              <p className="font-bold text-[var(--text-primary)]">Required Skills</p>
              <p className="text-[var(--text-secondary)]">{activeCareer.requiredSkills.join(" · ")}</p>
            </div>
            <div className="cos-surface p-4 space-y-1.5">
              <p className="font-bold text-[var(--text-primary)]">Languages & Technologies</p>
              <p className="text-[var(--text-secondary)]">
                {activeCareer.languages.join(", ")} · {activeCareer.technologies.join(", ")}
              </p>
            </div>
            <div className="cos-surface p-4 space-y-1.5">
              <p className="font-bold text-[var(--text-primary)]">Learning Roadmap</p>
              <ol className="list-decimal pl-4 space-y-1 text-[var(--text-secondary)]">
                {activeCareer.learningRoadmap.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
            <div className="cos-surface p-4 space-y-1.5">
              <p className="font-bold text-[var(--text-primary)]">Beginner Project Ideas</p>
              <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                {activeCareer.beginnerProjectIdeas.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
            <div className="cos-surface p-4 space-y-1.5">
              <p className="font-bold text-[var(--text-primary)]">Portfolio Requirements</p>
              <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                {activeCareer.portfolioRequirements.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="cos-surface p-4 space-y-1.5">
              <p className="font-bold text-[var(--text-primary)]">Entry Roles & Interview Topics</p>
              <p className="text-[var(--text-primary)]">
                Roles: {activeCareer.entryLevelOpportunities.join(" · ")}
              </p>
              <p className="text-[var(--text-secondary)]">
                Interview Focus: {activeCareer.interviewTopics.join(" · ")}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleAiMatch}
            className="pt-4 border-t border-[var(--border-hairline)] space-y-3"
          >
            <div>
              <label
                htmlFor="explorer-reflection"
                className="text-sm font-bold text-[var(--text-primary)] block"
              >
                Ask AI to Rank Your Top Career Matches
              </label>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="explorer-reflection"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder="Tell CareerOS what subjects you enjoy (e.g. math, UI design, security, APIs)..."
                className="cos-input flex-1 px-3.5 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="cos-btn-secondary inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                {aiLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {aiLoading ? "Analyzing..." : "Recommend Matches"}
              </button>
            </div>

            {state.discoveryTracks.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {state.discoveryTracks.slice(0, 3).map((t) => (
                  <div key={t.id} className="cos-surface p-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between font-bold">
                      <span className="truncate">{t.roleTitle}</span>
                      <span className="font-mono text-[var(--text-sage)]">{t.fitScore}%</span>
                    </div>
                    <p className="text-[var(--text-secondary)] line-clamp-2">{t.whyItFits}</p>
                  </div>
                ))}
              </div>
            )}
          </form>
        </section>
      </div>
    </div>
  );
}
