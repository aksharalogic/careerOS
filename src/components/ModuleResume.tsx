import { useCallback, useEffect, useState } from "react";
import { Check, Copy, FileText, Loader2, Printer, Save } from "lucide-react";
import { api } from "../lib/api";
import type { CareerGraphState, ResumeVersion } from "../types/career";
import { IsoModuleEmblem } from "./ArchAccents";
import { StructuredMarkdown } from "./StructuredMarkdown";

interface ModuleResumeProps {
  state: CareerGraphState;
  onStateChange: (next: CareerGraphState) => void;
  onError: (msg: string) => void;
}

export function ModuleResume({ state, onStateChange, onError }: ModuleResumeProps) {
  const [targetCompanyRole, setTargetCompanyRole] = useState(state.resume.targetCompanyRole);
  const [jobDescription, setJobDescription] = useState(
    state.opportunities[0]?.description ||
      "Build responsive React & TypeScript interfaces, Express REST APIs, and relational SQL queries."
  );
  const [template, setTemplate] = useState<"classic" | "modern" | "ats">(
    state.resume.template || "classic"
  );
  const [summaryDraft, setSummaryDraft] = useState(state.resume.tailoredSummary);
  const [skillsText, setSkillsText] = useState(state.resume.technicalSkills.join(", "));
  const [certsText, setCertsText] = useState(state.resume.certifications.join("\n"));
  const [achievementsText, setAchievementsText] = useState(state.resume.achievements.join("\n"));

  const [saving, setSaving] = useState(false);
  const [tailoring, setTailoring] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTargetCompanyRole(state.resume.targetCompanyRole);
    setTemplate(state.resume.template || "classic");
    setSummaryDraft(state.resume.tailoredSummary);
    setSkillsText(state.resume.technicalSkills.join(", "));
    setCertsText(state.resume.certifications.join("\n"));
    setAchievementsText(state.resume.achievements.join("\n"));
  }, [state.resume]);

  const handleSaveDetails = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        const next = await api.post<CareerGraphState>("/api/resume/save", {
          template,
          targetCompanyRole,
          tailoredSummary: summaryDraft,
          technicalSkills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
          certifications: certsText.split("\n").map((s) => s.trim()).filter(Boolean),
          achievements: achievementsText.split("\n").map((s) => s.trim()).filter(Boolean),
        });
        onStateChange(next);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not save resume fields");
      } finally {
        setSaving(false);
      }
    },
    [template, targetCompanyRole, summaryDraft, skillsText, certsText, achievementsText, onStateChange, onError]
  );

  const handleAiFeedback = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setTailoring(true);
      try {
        const res = await api.post<{ resume: ResumeVersion; state: CareerGraphState }>(
          "/api/ai/resume-tailor",
          { targetCompanyRole, jobDescription }
        );
        onStateChange(res.state);
        setSummaryDraft(res.resume.tailoredSummary);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Could not analyze resume against JD");
      } finally {
        setTailoring(false);
      }
    },
    [targetCompanyRole, jobDescription, onStateChange, onError]
  );

  const handleCopy = useCallback(async () => {
    const text = `${state.profile.name} — ${state.resume.targetCompanyRole}\n${state.profile.email} | ${state.profile.location}\n\nSUMMARY\n${
      state.resume.tailoredSummary
    }\n\nSKILLS\n${state.resume.technicalSkills.join(", ")}\n\nPROJECTS & EXPERIENCE\n${state.resume.selectedBullets
      .map((b) => `• ${b.bullet}`)
      .join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onError("Clipboard access was blocked by the browser. Use Export PDF or copy directly from the preview.");
    }
  }, [state.profile, state.resume, onError]);

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="flex items-start gap-4">
          <IsoModuleEmblem module="resume" className="w-10 h-10 shrink-0 hidden sm:block" />
          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              3 Printable Templates · Grounded in Project Lab &amp; Profile
            </p>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] mt-1">Resume Studio</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Edit your education, skills, certifications, and achievements, switch templates, export PDF, or run Gemini JD relevance analysis.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            role="group"
            aria-label="Resume template selector"
            className="flex p-1 bg-[var(--bg-stone)] border border-[var(--border-hairline)] rounded-md"
          >
            {(["classic", "modern", "ats"] as const).map((tpl) => (
              <button
                key={tpl}
                type="button"
                aria-pressed={template === tpl}
                onClick={() => setTemplate(tpl)}
                className={`px-3 py-1 text-xs font-semibold rounded-sm capitalize cursor-pointer ${
                  template === tpl
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                {tpl}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="cos-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Export PDF
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-5 no-print">
          <form onSubmit={handleSaveDetails} className="cos-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">Edit Resume Content</h2>
            <div>
              <label htmlFor="res-role" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Target Role Heading
              </label>
              <input
                id="res-role"
                value={targetCompanyRole}
                onChange={(e) => setTargetCompanyRole(e.target.value)}
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="res-summary" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Summary
              </label>
              <textarea
                id="res-summary"
                rows={3}
                value={summaryDraft}
                onChange={(e) => setSummaryDraft(e.target.value)}
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="res-skills" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Technical Skills (comma-separated)
              </label>
              <input
                id="res-skills"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="res-certs" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Certifications (one per line)
              </label>
              <textarea
                id="res-certs"
                rows={2}
                value={certsText}
                onChange={(e) => setCertsText(e.target.value)}
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label htmlFor="res-ach" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Achievements (one per line)
              </label>
              <textarea
                id="res-ach"
                rows={2}
                value={achievementsText}
                onChange={(e) => setAchievementsText(e.target.value)}
                className="cos-input w-full px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="cos-btn-secondary w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              {saving ? "Saving..." : "Save Resume Changes"}
            </button>
          </form>

          <form onSubmit={handleAiFeedback} className="cos-card p-5 space-y-3">
            <label htmlFor="res-jd" className="block text-sm font-bold text-[var(--text-primary)]">
              AI Resume Feedback &amp; JD Relevance
            </label>
            <textarea
              id="res-jd"
              rows={3}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste target internship or job description..."
              className="cos-input w-full px-3 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={tailoring}
              className="cos-btn-primary w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold disabled:opacity-60 cursor-pointer"
            >
              {tailoring ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {tailoring ? "Analyzing Relevance..." : "Run AI JD Match & Feedback"}
            </button>

            <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5 text-xs">
              <div className="overflow-x-auto rounded-md border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-stone)]">
                      <th className="py-1.5 px-3 font-semibold text-[var(--text-primary)] w-24">
                        ATS Audit
                      </th>
                      <th className="py-1.5 px-3 font-semibold text-[var(--text-primary)]">
                        Keywords
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-hairline)]">
                    <tr>
                      <td className="py-2 px-3 font-semibold text-[var(--text-sage)] align-top">
                        Matched
                      </td>
                      <td className="py-2 px-3 text-[var(--text-primary)] align-top">
                        {state.resume.atsKeywordsMatched.join(" · ") || "—"}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-[var(--text-terracotta)] align-top">
                        Missing
                      </td>
                      <td className="py-2 px-3 text-[var(--text-secondary)] align-top">
                        {state.resume.atsKeywordsMissing.join(" · ") || "Full match"}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <StructuredMarkdown content={state.resume.truthfulnessCheck} className="text-xs" />
            </div>
          </form>
        </div>

        <section className="lg:col-span-7 cos-card print-only-sheet p-7 sm:p-9 space-y-5" aria-label="Resume preview">
          <div className="flex items-start justify-between gap-4 border-b-2 border-[var(--text-primary)] pb-4">
            <div>
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                {state.profile.name}
              </h2>
              <p className="text-sm font-medium text-[var(--text-terracotta)]">
                {targetCompanyRole}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {state.profile.email} · {state.profile.phone} · {state.profile.location}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="cos-btn-secondary no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[var(--text-sage)]" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <div className={template === "modern" ? "grid grid-cols-1 sm:grid-cols-12 gap-5" : "space-y-4"}>
            <div className={template === "modern" ? "sm:col-span-4 space-y-4" : "space-y-4"}>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Education
                </h3>
                {state.resume.education.map((ed, i) => (
                  <div key={i} className="text-xs space-y-0.5">
                    <p className="font-bold text-[var(--text-primary)]">{ed.degree}</p>
                    <p className="text-[var(--text-secondary)]">
                      {ed.institution} · {ed.period} · CGPA {ed.cgpa}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Technical Skills
                </h3>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                  {state.resume.technicalSkills.join(" · ")}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Certifications
                </h3>
                <ul className="list-disc pl-4 text-xs text-[var(--text-secondary)] space-y-0.5">
                  {state.resume.certifications.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className={template === "modern" ? "sm:col-span-8 space-y-4" : "space-y-4"}>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Summary
                </h3>
                <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                  {state.resume.tailoredSummary}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Projects &amp; Engineering Highlights
                </h3>
                <ul className="list-disc pl-4 space-y-2 text-xs text-[var(--text-primary)]">
                  {state.resume.selectedBullets.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item.bullet}
                    </li>
                  ))}
                </ul>
              </div>

              {state.resume.experiences.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                    Experience
                  </h3>
                  {state.resume.experiences.map((exp) => (
                    <div key={exp.id} className="text-xs space-y-1">
                      <p className="font-bold text-[var(--text-primary)]">
                        {exp.role} · {exp.organization} ({exp.period})
                      </p>
                      <ul className="list-disc pl-4 text-[var(--text-secondary)] space-y-0.5">
                        {exp.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Achievements
                </h3>
                <ul className="list-disc pl-4 text-xs text-[var(--text-secondary)] space-y-0.5">
                  {state.resume.achievements.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
