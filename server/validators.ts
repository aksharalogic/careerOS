import type {
  DailyTask,
  LearningLevel,
  OpportunityApplicationStatus,
  OpportunityCategory,
  PortfolioProject,
  SkillLevel,
} from "../src/types/career.ts";

export const VALID_LEARNING_LEVELS: ReadonlySet<LearningLevel> = new Set([
  "Absolute Beginner",
  "Beginner",
  "Intermediate",
  "Project Builder",
]);

export const VALID_THEMES: ReadonlySet<"light" | "dark"> = new Set(["light", "dark"]);

export const VALID_TASK_CATEGORIES: ReadonlySet<DailyTask["category"]> = new Set([
  "Learning",
  "Coding",
  "Project",
  "Placement",
]);

export const VALID_SKILL_LEVELS: ReadonlySet<SkillLevel> = new Set([
  "verified",
  "developing",
  "missing",
]);

export const VALID_PROJECT_LEVELS: ReadonlySet<PortfolioProject["level"]> = new Set([
  "Beginner",
  "Intermediate",
  "Advanced",
]);

export const VALID_PROJECT_TRACKS: ReadonlySet<PortfolioProject["track"]> = new Set([
  "Frontend",
  "Backend",
  "Full-Stack",
]);

export const VALID_PROJECT_STATUSES: ReadonlySet<PortfolioProject["status"]> = new Set([
  "planned",
  "in_progress",
  "completed",
  "reviewed",
]);

export const VALID_OPPORTUNITY_CATEGORIES: ReadonlySet<OpportunityCategory> = new Set([
  "Internship",
  "Entry-Level Job",
  "Hackathon",
  "Coding Competition",
  "Scholarship",
  "Technical Event",
  "Learning Opportunity",
]);

export const VALID_OPPORTUNITY_STATUSES: ReadonlySet<OpportunityApplicationStatus> = new Set([
  "Not Applied",
  "Saved",
  "Applied",
  "Interviewing",
  "Offer",
]);

export const VALID_INTERVIEW_TYPES: ReadonlySet<"behavioral" | "technical" | "system_design"> =
  new Set(["behavioral", "technical", "system_design"]);

export function isNonEmptyString(val: unknown): val is string {
  return typeof val === "string" && val.trim().length > 0;
}

export function boundedTrimmedString(val: unknown, maxLength = 2000): string | undefined {
  if (typeof val !== "string") return undefined;
  return val.trim().slice(0, maxLength);
}

export function clampNumber(
  val: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

/**
 * Normalizes and validates an optional external URL (only http: or https: permitted).
 * Returns { valid: true, url: string } or { valid: false, error: string }.
 */
export function validateOptionalHttpUrl(
  raw: unknown,
  fieldLabel = "URL"
): { valid: true; url: string } | { valid: false; error: string } {
  if (raw === undefined || raw === null) {
    return { valid: true, url: "" };
  }
  if (typeof raw !== "string") {
    return { valid: false, error: `${fieldLabel} must be a text URL.` };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, url: "" };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return {
        valid: false,
        error: `${fieldLabel} must start with http:// or https://.`,
      };
    }
    return { valid: true, url: parsed.toString() };
  } catch {
    return { valid: false, error: `${fieldLabel} is not a valid http(s) URL.` };
  }
}
