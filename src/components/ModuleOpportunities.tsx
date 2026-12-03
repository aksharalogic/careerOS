import { useState } from "react";
import {
  Bookmark,
  Briefcase,
  Calendar,
  Loader2,
  MapPin,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { api } from "../lib/api";
import type {
  CareerGraphState,
  OpportunityApplicationStatus,
  OpportunityCategory,
  OpportunityItem,
} from "../types/career";

interface ModuleOpportunitiesProps {
  state: CareerGraphState;
  onStateChange: (next: CareerGraphState) => void;
  onError: (msg: string) => void;
}

const CATEGORIES: OpportunityCategory[] = [
  "Internship",
  "Entry-Level Job",
  "Hackathon",
  "Coding Competition",
  "Scholarship",
  "Technical Event",
  "Learning Opportunity",
];

const APPLICATION_STATUSES: OpportunityApplicationStatus[] = [
  "Not Applied",
  "Saved",
  "Applied",
  "Interviewing",
  "Offer",
];

export function ModuleOpportunities({
  state,
  onStateChange,
  onError,
}: ModuleOpportunitiesProps) {
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [ranking, setRanking] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [adding, setAdding] = useState(false);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [category, setCategory] = useState<OpportunityCategory>("Internship");
  const [location, setLocation] = useState("Remote");
  const [deadline, setDeadline] = useState("Rolling");
  const [description, setDescription] = useState("");
  const [skillsCsv, setSkillsCsv] = useState("");

  const handleToggleSave = async (opp: OpportunityItem) => {
    setUpdatingId(opp.id);
    try {
      const next = await api.post<CareerGraphState>("/api/opportunities/update", {
        opportunityId: opp.id,
        saved: !opp.saved,
      });
      onStateChange(next);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not update saved state");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusChange = async (
    oppId: string,
    applicationStatus: OpportunityApplicationStatus
  ) => {
    setUpdatingId(oppId);
    try {
      const next = await api.post<CareerGraphState>("/api/opportunities/update", {
        opportunityId: oppId,
        applicationStatus,
        saved: applicationStatus !== "Not Applied" ? true : undefined,
      });
      onStateChange(next);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not update application status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAddOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) {
      onError("Please enter both an organization/company and a title/role.");
      return;
    }
    setAdding(true);
    try {
      const next = await api.post<CareerGraphState>("/api/opportunities/add", {
        company: company.trim(),
        role: role.trim(),
        category,
        location: location.trim() || "Remote",
        deadline: deadline.trim() || "Rolling",
        description: description.trim(),
        requiredSkills: skillsCsv
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      onStateChange(next);
      setCompany("");
      setRole("");
      setDescription("");
      setSkillsCsv("");
      setShowAddForm(false);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not add opportunity");
    } finally {
      setAdding(false);
    }
  };

  const handleAiRank = async () => {
    setRanking(true);
    try {
      const res = await api.post<{ opportunities: OpportunityItem[]; state: CareerGraphState }>(
        "/api/ai/match-opportunities"
      );
      onStateChange(res.state);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not rank opportunities");
    } finally {
      setRanking(false);
    }
  };

  const filtered = state.opportunities.filter((opp) => {
    if (savedOnly && !opp.saved) return false;
    if (filterCategory !== "All" && opp.category !== filterCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${opp.company} ${opp.role} ${opp.category} ${opp.requiredSkills.join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const savedCount = state.opportunities.filter((o) => o.saved).length;
  const appliedCount = state.opportunities.filter(
    (o) => o.applicationStatus === "Applied" || o.applicationStatus === "Interviewing" || o.applicationStatus === "Offer"
  ).length;

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[var(--text-secondary)]">
            {state.opportunities.length} Listings · {savedCount} Saved · {appliedCount} Active Applications
          </p>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Opportunity Hub</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Explore sample internships, hackathons, scholarships, and competitions, or add real listings you find to track applications and AI skill fit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="cos-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {showAddForm ? "Close Form" : "Add Opportunity"}
          </button>
          <button
            onClick={handleAiRank}
            disabled={ranking}
            className="cos-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
          >
            {ranking ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {ranking ? "Scoring Fit..." : "Re-score Fit with AI"}
          </button>
        </div>
      </section>

      {showAddForm && (
        <form onSubmit={handleAddOpportunity} className="cos-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Add Your Own Opportunity
            </h2>
            <span className="text-xs text-[var(--accent-sage)] font-medium">
              Tagged as User Added
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Company / Organizer
              </label>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., Smart India Hackathon"
                className="cos-input w-full px-3 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Role / Program Title
              </label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Software Engineering Intern"
                className="cos-input w-full px-3 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as OpportunityCategory)}
                className="cos-input w-full px-3 py-2 text-xs"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Location / Mode
              </label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Remote / Bengaluru"
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Deadline
              </label>
              <input
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="e.g., May 30, 2026"
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Required Skills (comma-separated)
              </label>
              <input
                value={skillsCsv}
                onChange={(e) => setSkillsCsv(e.target.value)}
                placeholder="React, TypeScript, SQL"
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Description / Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste short requirements, eligibility, or link notes..."
              className="cos-input w-full px-3 py-2 text-xs"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="cos-btn-secondary px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adding}
              className="cos-btn-primary px-4 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
            >
              {adding ? "Saving..." : "Save to Opportunity Hub"}
            </button>
          </div>
        </form>
      )}

      {/* Filter Toolbar */}
      <section className="cos-card p-4 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by role, organizer, or skill..."
              className="cos-input w-full pl-9 pr-3 py-2 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-primary)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={savedOnly}
              onChange={(e) => setSavedOnly(e.target.checked)}
              className="accent-[var(--accent-navy)]"
            />
            Show Saved Only ({savedCount})
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["All", ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                filterCategory === cat
                  ? "bg-[var(--accent-navy)] text-[#F5F3ED] border-[var(--accent-navy)]"
                  : "bg-[var(--bg-stone)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Opportunity Cards */}
      {filtered.length === 0 ? (
        <div className="cos-card p-8 text-center space-y-2">
          <Briefcase className="w-6 h-6 mx-auto text-[var(--text-secondary)]" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No matching opportunities
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Clear your search or category filter, or add your own listing above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((opp) => (
            <article key={opp.id} className="cos-card p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-semibold text-[var(--accent-terracotta)]">
                        {opp.category}
                      </span>
                      <span className="text-[var(--border-hairline)]">·</span>
                      <span
                        className={`px-2 py-0.5 rounded border font-medium ${
                          opp.sourceType === "User Added"
                            ? "border-[var(--accent-sage)] text-[var(--accent-sage)]"
                            : "border-[var(--border-hairline)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {opp.sourceType}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-[var(--text-primary)] mt-1">
                      {opp.role}
                    </h2>
                    <p className="text-xs font-medium text-[var(--text-secondary)]">
                      {opp.company}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {opp.matchScore !== null && (
                      <div className="cos-surface px-2.5 py-1 text-right">
                        <span className="block text-[10px] text-[var(--text-secondary)]">
                          Fit Score
                        </span>
                        <span className="text-xs font-bold font-mono tabular-nums text-[var(--accent-sage)]">
                          {opp.matchScore}%
                        </span>
                      </div>
                    )}
                    <button
                      onClick={() => handleToggleSave(opp)}
                      disabled={updatingId === opp.id}
                      aria-label={opp.saved ? "Remove from saved" : "Save opportunity"}
                      className={`p-2 rounded-md border transition-colors cursor-pointer ${
                        opp.saved
                          ? "bg-[var(--bg-stone)] border-[var(--accent-terracotta)] text-[var(--accent-terracotta)]"
                          : "border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={opp.saved ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {opp.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {opp.deadline}
                  </span>
                </div>

                {opp.description && (
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {opp.description}
                  </p>
                )}

                {opp.requiredSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {opp.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 text-[11px] bg-[var(--bg-stone)] border border-[var(--border-hairline)] rounded text-[var(--text-primary)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {opp.matchRationale && (
                  <div className="cos-surface p-3 text-xs space-y-1">
                    <p className="text-[var(--text-primary)]">{opp.matchRationale}</p>
                    {opp.missingPrerequisites.length > 0 && (
                      <p className="text-[var(--accent-terracotta)]">
                        Skill gap to close: {opp.missingPrerequisites.join(", ")}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Application Status
                </label>
                <select
                  value={opp.applicationStatus}
                  disabled={updatingId === opp.id}
                  onChange={(e) =>
                    handleStatusChange(
                      opp.id,
                      e.target.value as OpportunityApplicationStatus
                    )
                  }
                  className="cos-input px-3 py-1.5 text-xs font-medium cursor-pointer"
                >
                  {APPLICATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
