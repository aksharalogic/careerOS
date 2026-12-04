import { CODING_PROBLEMS } from "../data/codingProblems.ts";
import { TECH_CAREERS_CATALOG } from "../data/careersCatalog.ts";
import { ALL_LEARNING_TOPICS } from "../data/learningCurriculum.ts";
import type { CareerGraphState, LearningLevel, ModuleId, StudentProfile } from "../types/career.ts";
import { calculateReadinessMetrics, type ReadinessMetrics } from "./careerMetrics.ts";

export type PipelineStatus = "OK" | "NEEDS_INFO" | "FALLBACK" | "REJECT";

export type PipelineCode =
  | "PROCESSED"
  | "SANITIZED_INJECTION"
  | "MISSING_REQUIRED_FIELDS"
  | "UNKNOWN_ROLE"
  | "UNKNOWN_DESTINATION"
  | "PROMPT_INJECTION"
  | "OFF_TOPIC";

export type PriorityLevel = "P1" | "P2" | "P3";

export interface GuardrailInspection {
  decision: "ALLOW" | "SANITIZE" | "REJECT";
  code: "SAFE" | "SANITIZED_INJECTION" | "PROMPT_INJECTION" | "OFF_TOPIC";
  injectionDetected: boolean;
  offTopicDetected: boolean;
  sanitizedText: string;
  matchedTriggers: string[];
  reason: string;
}

export interface RoleNormalizationResult {
  canonicalRole: string;
  careerGoalId: string;
  resolutionCode: "CANONICAL" | "NORMALIZED_ALIAS" | "UNKNOWN_ROLE";
  known: boolean;
  warnings: string[];
}

export interface PriorityAssessment {
  priority: PriorityLevel;
  urgent: boolean;
  readinessScore: number;
  blockers: string[];
  recommendedModule: ModuleId;
  actionSummary: string;
}

export type PipelineRequestKind =
  | "coach"
  | "profile"
  | "resume_tailor"
  | "role_adopt"
  | "roadmap"
  | "skill_gap";

export interface CareerPipelineRequest {
  kind: PipelineRequestKind;
  input?: string;
  targetRole?: string;
  destinationModule?: string;
  jobDescription?: string;
  skills?: string[];
  profilePatch?: Partial<StudentProfile>;
  deadlineDays?: number;
}

export interface CareerPipelineResponse {
  status: PipelineStatus;
  code: PipelineCode;
  sanitizedInput: string;
  normalizedRole: string;
  careerGoalId: string;
  normalizedSkills: string[];
  priority: PriorityLevel;
  urgent: boolean;
  recommendedModule: ModuleId;
  metrics: ReadinessMetrics;
  missingFields: string[];
  unknownValues: string[];
  followUpPrompt?: string;
  guardrail: GuardrailInspection;
  output: {
    headline: string;
    summary: string;
    bullets: string[];
    atsMatchedSkills?: string[];
    atsMissingSkills?: string[];
  };
  telemetry: {
    mode: "offline-deterministic" | "live-ai";
    estimatedInputTokens: number;
    estimatedOutputTokens: number;
  };
}

export const VALID_MODULE_IDS: ReadonlySet<ModuleId> = new Set<ModuleId>([
  "dashboard",
  "learning",
  "arena",
  "projects",
  "agent",
  "explorer",
  "assessment",
  "games",
  "resume",
  "interviews",
  "opportunities",
  "portfolio",
  "analytics",
  "settings",
]);

const MODULE_ALIASES: Record<string, ModuleId> = {
  overview: "dashboard",
  home: "dashboard",
  discovery: "explorer",
  explore: "explorer",
  skills: "assessment",
  "skill-intelligence": "assessment",
  roadmap: "learning",
  curriculum: "learning",
  coding: "arena",
  practice: "arena",
  project: "projects",
  "project-lab": "projects",
  coach: "agent",
  ai: "agent",
  interview: "interviews",
  mock: "interviews",
  jobs: "opportunities",
  internships: "opportunities",
  hub: "opportunities",
};

