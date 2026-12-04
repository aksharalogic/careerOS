import { useMemo } from "react";
import {
  Award,
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  Linkedin,
  Settings,
} from "lucide-react";
import { safeExternalUrl } from "../lib/careerMetrics";
import type { CareerGraphState, ModuleId } from "../types/career";
import { SubtleArchCornerAccent } from "./ArchAccents";

interface ModulePortfolioProps {
  state: CareerGraphState;
  onNavigate: (id: ModuleId) => void;
}

export function ModulePortfolio({ state, onNavigate }: ModulePortfolioProps) {
  const { profile, projects, skills, resume, arenaProgress, gameProgress } = state;

  const { verifiedSkills, developingSkills, completedProjects } = useMemo(
    () => ({
      verifiedSkills: skills.filter((s) => s.status === "verified"),
      developingSkills: skills.filter((s) => s.status === "developing"),
      completedProjects: projects.filter(
        (p) => p.status === "completed" || p.status === "reviewed"
      ),
    }),
    [skills, projects]
  );

  const githubHref = safeExternalUrl(profile.githubUrl);
  const linkedinHref = safeExternalUrl(profile.linkedinUrl);

  return (
    <div className="space-y-6">
      <section className="cos-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
            <span className="text-[var(--text-terracotta)] font-semibold">
              {profile.major}
            </span>
            <span aria-hidden="true">·</span>
            <span>{profile.university}</span>
            <span aria-hidden="true">·</span>
            <span>Class of {profile.graduationYear}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {profile.name}
          </h1>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {profile.portfolioHeadline || `${profile.targetRole} Track · ${profile.learningLevel}`}
          </p>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {resume.tailoredSummary}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {githubHref && (
              <a
                href={githubHref}
                target="_blank"
                rel="noreferrer"
                className="cos-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <Github className="w-3.5 h-3.5" aria-hidden="true" />
                GitHub
                <ExternalLink className="w-3 h-3 opacity-60" aria-hidden="true" />
              </a>
            )}
            {linkedinHref && (
              <a
                href={linkedinHref}
                target="_blank"
                rel="noreferrer"
                className="cos-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold"
              >
                <Linkedin className="w-3.5 h-3.5" aria-hidden="true" />
                LinkedIn
                <ExternalLink className="w-3 h-3 opacity-60" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={() => onNavigate("resume")}
              className="cos-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              Open Resume
            </button>
            <button
              type="button"
              onClick={() => onNavigate("settings")}
              className="cos-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              Edit Profile
            </button>
          </div>
        </div>

        <SubtleArchCornerAccent />
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cos-card p-4">
          <p className="text-xs text-[var(--text-secondary)]">Active &amp; Shipped Projects</p>
          <p className="text-2xl font-bold tabular-nums mt-1 text-[var(--text-primary)]">
            {projects.length}
          </p>
          <p className="text-[11px] text-[var(--text-sage)] mt-0.5">
            {completedProjects.length} completed
          </p>
        </div>
        <div className="cos-card p-4">
          <p className="text-xs text-[var(--text-secondary)]">Verified Skills</p>
          <p className="text-2xl font-bold tabular-nums mt-1 text-[var(--text-primary)]">
            {verifiedSkills.length}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
            {developingSkills.length} developing
          </p>
        </div>
        <div className="cos-card p-4">
          <p className="text-xs text-[var(--text-secondary)]">Coding Arena Solved</p>
          <p className="text-2xl font-bold tabular-nums mt-1 text-[var(--text-primary)]">
            {arenaProgress.solvedProblemIds.length}
          </p>
          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
            {arenaProgress.submissions.length} total runs
          </p>
        </div>
        <div className="cos-card p-4">
          <p className="text-xs text-[var(--text-secondary)]">Badges Earned</p>
          <p className="text-2xl font-bold tabular-nums mt-1 text-[var(--text-primary)]">
            {gameProgress.earnedBadges.length}
          </p>
          <p className="text-[11px] text-[var(--text-terracotta)] mt-0.5">
            Level {gameProgress.level} · {gameProgress.points} XP
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Engineering Projects
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Synced live from your Project Lab milestones and GitHub links.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("projects")}
            className="cos-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer"
          >
            <FolderGit2 className="w-3.5 h-3.5" aria-hidden="true" />
            Manage Projects
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((proj) => {
            const doneSteps = proj.checklist.filter((c) => c.done).length;
            const projRepo = safeExternalUrl(proj.githubUrl);
            const projDemo = safeExternalUrl(proj.liveDemoUrl);
            return (
              <article key={proj.id} className="cos-card p-5 space-y-3 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--text-slate)]">
                      {proj.level} · {proj.track}
                    </span>
                    <span className="capitalize px-2 py-0.5 rounded bg-[var(--bg-stone)] border border-[var(--border-hairline)] text-[11px] font-medium text-[var(--text-primary)]">
                      {proj.status.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {proj.scopeSummary}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {proj.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2 py-0.5 text-[11px] rounded bg-[var(--bg-stone)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  {proj.starBullets.length > 0 && (
                    <div className="cos-surface p-3 text-xs text-[var(--text-primary)] space-y-1">
                      <p className="font-semibold text-[var(--text-secondary)]">
                        Portfolio Impact Bullet
                      </p>
                      <p className="leading-relaxed">{proj.starBullets[0].resumeBullet}</p>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)] tabular-nums">
                    Checklist: {doneSteps}/{proj.checklist.length} steps
                  </span>
                  <div className="flex items-center gap-3">
                    {projRepo && (
                      <a
                        href={projRepo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--text-terracotta)] hover:underline"
                      >
                        <Github className="w-3.5 h-3.5" aria-hidden="true" />
                        Repository
                      </a>
                    )}
                    {projDemo && (
                      <a
                        href={projDemo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--text-sage)] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 cos-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Verified &amp; Developing Skills
            </h2>
            <button
              type="button"
              onClick={() => onNavigate("assessment")}
              className="text-xs font-semibold text-[var(--text-terracotta)] hover:underline cursor-pointer"
            >
              Take Assessment →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {skills.map((skill) => (
              <div key={skill.id} className="cos-surface p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)]">
                    {skill.name}
                  </span>
                  <span
                    className={`text-[11px] font-semibold capitalize ${
                      skill.status === "verified"
                        ? "text-[var(--text-sage)]"
                        : skill.status === "developing"
                        ? "text-[var(--text-slate)]"
                        : "text-[var(--text-terracotta)]"
                    }`}
                  >
                    {skill.status}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  {skill.evidence}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 cos-card p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)] mb-2">
              Certifications
            </h2>
            {resume.certifications.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Add certifications in Resume Studio to showcase them here.
              </p>
            ) : (
              <ul className="space-y-2 text-xs">
                {resume.certifications.map((cert, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-[var(--text-primary)]">
                    <CheckCircle2 className="w-4 h-4 text-[var(--text-sage)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{cert}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)]">
            <h2 className="text-base font-bold text-[var(--text-primary)] mb-2">
              Achievements &amp; Badges
            </h2>
            <ul className="space-y-2 text-xs mb-3">
              {resume.achievements.map((ach, idx) => (
                <li key={idx} className="flex items-start gap-2 text-[var(--text-primary)]">
                  <Award className="w-4 h-4 text-[var(--text-terracotta)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{ach}</span>
                </li>
              ))}
            </ul>
            {gameProgress.earnedBadges.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {gameProgress.earnedBadges.map((badge) => (
                  <span
                    key={badge}
                    className="px-2.5 py-1 text-[11px] font-medium rounded bg-[var(--bg-stone)] border border-[var(--border-hairline)] text-[var(--text-primary)]"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
