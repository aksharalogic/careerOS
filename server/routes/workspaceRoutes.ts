import { Router } from "express";
import type { DailyTask, StudentProfile } from "../../src/types/career.ts";
import type { CareerStore } from "../store.ts";
import {
  boundedTrimmedString,
  clampNumber,
  isNonEmptyString,
  VALID_LEARNING_LEVELS,
  VALID_TASK_CATEGORIES,
  VALID_THEMES,
  validateOptionalHttpUrl,
} from "../validators.ts";

export function createWorkspaceRouter(store: CareerStore): Router {
  const router = Router();

  router.get("/state", (_req, res) => {
    res.json(store.getState());
  });

  router.post("/state/reset", (_req, res) => {
    const next = store.resetSample();
    res.json(next);
  });

  router.post("/state/profile", (req, res) => {
    const raw = (req.body ?? {}) as Partial<StudentProfile>;
    const sanitized: Partial<StudentProfile> = {};

    if (raw.name !== undefined) {
      if (!isNonEmptyString(raw.name)) {
        res.status(400).json({ error: "Student name cannot be empty." });
        return;
      }
      sanitized.name = raw.name.trim().slice(0, 120);
    }

    const stringFields: Array<{ key: keyof StudentProfile; max: number }> = [
      { key: "email", max: 160 },
      { key: "phone", max: 60 },
      { key: "location", max: 120 },
      { key: "university", max: 180 },
      { key: "major", max: 180 },
      { key: "graduationYear", max: 24 },
      { key: "careerGoalId", max: 64 },
      { key: "portfolioHeadline", max: 280 },
      { key: "interests", max: 1200 },
      { key: "constraints", max: 1200 },
      { key: "courseworkAndExperience", max: 2400 },
    ];

    for (const { key, max } of stringFields) {
      const cleaned = boundedTrimmedString(raw[key], max);
      if (cleaned !== undefined) {
        (sanitized as Record<string, unknown>)[key] = cleaned;
      }
    }

    if (raw.learningLevel !== undefined) {
      if (!VALID_LEARNING_LEVELS.has(raw.learningLevel)) {
        res.status(400).json({ error: "Invalid learning level." });
        return;
      }
      sanitized.learningLevel = raw.learningLevel;
    }

    if (raw.targetRole !== undefined) {
      if (!isNonEmptyString(raw.targetRole)) {
        res.status(400).json({ error: "Target career role cannot be empty." });
        return;
      }
      sanitized.targetRole = raw.targetRole.trim().slice(0, 120);
    }

    if (raw.dailyGoalMinutes !== undefined) {
      sanitized.dailyGoalMinutes = clampNumber(raw.dailyGoalMinutes, 10, 240, 45);
    }
    if (raw.progressiveUnlock !== undefined) {
      sanitized.progressiveUnlock = Boolean(raw.progressiveUnlock);
    }
    if (raw.theme !== undefined) {
      if (!VALID_THEMES.has(raw.theme)) {
        res.status(400).json({ error: "Theme must be 'light' or 'dark'." });
        return;
      }
      sanitized.theme = raw.theme;
    }

    if (raw.githubUrl !== undefined) {
      const checked = validateOptionalHttpUrl(raw.githubUrl, "GitHub URL");
      if (!checked.valid) {
        res.status(400).json({ error: checked.error });
        return;
      }
      sanitized.githubUrl = checked.url;
    }
    if (raw.linkedinUrl !== undefined) {
      const checked = validateOptionalHttpUrl(raw.linkedinUrl, "LinkedIn URL");
      if (!checked.valid) {
        res.status(400).json({ error: checked.error });
        return;
      }
      sanitized.linkedinUrl = checked.url;
    }

    const updated = store.updateState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...sanitized },
    }));

    store.addEvent(
      "settings",
      "ProfileUpdated",
      `Updated student profile for ${updated.profile.name} (${updated.profile.targetRole})`
    );
    res.json(store.getState());
  });

  router.post("/tasks/toggle", (req, res) => {
    const { taskId } = (req.body ?? {}) as { taskId?: unknown };
    if (!isNonEmptyString(taskId)) {
      res.status(400).json({ error: "taskId is required." });
      return;
    }
    const exists = store.getState().dailyTasks.some((t) => t.id === taskId);
    if (!exists) {
      res.status(404).json({ error: "Daily task not found." });
      return;
    }
    store.updateState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
    res.json(store.getState());
  });

  router.post("/tasks/add", (req, res) => {
    const { title, category = "Learning", estimatedMinutes = 20 } = (req.body ??
      {}) as Partial<DailyTask>;
    if (!isNonEmptyString(title)) {
      res.status(400).json({ error: "Task title is required." });
      return;
    }
    const safeCategory: DailyTask["category"] = VALID_TASK_CATEGORIES.has(
      category as DailyTask["category"]
    )
      ? (category as DailyTask["category"])
      : "Learning";

    const newTask: DailyTask = {
      id: `task-${Date.now()}`,
      title: title.trim().slice(0, 160),
      category: safeCategory,
      estimatedMinutes: clampNumber(estimatedMinutes, 5, 180, 20),
      targetModule:
        safeCategory === "Coding"
          ? "arena"
          : safeCategory === "Project"
          ? "projects"
          : safeCategory === "Placement"
          ? "interviews"
          : "learning",
      completed: false,
    };
    store.updateState((prev) => ({
      ...prev,
      dailyTasks: [newTask, ...prev.dailyTasks],
    }));
    res.json(store.getState());
  });

  return router;
}