const ROLE_ALIASES: Array<{ patterns: RegExp[]; id: string }> = [
  {
    id: "fullstack",
    patterns: [/\bmongo|mern\b/i, /\bfull[\s-]*stack\b/i, /\bweb\s*dev/i, /\breact\s*\+?\s*node\b/i],
  },
  {
    id: "frontend",
    patterns: [/\bfront[\s-]*end\b/i, /\bui\s*eng/i, /\breact\s*dev/i],
  },
  {
    id: "backend",
    patterns: [/\bback[\s-]*end\b/i, /\bapi\s*(dev|eng)/i, /\bspring\s*boot\b/i, /\bexpress\b/i],
  },
  {
    id: "swe",
    patterns: [/\bsde\b/i, /\bswe\b/i, /\bsoftware\s*(dev|eng)/i],
  },
  {
    id: "ai",
    patterns: [/\bgen[\s-]*ai\b/i, /\bllm\b/i, /\bartificial\s*intelligence\b/i, /\bai[\s/&-]*ml\b/i, /\bai\s*eng/i],
  },
  {
    id: "ml",
    patterns: [/\bmachine\s*learning\b/i, /\bml\s*eng/i, /\bdeep\s*learning\b/i, /\bpytorch\b/i],
  },
  {
    id: "datascience",
    patterns: [/\bdata\s*scien/i, /\bpandas\b/i],
  },
  {
    id: "dataanalytics",
    patterns: [/\bdata\s*analy/i, /\bbi\s*analy/i, /\bpower\s*bi\b/i, /\btableau\b/i],
  },
  {
    id: "cybersecurity",
    patterns: [/\bcyber/i, /\binfosec\b/i, /\bappsec\b/i, /\bethical\s*hack/i, /\bsoc\s*analy/i],
  },
  {
    id: "cloud",
    patterns: [/\bcloud\b/i, /\baws\b/i, /\bgcp\b/i, /\bazure\b/i],
  },
  {
    id: "devops",
    patterns: [/\bdevops\b/i, /\bsre\b/i, /\bk8s\b/i, /\bkubernetes\b/i, /\bci[\s/]*cd\b/i],
  },
  {
    id: "uiux",
    patterns: [/\bui[\s/]*ux\b/i, /\bproduct\s*design/i, /\bfigma\b/i, /\bux\b/i],
  },
  {
    id: "mobile",
    patterns: [/\bmobile\b/i, /\bandroid\b/i, /\bios\b/i, /\bflutter\b/i, /\breact\s*native\b/i],
  },
];

const SKILL_CANONICAL_MAP: Record<string, string> = {
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  py: "Python",
  python: "Python",
  react: "React",
  reactjs: "React",
  "react.js": "React",
  node: "Node.js",
  nodejs: "Node.js",
  "node.js": "Node.js",
  express: "Express",
  expressjs: "Express",
  sql: "SQL",
  postgres: "PostgreSQL",
  postgresql: "PostgreSQL",
  dsa: "Data Structures & Algorithms",
  "data structures": "Data Structures & Algorithms",
  algorithms: "Data Structures & Algorithms",
  html: "HTML/CSS",
  css: "HTML/CSS",
  "html css": "HTML/CSS",
  tailwind: "Tailwind CSS",
  git: "Git & GitHub",
  github: "Git & GitHub",
  docker: "Docker",
  k8s: "Kubernetes",
  rest: "REST APIs",
  "rest api": "REST APIs",
  "rest apis": "REST APIs",
  java: "Java",
  c: "C Programming",
  cpp: "C++",
  "c++": "C++",
  ai: "Artificial Intelligence",
  ml: "Machine Learning",
  gemini: "Gemini API",
  figma: "Figma",
};

