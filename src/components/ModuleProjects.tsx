import { useCallback, useMemo, useState } from "react";
import { CheckSquare, ExternalLink, FolderGit2, Loader2, Plus, Square } from "lucide-react";
import { PROJECT_STARTER_TEMPLATES, type ProjectTemplate } from "../data/gamesAndAssessments";
import { api } from "../lib/api";
import { safeExternalUrl } from "../lib/careerMetrics";
import type { CareerGraphState, PortfolioProject } from "../types/career";
import { IsoModuleEmblem } from "./ArchAccents";
import { StructuredMarkdown } from "./StructuredMarkdown";

interface ModuleProjectsProps {
  state: CareerGraphState;
  onStateChange: (next: CareerGraphState) => void;
  onError: (msg: string) => void;
}

export function ModuleProjects({ state, onStateChange, onError }: ModuleProjectsProps) {
  const [levelFilter, setLevelFilter] = useState<"All" | "Beginner" | "Intermediate" | "Advanced">("All");
  const [trackFilter, setTrackFilter] = useState<"All" | "Frontend" | "Backend" | "Full-Stack">("All");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showAiReview, setShowAiReview] = useState(false);

  const [title, setTitle] = useState("");
  const [level, setLevel] = useState<"Beginner" | "Intermediate" | "Advanced">("Beginner");
  const [track, setTrack] = useState<"Frontend" | "Backend" | "Full-Stack">("Full-Stack");
  const [technologies, setTechnologies] = useState("React, TypeScript, Express");
  const [scopeSummary, setScopeSummary] = useState("");
  const [githubUrl, setGithubUrl] = useState("");

  const [aiMode, setAiMode] = useState<"scaffold" | "review">("scaffold");
  const [aiSkill, setAiSkill] = useState("REST APIs & Database CRUD");
  const [aiTitle, setAiTitle] = useState("");
  const [aiArch, setAiArch] = useState("");
  const [aiMetrics, setAiMetrics] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [repoDrafts, setRepoDrafts] = useState<Record<string, string>>({});

  const filtered = useMemo(
    () =>
      state.projects.filter((p) => {
        const lOk = levelFilter === "All" || p.level === levelFilter;
        const tOk = trackFilter === "All" || p.track === trackFilter;
        return lOk && tOk;
      }),
    [state.projects, levelFilter, trackFilter]
  );

  const handleAddTemplate = useCallback(
    async (tpl: ProjectTemplate) => {
      try {
        const next = await api.post<CareerGraphState>("/api/projects/create", {
          title: tpl.title,
          level: tpl.level,
          track: tpl.track,
          targetSkill: tpl.targetSkill,
          technologies: tpl.technologies,
          scopeSummary: tpl.scopeSummary,
          architectureNotes: tpl.architectureNotes,
          features: tpl.features,
          learningObjectives: tpl.learningObjectives,
          checklistSteps: tpl.checklistSteps,
          status: "in_progress",
        });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not add template project");
      }
    },
    [onStateChange, onError]
  );

  const handleCreateCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = githubUrl.trim();
    if (trimmedUrl && !safeExternalUrl(trimmedUrl)) {
      onError("Please enter a valid https:// GitHub URL or leave the field blank.");
      return;
    }
    try {
      const next = await api.post<CareerGraphState>("/api/projects/create", {
        title: title.trim(),
        level,
        track,
        targetSkill: track,
        technologies: technologies.split(",").map((s) => s.trim()).filter(Boolean),
        scopeSummary: scopeSummary.trim(),
        githubUrl: trimmedUrl,
        status: "in_progress",
      });
      onStateChange(next);
      setTitle("");
      setScopeSummary("");
      setGithubUrl("");
      setShowAddForm(false);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not create project");
    }
  };

  const handleToggleStep = useCallback(
    async (projectId: string, stepId: string) => {
      try {
        const next = await api.post<CareerGraphState>("/api/projects/toggle-step", {
          projectId,
          stepId,
        });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not update checklist");
      }
    },
    [onStateChange, onError]
  );

  const handleUpdateMeta = useCallback(
    async (
      projectId: string,
      patch: { githubUrl?: string; status?: PortfolioProject["status"] }
    ) => {
      if (patch.githubUrl !== undefined && patch.githubUrl.trim() && !safeExternalUrl(patch.githubUrl)) {
        onError("Repository URL must start with http:// or https://");
        return;
      }
      try {
        const next = await api.post<CareerGraphState>("/api/projects/update", {
          projectId,
          ...patch,
        });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not update project details");
      }
    },
    [onStateChange, onError]
  );

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiLoading(true);
    try {
      const res = await api.post<{ project: PortfolioProject; state: CareerGraphState }>(
        "/api/ai/project-lab",
        {
          mode: aiMode,
          targetSkill: aiSkill,
          projectTitle: aiTitle,
          architectureSummary: aiArch,
          impactNotes: aiMetrics,
        }
      );
      onStateChange(res.state);
      setShowAiReview(false);
      setAiTitle("");
      setAiArch("");
      setAiMetrics("");
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not run AI Project Lab");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <IsoModuleEmblem module="projects" className="w-10 h-10 shrink-0 hidden sm:block" />
          <div className="space-y-1">
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              Practical Build Workspace · {state.projects.length} Active &amp; Completed Projects
            </p>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">Project Lab</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Build beginner to advanced projects step-by-step, track completion checklists, save GitHub URLs, and extract STAR resume bullets.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            aria-expanded={showAddForm}
            onClick={() => {
              setShowAddForm((prev) => !prev);
              setShowAiReview(false);
            }}
            className="cos-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Custom Project
          </button>
          <button
            type="button"
            aria-expanded={showAiReview}
            onClick={() => {
              setShowAiReview((prev) => !prev);
              setShowAddForm(false);
            }}
            className="cos-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <FolderGit2 className="w-4 h-4" aria-hidden="true" />
            AI Spec &amp; STAR Review
          </button>
        </div>
      </section>

      {showAddForm && (
        <section className="cos-card p-6">
          <h2 className="text-base font-bold mb-4">Add Your Own Project</h2>
          <form onSubmit={handleCreateCustom} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="proj-title" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Project Title
              </label>
              <input
                id="proj-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                placeholder="e.g., Campus Expense Tracker"
                className="cos-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="proj-level" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Level
              </label>
              <select
                id="proj-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as typeof level)}
                className="cos-input w-full px-3 py-2 text-sm"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label htmlFor="proj-track" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Track
              </label>
              <select
                id="proj-track"
                value={track}
                onChange={(e) => setTrack(e.target.value as typeof track)}
                className="cos-input w-full px-3 py-2 text-sm"
              >
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="Full-Stack">Full-Stack</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="proj-desc" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Description
              </label>
              <input
                id="proj-desc"
                value={scopeSummary}
                onChange={(e) => setScopeSummary(e.target.value)}
                required
                placeholder="What problem does this project solve?"
                className="cos-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="proj-tech" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Technologies (comma-separated)
              </label>
              <input
                id="proj-tech"
                value={technologies}
                onChange={(e) => setTechnologies(e.target.value)}
                className="cos-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="proj-url" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                GitHub Repo URL (optional)
              </label>
              <input
                id="proj-url"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username/repo"
                className="cos-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="cos-btn-secondary px-4 py-2 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button type="submit" className="cos-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer">
                Create Project
              </button>
            </div>
          </form>
        </section>
      )}

      {showAiReview && (
        <section className="cos-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold">Gemini Project Architect &amp; STAR Extractor</h2>
            <div className="flex p-1 bg-[var(--bg-stone)] rounded-md border border-[var(--border-hairline)]">
              <button
                type="button"
                aria-pressed={aiMode === "scaffold"}
                onClick={() => setAiMode("scaffold")}
                className={`px-3 py-1 text-xs font-semibold rounded-sm cursor-pointer ${
                  aiMode === "scaffold" ? "bg-[var(--bg-surface)] text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                }`}
              >
                Generate Idea &amp; Spec
              </button>
              <button
                type="button"
                aria-pressed={aiMode === "review"}
                onClick={() => setAiMode("review")}
                className={`px-3 py-1 text-xs font-semibold rounded-sm cursor-pointer ${
                  aiMode === "review" ? "bg-[var(--bg-surface)] text-[var(--text-primary)]" : "text-[var(--text-secondary)]"
                }`}
              >
                Review Build &amp; Extract STAR
              </button>
            </div>
          </div>

          <form onSubmit={handleAiSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ai-proj-skill" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Target Skill
                </label>
                <input
                  id="ai-proj-skill"
                  value={aiSkill}
                  onChange={(e) => setAiSkill(e.target.value)}
                  required
                  className="cos-input w-full px-3 py-2 text-sm"
                />
              </div>
              {aiMode === "review" && (
                <div>
                  <label htmlFor="ai-proj-title" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Project Title
                  </label>
                  <input
                    id="ai-proj-title"
                    value={aiTitle}
                    onChange={(e) => setAiTitle(e.target.value)}
                    required
                    className="cos-input w-full px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>
            {aiMode === "review" && (
              <>
                <div>
                  <label htmlFor="ai-proj-arch" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Architecture Summary
                  </label>
                  <textarea
                    id="ai-proj-arch"
                    rows={2}
                    value={aiArch}
                    onChange={(e) => setAiArch(e.target.value)}
                    required
                    placeholder="Describe what you built and the stack used..."
                    className="cos-input w-full px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ai-proj-metrics" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Measured Outcomes (optional)
                  </label>
                  <input
                    id="ai-proj-metrics"
                    value={aiMetrics}
                    onChange={(e) => setAiMetrics(e.target.value)}
                    placeholder="Measured outcomes (optional)"
                    className="cos-input w-full px-3 py-2 text-sm"
                  />
                </div>
              </>
            )}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={aiLoading}
                className="cos-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
              >
                {aiLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                {aiLoading ? "Generating..." : aiMode === "scaffold" ? "Generate Project Spec" : "Extract STAR Bullet"}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter projects by difficulty">
          {(["All", "Beginner", "Intermediate", "Advanced"] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              aria-pressed={levelFilter === lv}
              onClick={() => setLevelFilter(lv)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                levelFilter === lv
                  ? "bg-[var(--accent-navy)] text-[#F5F3ED] border-transparent"
                  : "cos-btn-secondary"
              }`}
            >
              {lv}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter projects by track">
          {(["All", "Frontend", "Backend", "Full-Stack"] as const).map((tr) => (
            <button
              key={tr}
              type="button"
              aria-pressed={trackFilter === tr}
              onClick={() => setTrackFilter(tr)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                trackFilter === tr
                  ? "border-[var(--accent-terracotta)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-semibold"
                  : "cos-btn-secondary"
              }`}
            >
              {tr}
            </button>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filtered.map((project) => {
          const doneCount = project.checklist.filter((c) => c.done).length;
          const draftRepo = repoDrafts[project.id] ?? project.githubUrl ?? "";
          const validRepoUrl = safeExternalUrl(project.githubUrl);
          return (
            <article key={project.id} className="cos-card p-6 space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {project.level} · {project.track} · {project.targetSkill}
                  </p>
                  <h2 className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
                    {project.title}
                  </h2>
                </div>
                <select
                  aria-label={`Project status for ${project.title}`}
                  value={project.status}
                  onChange={(e) =>
                    handleUpdateMeta(project.id, {
                      status: e.target.value as PortfolioProject["status"],
                    })
                  }
                  className="cos-input text-xs px-2.5 py-1.5 cursor-pointer"
                >
                  <option value="planned">Planned</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="reviewed">Reviewed</option>
                </select>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {project.scopeSummary}
              </p>

              <p className="text-xs font-medium text-[var(--text-primary)]">
                Stack: {project.technologies.join(" · ")}
              </p>

              {project.checklist.length > 0 && (
                <div className="cos-surface p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Development Roadmap &amp; Checklist
                    </span>
                    <span className="font-mono tabular-nums text-[var(--text-secondary)]">
                      {doneCount}/{project.checklist.length}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {project.checklist.map((step) => (
                      <button
                        key={step.id}
                        type="button"
                        aria-pressed={step.done}
                        onClick={() => handleToggleStep(project.id, step.id)}
                        className="w-full flex items-center gap-2 text-left text-xs cursor-pointer"
                      >
                        {step.done ? (
                          <CheckSquare className="w-4 h-4 text-[var(--text-sage)] shrink-0" aria-hidden="true" />
                        ) : (
                          <Square className="w-4 h-4 text-[var(--text-secondary)] shrink-0" aria-hidden="true" />
                        )}
                        <span
                          className={
                            step.done
                              ? "line-through text-[var(--text-secondary)]"
                              : "text-[var(--text-primary)]"
                          }
                        >
                          {step.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <input
                  aria-label={`GitHub repository URL for ${project.title}`}
                  value={draftRepo}
                  onChange={(e) =>
                    setRepoDrafts((prev) => ({ ...prev, [project.id]: e.target.value }))
                  }
                  placeholder="https://github.com/username/project-repo"
                  className="cos-input flex-1 px-3 py-1.5 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => handleUpdateMeta(project.id, { githubUrl: draftRepo })}
                  className="cos-btn-secondary px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Save Repo
                </button>
                {validRepoUrl && (
                  <a
                    href={validRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    aria-label={`Open ${project.title} repository in new tab`}
                    title="Open repository"
                  >
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
              </div>

              {project.architectureNotes && (
                <div className="cos-surface p-3.5 space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">Architecture</p>
                  <StructuredMarkdown content={project.architectureNotes} className="text-xs" />
                </div>
              )}

              {project.aiFeedback && (
                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5">
                  <StructuredMarkdown content={project.aiFeedback} className="text-xs" />
                </div>
              )}

              {project.starBullets.length > 0 && (
                <div className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--text-sage)]">
                    Resume STAR Highlight
                  </p>
                  <StructuredMarkdown
                    content={`- ${project.starBullets[0].resumeBullet}`}
                    className="text-xs"
                  />
                </div>
              )}
            </article>
          );
        })}
      </section>

      <section className="cos-card p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-[var(--text-primary)]">
            Guided Project Starter Blueprints
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Start a structured project with pre-built features, learning objectives, and checklists.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PROJECT_STARTER_TEMPLATES.map((tpl) => {
            const exists = state.projects.some(
              (p) => p.title.toLowerCase() === tpl.title.toLowerCase()
            );
            return (
              <div
                key={tpl.title}
                className="cos-surface p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <p className="text-xs text-[var(--text-slate)] font-medium">
                    {tpl.level} · {tpl.track}
                  </p>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{tpl.title}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{tpl.scopeSummary}</p>
                  <p className="text-xs font-mono text-[var(--text-primary)]">
                    {tpl.technologies.join(" · ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAddTemplate(tpl)}
                  disabled={exists}
                  className="cos-btn-primary w-full py-2 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {exists ? "Added to Lab" : "Start Project"}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
