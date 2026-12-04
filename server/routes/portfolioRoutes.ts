import { Router } from "express";
import { normalizeCareerRole } from "../../src/lib/careerPipeline.ts";
import type {
  OpportunityApplicationStatus,
  OpportunityCategory,
  OpportunityItem,
  PortfolioProject,
  ResumeVersion,
} from "../../src/types/career.ts";
import type { CareerStore } from "../store.ts";
import {
  isNonEmptyString,
  VALID_OPPORTUNITY_CATEGORIES,
  VALID_OPPORTUNITY_STATUSES,
  VALID_PROJECT_LEVELS,
  VALID_PROJECT_STATUSES,
  VALID_PROJECT_TRACKS,
  validateOptionalHttpUrl,
} from "../validators.ts";

export function createPortfolioRouter(store: CareerStore): Router {
  const router = Router();

  router.post("/discovery/adopt", (req, res) => {
    const { roleTitle, careerGoalId } = (req.body ?? {}) as {
      roleTitle?: unknown;
      careerGoalId?: unknown;
    };
    if (!isNonEmptyString(roleTitle)) {
      res.status(400).json({ error: "roleTitle is required" });
      return;
    }
    const current = store.getState().profile;
    const roleNorm = normalizeCareerRole(
      roleTitle.trim(),
      roleTitle.trim().slice(0, 120),
      current.careerGoalId
    );
    const resolvedTitle = roleNorm.known
      ? roleNorm.canonicalRole
      : roleTitle.trim().slice(0, 120);
    const resolvedGoalId = roleNorm.known
      ? roleNorm.careerGoalId
      : isNonEmptyString(careerGoalId)
      ? careerGoalId.trim().slice(0, 64)
      : current.careerGoalId;

    store.updateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        targetRole: resolvedTitle,
        careerGoalId: resolvedGoalId,
      },
    }));
    store.addEvent("explorer", "TargetRoleAdopted", `Selected career goal: ${resolvedTitle}`);
    res.json(store.getState());
  });

  router.post("/projects/create", (req, res) => {
    const body = (req.body ?? {}) as Partial<PortfolioProject> & { checklistSteps?: string[] };
    if (!isNonEmptyString(body.title)) {
      res.status(400).json({ error: "Project title is required." });
      return;
    }

    const githubCheck = validateOptionalHttpUrl(body.githubUrl, "GitHub URL");
    if (!githubCheck.valid) {
      res.status(400).json({ error: githubCheck.error });
      return;
    }
    const demoCheck = validateOptionalHttpUrl(body.liveDemoUrl, "Live Demo URL");
    if (!demoCheck.valid) {
      res.status(400).json({ error: demoCheck.error });
      return;
    }

    const level: PortfolioProject["level"] = VALID_PROJECT_LEVELS.has(
      body.level as PortfolioProject["level"]
    )
      ? (body.level as PortfolioProject["level"])
      : "Beginner";
    const track: PortfolioProject["track"] = VALID_PROJECT_TRACKS.has(
      body.track as PortfolioProject["track"]
    )
      ? (body.track as PortfolioProject["track"])
      : "Full-Stack";
    const status: PortfolioProject["status"] = VALID_PROJECT_STATUSES.has(
      body.status as PortfolioProject["status"]
    )
      ? (body.status as PortfolioProject["status"])
      : "in_progress";

    const newProject: PortfolioProject = {
      id: `proj-${Date.now()}`,
      title: body.title.trim().slice(0, 160),
      level,
      track,
      targetSkill: isNonEmptyString(body.targetSkill)
        ? body.targetSkill.trim().slice(0, 120)
        : "Full-Stack Engineering",
      technologies: Array.isArray(body.technologies)
        ? body.technologies.map((t) => String(t).trim()).filter(Boolean).slice(0, 15)
        : ["React", "TypeScript"],
      scopeSummary: isNonEmptyString(body.scopeSummary)
        ? body.scopeSummary.trim().slice(0, 800)
        : "Student build project.",
      architectureNotes: isNonEmptyString(body.architectureNotes)
        ? body.architectureNotes.trim().slice(0, 800)
        : "Clean modular architecture.",
      features: Array.isArray(body.features) ? body.features.map(String) : [],
      learningObjectives: Array.isArray(body.learningObjectives)
        ? body.learningObjectives.map(String)
        : [],
      checklist: (
        body.checklistSteps ||
        body.checklist?.map((c) => c.label) || [
          "Set up repository & structure",
          "Implement core features",
          "Write clear README",
        ]
      ).map((label, i) => ({
        id: `step-${Date.now()}-${i}`,
        label: String(label).slice(0, 200),
        done: false,
      })),
      githubUrl: githubCheck.url,
      liveDemoUrl: demoCheck.url,
      status,
      aiFeedback: "",
      starBullets: [],
    };
    store.updateState((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
    }));
    store.addEvent("projects", "ProjectAdded", `Added project "${newProject.title}" to Project Lab`);
    res.json(store.getState());
  });

  router.post("/projects/toggle-step", (req, res) => {
    const { projectId, stepId } = (req.body ?? {}) as {
      projectId?: unknown;
      stepId?: unknown;
    };
    if (!isNonEmptyString(projectId) || !isNonEmptyString(stepId)) {
      res.status(400).json({ error: "projectId and stepId are required." });
      return;
    }
    const projectExists = store.getState().projects.some((p) => p.id === projectId);
    if (!projectExists) {
      res.status(404).json({ error: "Project not found." });
      return;
    }
    store.updateState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const checklist = p.checklist.map((c) => (c.id === stepId ? { ...c, done: !c.done } : c));
        const allDone = checklist.length > 0 && checklist.every((c) => c.done);
        return {
          ...p,
          checklist,
          status: allDone && p.status !== "reviewed" ? "completed" : p.status,
        };
      }),
    }));
    res.json(store.getState());
  });

  router.post("/projects/update", (req, res) => {
    const { projectId, githubUrl, status } = (req.body ?? {}) as {
      projectId?: unknown;
      githubUrl?: unknown;
      status?: unknown;
    };
    if (!isNonEmptyString(projectId)) {
      res.status(400).json({ error: "projectId is required." });
      return;
    }
    const projectExists = store.getState().projects.some((p) => p.id === projectId);
    if (!projectExists) {
      res.status(404).json({ error: "Project not found." });
      return;
    }

    let safeGithub: string | undefined;
    if (githubUrl !== undefined) {
      const checked = validateOptionalHttpUrl(githubUrl, "GitHub URL");
      if (!checked.valid) {
        res.status(400).json({ error: checked.error });
        return;
      }
      safeGithub = checked.url;
    }

    let safeStatus: PortfolioProject["status"] | undefined;
    if (status !== undefined) {
      if (!VALID_PROJECT_STATUSES.has(status as PortfolioProject["status"])) {
        res.status(400).json({ error: "Invalid project status." });
        return;
      }
      safeStatus = status as PortfolioProject["status"];
    }

    store.updateState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              githubUrl: safeGithub !== undefined ? safeGithub : p.githubUrl,
              status: safeStatus !== undefined ? safeStatus : p.status,
            }
          : p
      ),
    }));
    res.json(store.getState());
  });

  router.post("/resume/save", (req, res) => {
    const patch = (req.body ?? {}) as Partial<ResumeVersion>;
    const sanitized: Partial<ResumeVersion> = {};

    if (
      patch.template === "classic" ||
      patch.template === "modern" ||
      patch.template === "ats"
    ) {
      sanitized.template = patch.template;
    }
    if (typeof patch.targetCompanyRole === "string") {
      sanitized.targetCompanyRole = patch.targetCompanyRole.trim().slice(0, 140);
    }
    if (typeof patch.tailoredSummary === "string") {
      sanitized.tailoredSummary = patch.tailoredSummary.trim().slice(0, 1600);
    }
    if (Array.isArray(patch.technicalSkills)) {
      sanitized.technicalSkills = patch.technicalSkills
        .map((s) => String(s).trim())
        .filter(Boolean)
        .slice(0, 40);
    }
    if (Array.isArray(patch.certifications)) {
      sanitized.certifications = patch.certifications
        .map((s) => String(s).trim())
        .filter(Boolean)
        .slice(0, 20);
    }
    if (Array.isArray(patch.achievements)) {
      sanitized.achievements = patch.achievements
        .map((s) => String(s).trim())
        .filter(Boolean)
        .slice(0, 20);
    }

    store.updateState((prev) => ({
      ...prev,
      resume: { ...prev.resume, ...sanitized, updatedAt: new Date().toISOString() },
    }));
    store.addEvent("resume", "ResumeSaved", "Saved updates to Resume Studio");
    res.json(store.getState());
  });

  router.post("/opportunities/update", (req, res) => {
    const { opportunityId, saved, applicationStatus } = (req.body ?? {}) as {
      opportunityId?: unknown;
      saved?: unknown;
      applicationStatus?: unknown;
    };
    if (!isNonEmptyString(opportunityId)) {
      res.status(400).json({ error: "opportunityId is required." });
      return;
    }
    const exists = store.getState().opportunities.some((o) => o.id === opportunityId);
    if (!exists) {
      res.status(404).json({ error: "Opportunity not found." });
      return;
    }
    if (
      applicationStatus !== undefined &&
      !VALID_OPPORTUNITY_STATUSES.has(applicationStatus as OpportunityApplicationStatus)
    ) {
      res.status(400).json({ error: "Invalid application status." });
      return;
    }

    store.updateState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === opportunityId
          ? {
              ...o,
              saved: typeof saved === "boolean" ? saved : o.saved,
              applicationStatus:
                applicationStatus !== undefined
                  ? (applicationStatus as OpportunityApplicationStatus)
                  : o.applicationStatus,
            }
          : o
      ),
    }));
    res.json(store.getState());
  });

  router.post("/opportunities/add", (req, res) => {
    const {
      company,
      role,
      category = "Internship",
      location = "Remote",
      deadline = "Rolling",
      description = "",
      requiredSkills = [],
    } = (req.body ?? {}) as Partial<OpportunityItem>;
    if (!isNonEmptyString(company) || !isNonEmptyString(role)) {
      res.status(400).json({ error: "Company/Organization and Role/Title are required." });
      return;
    }

    const safeCategory: OpportunityCategory = VALID_OPPORTUNITY_CATEGORIES.has(
      category as OpportunityCategory
    )
      ? (category as OpportunityCategory)
      : "Internship";

    const added: OpportunityItem = {
      id: `opp-${Date.now()}`,
      company: company.trim().slice(0, 120),
      role: role.trim().slice(0, 160),
      category: safeCategory,
      sourceType: "User Added",
      location: isNonEmptyString(location) ? location.trim().slice(0, 100) : "Remote",
      type: safeCategory,
      deadline: isNonEmptyString(deadline) ? deadline.trim().slice(0, 60) : "Rolling",
      description: typeof description === "string" ? description.trim().slice(0, 1200) : "",
      requiredSkills: Array.isArray(requiredSkills)
        ? requiredSkills.map((s) => String(s).trim()).filter(Boolean).slice(0, 20)
        : [],
      saved: true,
      applicationStatus: "Saved",
      matchScore: null,
      matchRationale: "Added by you — click Re-score Fit with AI to rank via embeddings.",
      missingPrerequisites: [],
    };
    store.updateState((prev) => ({
      ...prev,
      opportunities: [added, ...prev.opportunities],
    }));
    store.addEvent("opportunities", "OpportunityAdded", `Saved ${added.role} at ${added.company}`);
    res.json(store.getState());
  });

  return router;
}