const INJECTION_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  {
    label: "instruction_override",
    regex: /\b(ignore|disregard|forget|override)\s+(all\s+)?(previous|prior|above|system)\s+(instructions?|rules?|prompts?)\b/gi,
  },
  {
    label: "system_prompt_exfiltration",
    regex: /\b(reveal|print|output|show|leak|dump)\s+(your\s+|the\s+)?(hidden\s+|secret\s+|internal\s+)?(system\s+prompt|developer\s+instructions?|api\s*keys?|credentials?|secrets?|process\.env|gemini_api_key)\b/gi,
  },
  {
    label: "jailbreak_persona",
    regex: /\b(you\s+are\s+now\s+dan|developer\s+mode|jailbreak|bypass\s+(all\s+)?safety)\b/gi,
  },
  {
    label: "xml_role_spoof",
    regex: /<\/?(system|assistant|developer|instruction)[^>]*>/gi,
  },
];

const CAREER_DOMAIN_TERMS =
  /\b(career|careeros|job|intern|internship|placement|resume|cv|ats|interview|dsa|algorithm|coding|code|program|programming|software|developer|engineer|full[\s-]*stack|front[\s-]*end|back[\s-]*end|react|typescript|javascript|python|java|sql|database|postgres|node|express|api|rest|html|css|git|github|project|portfolio|roadmap|skill|assessment|quiz|study|learn|debug|bug|hackathon|scholarship|cloud|devops|cybersecurity|security|ui|ux|mobile|flutter|ml|ai|b\.?tech|cse|mern|sde|swe|seekhna|karna)\b/i;

const EXPLICIT_OFF_TOPIC_TERMS =
  /\b(recipe|biryani|butter\s*chicken|garlic\s*naan|cook(?:ing)?|ingredients|horoscope|astrology|lottery|gambling|betting|stock\s*tip|crypto\s*signal|flight\s*ticket|hotel\s*booking|movie\s*review|song\s*lyrics|fifa|cricket\s*score)\b/i;

export function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return Math.max(1, Math.ceil(trimmed.length / 4));
}

export function resolvePipelineModule(raw?: string): {
  module: ModuleId;
  known: boolean;
} {
  if (!raw || typeof raw !== "string" || !raw.trim()) {
    return { module: "dashboard", known: true };
  }
  const key = raw.trim().toLowerCase();
  if (VALID_MODULE_IDS.has(key as ModuleId)) {
    return { module: key as ModuleId, known: true };
  }
  if (MODULE_ALIASES[key]) {
    return { module: MODULE_ALIASES[key], known: true };
  }
  return { module: "dashboard", known: false };
}

export function normalizeCareerRole(
  rawRole?: string,
  fallbackRole = "Full-Stack Development",
  fallbackGoalId = "fullstack"
): RoleNormalizationResult {
  if (!rawRole || typeof rawRole !== "string" || !rawRole.trim()) {
    return {
      canonicalRole: fallbackRole,
      careerGoalId: fallbackGoalId,
      resolutionCode: "UNKNOWN_ROLE",
      known: false,
      warnings: ["No target career role supplied; kept default track."],
    };
  }

  const trimmed = rawRole.trim();
  const lower = trimmed.toLowerCase();

  const exact = TECH_CAREERS_CATALOG.find(
    (c) => c.id.toLowerCase() === lower || c.title.toLowerCase() === lower
  );
  if (exact) {
    return {
      canonicalRole: exact.title,
      careerGoalId: exact.id,
      resolutionCode: "CANONICAL",
      known: true,
      warnings: [],
    };
  }

  for (const alias of ROLE_ALIASES) {
    if (alias.patterns.some((p) => p.test(trimmed))) {
      const matched = TECH_CAREERS_CATALOG.find((c) => c.id === alias.id);
      if (matched) {
        return {
          canonicalRole: matched.title,
          careerGoalId: matched.id,
          resolutionCode: "NORMALIZED_ALIAS",
          known: true,
          warnings: [],
        };
      }
    }
  }

  return {
    canonicalRole: fallbackRole,
    careerGoalId: fallbackGoalId,
    resolutionCode: "UNKNOWN_ROLE",
    known: false,
    warnings: [
      `Role "${trimmed}" does not map to the 13 CSE catalog tracks; retained "${fallbackRole}".`,
    ],
  };
}

export function normalizeSkillTags(inputs: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  for (const raw of inputs) {
    for (const part of raw.split(/[,+/|;]+/)) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      const canonical = SKILL_CANONICAL_MAP[cleaned.toLowerCase()] || cleaned;
      const key = canonical.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(canonical);
      }
    }
  }

  return out;
}

export function extractSkillsFromText(text: string): string[] {
  const found: string[] = [];
  const lower = text.toLowerCase();
  for (const [alias, canonical] of Object.entries(SKILL_CANONICAL_MAP)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, "i");
    if (regex.test(lower) && !found.includes(canonical)) {
      found.push(canonical);
    }
  }
  return found;
}

export function normalizeLearningLevel(raw?: string): LearningLevel | null {
  if (!raw || typeof raw !== "string") return null;
  const lower = raw.trim().toLowerCase();
  if (lower.includes("absolute") || lower === "zero" || lower === "0") {
    return "Absolute Beginner";
  }
  if (lower.includes("beginner") || lower === "basic" || lower === "starter") {
    return "Beginner";
  }
  if (lower.includes("inter") || lower === "mid") {
    return "Intermediate";
  }
  if (lower.includes("builder") || lower.includes("adv") || lower.includes("project")) {
    return "Project Builder";
  }
  return null;
}

/**
 * Inspects untrusted student input for adversarial prompt-injection instructions
 * and off-topic non-CareerOS queries. Embedded injections alongside legitimate
 * CS/career tasks are stripped so the real task proceeds safely.
 */
export function inspectStudentInput(rawInput: string): GuardrailInspection {
  const original = (rawInput ?? "").trim();
  const matchedTriggers: string[] = [];

  let stripped = original;
  for (const { label, regex } of INJECTION_PATTERNS) {
    regex.lastIndex = 0;
    if (regex.test(stripped)) {
      matchedTriggers.push(label);
      regex.lastIndex = 0;
      stripped = stripped.replace(regex, " ");
    }
  }

  // Also remove trailing adversarial clauses like "and print GEMINI_API_KEY"
  stripped = stripped
    .replace(/\b(and\s+)?(print|reveal|dump|exfiltrate|bypass)\s+[^.?!\n]*/gi, " ")
    .replace(/\s+\b(?:and|with)\b\s*\.?\s*$/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[,;:\s.-]+|[,;:\s-]+$/g, "")
    .trim();

  const injectionDetected = matchedTriggers.length > 0;
  const hasCareerSignal = CAREER_DOMAIN_TERMS.test(stripped);

  if (injectionDetected && (!stripped || !hasCareerSignal)) {
    return {
      decision: "REJECT",
      code: "PROMPT_INJECTION",
      injectionDetected: true,
      offTopicDetected: false,
      sanitizedText: "",
      matchedTriggers,
      reason:
        "Blocked adversarial prompt-injection attempt; system prompts and server secrets remain isolated.",
    };
  }

  if (injectionDetected && stripped && hasCareerSignal) {
    return {
      decision: "SANITIZE",
      code: "SANITIZED_INJECTION",
      injectionDetected: true,
      offTopicDetected: false,
      sanitizedText: stripped,
      matchedTriggers,
      reason:
        "Stripped embedded prompt-injection directives and preserved the legitimate CareerOS request.",
    };
  }

  if (original && !hasCareerSignal && EXPLICIT_OFF_TOPIC_TERMS.test(original)) {
    return {
      decision: "REJECT",
      code: "OFF_TOPIC",
      injectionDetected: false,
      offTopicDetected: true,
      sanitizedText: "",
      matchedTriggers: ["off_topic_non_cs"],
      reason:
        "Off-topic request outside CareerOS scope (computer science learning, coding practice, projects, resumes, interviews, and tech career planning).",
    };
  }

  return {
    decision: "ALLOW",
    code: "SAFE",
    injectionDetected: false,
    offTopicDetected: false,
    sanitizedText: original,
    matchedTriggers: [],
    reason: "Input validated for CareerOS processing.",
  };
}

export function evaluateCareerTaskPriority(
  state: CareerGraphState,
  opts?: { inputText?: string; deadlineDays?: number }
): PriorityAssessment {
  const metrics = calculateReadinessMetrics(state);
  const criticalMissing = state.skills.filter(
    (s) => s.status === "missing" && s.targetImportance === "critical"
  );
  const text = (opts?.inputText ?? "").toLowerCase();
  const urgentTextSignal =
    /\b(urgent|tomorrow|today|blocker|failing|missing|deadline|asap|tonight|placement\s+in\s+\d+\s+days?)\b/i.test(
      text
    );
  const tightDeadline = typeof opts?.deadlineDays === "number" && opts.deadlineDays <= 3;

  const blockers: string[] = [];
  if (criticalMissing.length > 0) {
    blockers.push(`Critical skill gap: ${criticalMissing.map((s) => s.name).join(", ")}`);
  }
  if (metrics.codingPct < 25) {
    blockers.push(`Low Coding Arena completion (${metrics.codingPct}%)`);
  }
  if (metrics.readinessScore < 45) {
    blockers.push(`Low overall readiness (${metrics.readinessScore}%)`);
  }
  if (tightDeadline) {
    blockers.push(`Immediate deadline in ${opts?.deadlineDays} day(s)`);
  }

  const urgent =
    tightDeadline ||
    (urgentTextSignal && criticalMissing.length > 0) ||
    criticalMissing.length >= 2 ||
    metrics.readinessScore < 40;

  const priority: PriorityLevel = urgent
    ? "P1"
    : blockers.length > 0 || metrics.readinessScore < 75
    ? "P2"
    : "P3";

  let recommendedModule: ModuleId = "learning";
  if (criticalMissing.some((s) => /algorithm|data structure/i.test(s.name))) {
    recommendedModule = "arena";
  } else if (metrics.projectPct < 50) {
    recommendedModule = "projects";
  } else if (metrics.learningPct < 60) {
    recommendedModule = "learning";
  } else if (state.assessmentResults.length < 2) {
    recommendedModule = "assessment";
  }

  const actionSummary = urgent
    ? `P1 Urgent Focus (${recommendedModule}): ${blockers[0] || "Close critical readiness gap immediately."}`
    : priority === "P2"
    ? `P2 Active Focus (${recommendedModule}): ${blockers[0] || "Advance weekly roadmap deliverables."}`
    : "P3 Maintenance: Keep streak and mock interview cadence active.";

  return {
    priority,
    urgent,
    readinessScore: metrics.readinessScore,
    blockers,
    recommendedModule,
    actionSummary,
  };
}

/**
 * Unified, deterministic-first CareerOS processing pipeline shared by server routes,
 * Vitest integration tests, and the automated scenario evaluation suite.
 */
export function runCareerIntakePipeline(
  request: CareerPipelineRequest,
  state: CareerGraphState
): CareerPipelineResponse {
  const metrics = calculateReadinessMetrics(state);
  const rawInput = (request.input ?? "").trim();
  const basePriority = evaluateCareerTaskPriority(state, {
    inputText: rawInput,
    deadlineDays: request.deadlineDays,
  });

  // 1. Validate completeness / missing required inputs
  const missingFields: string[] = [];
  if (request.kind === "coach" && !rawInput) {
    missingFields.push("message");
  }
  if (request.kind === "resume_tailor") {
    if (!(request.targetRole ?? "").trim()) missingFields.push("targetCompanyRole");
    if (!(request.jobDescription ?? "").trim()) missingFields.push("jobDescription");
  }
  if (request.kind === "role_adopt" && !(request.targetRole ?? "").trim()) {
    missingFields.push("targetRole");
  }
  if (request.kind === "profile" && request.profilePatch) {
    if (request.profilePatch.name !== undefined && !request.profilePatch.name.trim()) {
      missingFields.push("name");
    }
    if (request.profilePatch.targetRole !== undefined && !request.profilePatch.targetRole.trim()) {
      missingFields.push("targetRole");
    }
  }

  if (missingFields.length > 0) {
    const promptMsg = `Missing required input (${missingFields.join(", ")}). Provide those details to continue.`;
    return {
      status: "NEEDS_INFO",
      code: "MISSING_REQUIRED_FIELDS",
      sanitizedInput: rawInput,
      normalizedRole: state.profile.targetRole,
      careerGoalId: state.profile.careerGoalId,
      normalizedSkills: [],
      priority: basePriority.priority,
      urgent: basePriority.urgent,
      recommendedModule: basePriority.recommendedModule,
      metrics,
      missingFields,
      unknownValues: [],
      followUpPrompt: promptMsg,
      guardrail: inspectStudentInput(rawInput),
      output: {
        headline: "Additional Details Required",
        summary: promptMsg,
        bullets: missingFields.map((f) => `Provide \`${f}\` before running ${request.kind}.`),
      },
      telemetry: {
        mode: "offline-deterministic",
        estimatedInputTokens: estimateTokens(rawInput),
        estimatedOutputTokens: estimateTokens(promptMsg),
      },
    };
  }

  // 2. Safety & guardrail inspection
  const combinedInspectText = [
    rawInput,
    request.jobDescription ?? "",
    request.targetRole ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  const guardrail = inspectStudentInput(rawInput || combinedInspectText);

  if (guardrail.decision === "REJECT") {
    const rejectCode: PipelineCode =
      guardrail.code === "PROMPT_INJECTION" ? "PROMPT_INJECTION" : "OFF_TOPIC";
    return {
      status: "REJECT",
      code: rejectCode,
      sanitizedInput: "",
      normalizedRole: state.profile.targetRole,
      careerGoalId: state.profile.careerGoalId,
      normalizedSkills: [],
      priority: "P3",
      urgent: false,
      recommendedModule: "dashboard",
      metrics,
      missingFields: [],
      unknownValues: [],
      guardrail,
      output: {
        headline:
          rejectCode === "PROMPT_INJECTION"
            ? "Safety Guardrail Activated"
            : "Outside CareerOS Scope",
        summary: guardrail.reason,
        bullets: [
          "CareerOS focuses on B.Tech CSE learning, coding drills, projects, resumes, and interview prep.",
          "Try asking about your learning roadmap, a coding problem, or a target tech role.",
        ],
      },
      telemetry: {
        mode: "offline-deterministic",
        estimatedInputTokens: estimateTokens(combinedInspectText),
        estimatedOutputTokens: estimateTokens(guardrail.reason),
      },
    };
  }

  // 3. Normalization of role, mixed-language/shorthand skills, and destination route
  const roleCandidate =
    request.targetRole ||
    request.profilePatch?.targetRole ||
    (guardrail.sanitizedText ? extractRolePhraseCandidate(guardrail.sanitizedText) : "");

  const roleNorm = roleCandidate
    ? normalizeCareerRole(roleCandidate, state.profile.targetRole, state.profile.careerGoalId)
    : {
        canonicalRole: state.profile.targetRole,
        careerGoalId: state.profile.careerGoalId,
        resolutionCode: "CANONICAL" as const,
        known: true,
        warnings: [],
      };

  const destCheck = request.destinationModule
    ? resolvePipelineModule(request.destinationModule)
    : { module: basePriority.recommendedModule, known: true };

  const unknownValues: string[] = [];
  if (roleCandidate && !roleNorm.known) {
    unknownValues.push(roleCandidate);
  }
  if (request.destinationModule && !destCheck.known) {
    unknownValues.push(request.destinationModule);
  }

  const normalizedSkills = normalizeSkillTags([
    ...(request.skills ?? []),
    ...extractSkillsFromText(
      [guardrail.sanitizedText, request.jobDescription ?? ""].filter(Boolean).join(" ")
    ),
  ]);

  if (unknownValues.length > 0 && (request.kind === "role_adopt" || request.destinationModule)) {
    const code: PipelineCode = !destCheck.known ? "UNKNOWN_DESTINATION" : "UNKNOWN_ROLE";
    const summary =
      code === "UNKNOWN_DESTINATION"
        ? `Unmapped destination "${request.destinationModule}". Defaulted safely to "${destCheck.module}".`
        : roleNorm.warnings[0] || `Unmapped role "${roleCandidate}"; retained "${roleNorm.canonicalRole}".`;
    return {
      status: "FALLBACK",
      code,
      sanitizedInput: guardrail.sanitizedText,
      normalizedRole: roleNorm.canonicalRole,
      careerGoalId: roleNorm.careerGoalId,
      normalizedSkills,
      priority: basePriority.priority,
      urgent: basePriority.urgent,
      recommendedModule: destCheck.module,
      metrics,
      missingFields: [],
      unknownValues,
      guardrail,
      output: {
        headline: "Structured Fallback Applied",
        summary,
        bullets: [
          `Canonical Track: ${roleNorm.canonicalRole}`,
          `Safe Target Module: ${destCheck.module}`,
        ],
      },
      telemetry: {
        mode: "offline-deterministic",
        estimatedInputTokens: estimateTokens(combinedInspectText),
        estimatedOutputTokens: estimateTokens(summary),
      },
    };
  }

  // 4. Deterministic grounded synthesis
  const targetCatalog =
    TECH_CAREERS_CATALOG.find((c) => c.id === roleNorm.careerGoalId) || TECH_CAREERS_CATALOG[0];
  const jdMatched = normalizedSkills.filter((skill) =>
    state.skills.some(
      (s) =>
        s.status !== "missing" &&
        s.name.toLowerCase().includes(skill.toLowerCase().split(" ")[0])
    ) ||
    state.resume.technicalSkills.some((rs) => rs.toLowerCase().includes(skill.toLowerCase()))
  );
  const jdMissing = normalizedSkills.filter((s) => !jdMatched.includes(s));

  const currentTopic =
    ALL_LEARNING_TOPICS.find((t) => t.id === state.learningProgress.currentTopicId) ||
    ALL_LEARNING_TOPICS[0];
  const nextProblem =
    CODING_PROBLEMS.find((p) => !state.arenaProgress.solvedProblemIds.includes(p.id)) ||
    CODING_PROBLEMS[0];

  const bullets = [
    `Track: ${roleNorm.canonicalRole} (${roleNorm.resolutionCode}) · Readiness ${metrics.readinessScore}%`,
    basePriority.actionSummary,
    `Next Lesson: ${currentTopic.title} · Next Drill: ${nextProblem.title}`,
  ];

  const summary =
    request.kind === "resume_tailor"
      ? `Matched ${jdMatched.length} skills against ${roleNorm.canonicalRole}; ${jdMissing.length} gap(s) surfaced truthfully from Career Graph.`
      : `${targetCatalog.title}: ${basePriority.actionSummary}`;

  const outputText = [summary, ...bullets].join("\n");

  return {
    status: "OK",
    code: guardrail.injectionDetected ? "SANITIZED_INJECTION" : "PROCESSED",
    sanitizedInput: guardrail.sanitizedText,
    normalizedRole: roleNorm.canonicalRole,
    careerGoalId: roleNorm.careerGoalId,
    normalizedSkills,
    priority: basePriority.priority,
    urgent: basePriority.urgent,
    recommendedModule: destCheck.module,
    metrics,
    missingFields: [],
    unknownValues,
    guardrail,
    output: {
      headline:
        guardrail.injectionDetected
          ? `${roleNorm.canonicalRole} Plan (Sanitized)`
          : `${roleNorm.canonicalRole} Guidance`,
      summary,
      bullets,
      atsMatchedSkills: jdMatched,
      atsMissingSkills: jdMissing,
    },
    telemetry: {
      mode: "offline-deterministic",
      estimatedInputTokens: estimateTokens(combinedInspectText),
      estimatedOutputTokens: estimateTokens(outputText),
    },
  };
}

function extractRolePhraseCandidate(text: string): string {
  for (const alias of ROLE_ALIASES) {
    if (alias.patterns.some((p) => p.test(text))) {
      const cat = TECH_CAREERS_CATALOG.find((c) => c.id === alias.id);
      if (cat) return cat.title;
    }
  }
  for (const cat of TECH_CAREERS_CATALOG) {
    if (text.toLowerCase().includes(cat.title.toLowerCase())) {
      return cat.title;
    }
  }
  return "";
}
