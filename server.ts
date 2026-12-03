import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import vm from "vm";
import { createServer as createViteServer } from "vite";
import {
  runCareerDiscovery,
  runCentralCareerAgent,
  runMockInterviewEvaluation,
  runMockInterviewTurn,
  runOpportunityMatching,
  runProjectLabAnalysis,
  runResumeTailoring,
  runRoadmapGeneration,
  runSkillGapDiagnostics,
} from "./server/gemini.ts";
import { careerStore } from "./server/store.ts";
import { CODING_PROBLEMS } from "./src/data/codingProblems.ts";
import { ALL_LEARNING_TOPICS } from "./src/data/learningCurriculum.ts";
import type {
  AgentMessage,
  AssessmentResultRecord,
  DailyTask,
  InterviewSession,
  InterviewTurn,
  OpportunityApplicationStatus,
  OpportunityCategory,
  OpportunityItem,
  PortfolioProject,
  ResumeVersion,
  SkillLevel,
  StudentProfile,
} from "./src/types/career.ts";

function formatApiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes("GEMINI_API_KEY")) {
    return { status: 400, message: msg };
  }
  if (msg.includes("403") || msg.includes("PERMISSION_DENIED") || msg.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Rate limit reached on Gemini API. Please retry in a few seconds.",
    };
  }
  return { status: 500, message: msg || "Unexpected server error" };
}

// Sample in-memory relational table for SQL Arena real query evaluation
const SQL_STUDENTS_TABLE = [
  { id: 1, name: "Akshara", branch: "CSE", cgpa: 9.1, solved: 18 },
  { id: 2, name: "Kabir", branch: "CSE", cgpa: 8.8, solved: 14 },
  { id: 3, name: "Rhea", branch: "CSE", cgpa: 8.6, solved: 11 },
  { id: 4, name: "Vikram", branch: "ECE", cgpa: 9.0, solved: 9 },
  { id: 5, name: "Neha", branch: "CSE", cgpa: 7.9, solved: 6 },
];

function evaluateSqlSelect(query: string): {
  rows: Array<Record<string, unknown>>;
  error?: string;
} {
  const cleaned = query.trim().replace(/;+$/, "");
  const selectMatch = cleaned.match(
    /^SELECT\s+(.+?)\s+FROM\s+students(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?$/i
  );
  if (!selectMatch) {
    return {
      rows: [],
      error:
        "SQL runner supports SELECT <cols> FROM students [WHERE ...] [ORDER BY ...].",
    };
  }

  const colsRaw = selectMatch[1].trim();
  const whereRaw = selectMatch[2]?.trim();
  const orderRaw = selectMatch[3]?.trim();

  let rows: Array<Record<string, unknown>> = [...SQL_STUDENTS_TABLE];

  if (whereRaw) {
    const clauses = whereRaw.split(/\s+AND\s+/i);
    for (const clause of clauses) {
      const m = clause.trim().match(/^(\w+)\s*(=|>=|<=|>|<)\s*'?([^']+)'?$/);
      if (!m) {
        return { rows: [], error: `Unsupported WHERE expression: ${clause}` };
      }
      const [, col, op, valRaw] = m;
      rows = rows.filter((row) => {
        const v = (row as Record<string, unknown>)[col];
        if (v === undefined) return false;
        const numVal = Number(valRaw);
        const isNum = typeof v === "number" && !Number.isNaN(numVal);
        if (op === "=") return isNum ? v === numVal : String(v).toUpperCase() === valRaw.toUpperCase();
        if (!isNum) return false;
        if (op === ">=") return v >= numVal;
        if (op === "<=") return v <= numVal;
        if (op === ">") return v > numVal;
        if (op === "<") return v < numVal;
        return false;
      });
    }
  }

  if (orderRaw) {
    const om = orderRaw.match(/^(\w+)(?:\s+(ASC|DESC))?$/i);
    if (om) {
      const [, col, dir = "ASC"] = om;
      rows.sort((a, b) => {
        const av = (a as Record<string, unknown>)[col];
        const bv = (b as Record<string, unknown>)[col];
        if (av === bv) return 0;
        const cmp = av! > bv! ? 1 : -1;
        return dir.toUpperCase() === "DESC" ? -cmp : cmp;
      });
    }
  }

  if (colsRaw !== "*") {
    const cols = colsRaw.split(",").map((c) => c.trim());
    rows = rows.map((row) => {
      const projected: Record<string, unknown> = {};
      for (const c of cols) {
        projected[c] = (row as Record<string, unknown>)[c];
      }
      return projected;
    });
  }

  return { rows };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "2mb" }));

  // Unified Student Career State
  app.get("/api/state", (_req, res) => {
    res.json(careerStore.getState());
  });

  app.post("/api/state/reset", (_req, res) => {
    const next = careerStore.resetSample();
    res.json(next);
  });

  app.post("/api/state/profile", (req, res) => {
    const profile = req.body as Partial<StudentProfile>;
    const updated = careerStore.updateState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...profile },
    }));
    careerStore.addEvent(
      "settings",
      "ProfileUpdated",
      `Updated student profile for ${updated.profile.name} (${updated.profile.targetRole})`
    );
    res.json(careerStore.getState());
  });

  // Daily Tasks
  app.post("/api/tasks/toggle", (req, res) => {
    const { taskId } = req.body as { taskId: string };
    careerStore.updateState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((t) =>
        t.id === taskId ? { ...t, completed: !t.completed } : t
      ),
    }));
    res.json(careerStore.getState());
  });

  app.post("/api/tasks/add", (req, res) => {
    const { title, category = "Learning", estimatedMinutes = 20 } = req.body as Partial<DailyTask>;
    if (!title?.trim()) {
      res.status(400).json({ error: "Task title is required." });
      return;
    }
    const newTask: DailyTask = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      category: category as DailyTask["category"],
      estimatedMinutes: Number(estimatedMinutes) || 20,
      targetModule: category === "Coding" ? "arena" : category === "Project" ? "projects" : "learning",
      completed: false,
    };
    careerStore.updateState((prev) => ({
      ...prev,
      dailyTasks: [newTask, ...prev.dailyTasks],
    }));
    res.json(careerStore.getState());
  });

  // Learning Path Progress
  app.post("/api/learning/toggle-topic", (req, res) => {
    const { topicId, setCurrentOnly } = req.body as {
      topicId: string;
      setCurrentOnly?: boolean;
    };
    const topic = ALL_LEARNING_TOPICS.find((t) => t.id === topicId);
    if (!topic) {
      res.status(404).json({ error: "Learning topic not found." });
      return;
    }

    careerStore.updateState((prev) => {
      const completedSet = new Set(prev.learningProgress.completedTopicIds);
      let lastCompleted = prev.learningProgress.lastCompletedTopicId;
      let currentTopicId = topicId;

      if (!setCurrentOnly) {
        if (completedSet.has(topicId)) {
          completedSet.delete(topicId);
        } else {
          completedSet.add(topicId);
          lastCompleted = topicId;
          const idx = ALL_LEARNING_TOPICS.findIndex((t) => t.id === topicId);
          const nextUnfinished = ALL_LEARNING_TOPICS.slice(idx + 1).find(
            (t) => !completedSet.has(t.id)
          );
          if (nextUnfinished) currentTopicId = nextUnfinished.id;
        }
      }

      return {
        ...prev,
        learningProgress: {
          ...prev.learningProgress,
          completedTopicIds: Array.from(completedSet),
          currentTopicId,
          lastCompletedTopicId: lastCompleted,
        },
      };
    });

    if (!setCurrentOnly) {
      careerStore.addEvent("learning", "TopicUpdated", `Updated lesson progress: ${topic.title}`);
    }
    res.json(careerStore.getState());
  });

  app.post("/api/learning/quiz", (req, res) => {
    const { topicId, scorePct } = req.body as { topicId: string; scorePct: number };
    const topic = ALL_LEARNING_TOPICS.find((t) => t.id === topicId);
    careerStore.updateState((prev) => ({
      ...prev,
      learningProgress: {
        ...prev.learningProgress,
        quizScores: { ...prev.learningProgress.quizScores, [topicId]: scorePct },
      },
    }));
    if (topic) {
      careerStore.addEvent("learning", "QuizRecorded", `Scored ${scorePct}% on ${topic.title} quiz`);
    }
    res.json(careerStore.getState());
  });

  // Coding Arena — Real JS sandboxed execution (node:vm) & SQL table evaluator; explicit Demo mode for C/Python/Java
  app.post("/api/arena/run", (req, res) => {
    const { problemId, code } = req.body as { problemId: string; code: string };
    const problem = CODING_PROBLEMS.find((p) => p.id === problemId);
    if (!problem) {
      res.status(404).json({ error: "Coding problem not found." });
      return;
    }

    if (problem.language === "javascript" && problem.testCases) {
      const logs: string[] = [];
      const results: Array<{
        label: string;
        passed: boolean;
        expected: string;
        actual: string;
      }> = [];

      try {
        const sandbox = {
          console: {
            log: (...args: unknown[]) =>
              logs.push(args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ")),
          },
          Math,
          JSON,
          Array,
          Object,
          String,
          Number,
          Boolean,
          Set,
          Map,
        };
        const context = vm.createContext(sandbox);
        vm.runInContext(code, context, { timeout: 400 });

        const fnName = problem.functionName || "solve";
        const fnExists = vm.runInContext(`typeof ${fnName} === "function"`, context, { timeout: 100 });
        if (!fnExists) {
          res.json({
            executed: true,
            executionMode: "live-js",
            passedAll: false,
            stdout: logs.join("\n"),
            error: `Expected a function named \`${fnName}\`.`,
            results: [],
            state: careerStore.getState(),
          });
          return;
        }

        for (const tc of problem.testCases) {
          const actualRaw = vm.runInContext(
            `JSON.stringify(${fnName}(...${tc.argsJson}))`,
            context,
            { timeout: 300 }
          );
          const normActual = String(actualRaw ?? "undefined");
          const normExpected = tc.expectedJson.replace(/\s+/g, "");
          const passed = normActual.replace(/\s+/g, "") === normExpected;
          results.push({
            label: tc.label,
            passed,
            expected: tc.expectedJson,
            actual: normActual,
          });
        }
      } catch (err) {
        res.json({
          executed: true,
          executionMode: "live-js",
          passedAll: false,
          stdout: logs.join("\n"),
          error: err instanceof Error ? err.message : "Runtime execution error",
          results: [],
          state: careerStore.getState(),
        });
        return;
      }

      const passedCount = results.filter((r) => r.passed).length;
      const passedAll = results.length > 0 && passedCount === results.length;

      careerStore.updateState((prev) => {
        const attempted = Array.from(new Set([...prev.arenaProgress.attemptedProblemIds, problem.id]));
        const solved = passedAll
          ? Array.from(new Set([...prev.arenaProgress.solvedProblemIds, problem.id]))
          : prev.arenaProgress.solvedProblemIds;
        return {
          ...prev,
          arenaProgress: {
            ...prev.arenaProgress,
            attemptedProblemIds: attempted,
            solvedProblemIds: solved,
            codingStreak: passedAll
              ? Math.max(prev.arenaProgress.codingStreak, solved.length)
              : prev.arenaProgress.codingStreak,
            submissions: [
              {
                id: `sub-${Date.now()}`,
                problemId: problem.id,
                problemTitle: problem.title,
                language: problem.language,
                passed: passedAll,
                passedCount,
                totalCount: results.length,
                executionMode: "live-js" as const,
                timestamp: new Date().toISOString(),
              },
              ...prev.arenaProgress.submissions,
            ].slice(0, 20),
          },
        };
      });

      if (passedAll) {
        careerStore.addEvent("arena", "ProblemSolved", `Passed all JS test cases for ${problem.title}`);
      }

      res.json({
        executed: true,
        executionMode: "live-js",
        passedAll,
        stdout: logs.join("\n"),
        results,
        state: careerStore.getState(),
      });
      return;
    }

    if (problem.language === "sql") {
      const evalRes = evaluateSqlSelect(code);
      if (evalRes.error) {
        res.json({
          executed: true,
          executionMode: "live-sql",
          passedAll: false,
          stdout: "",
          error: evalRes.error,
          results: [],
          sqlRows: [],
          state: careerStore.getState(),
        });
        return;
      }

      const expectedRows = [
        { name: "Akshara", cgpa: 9.1 },
        { name: "Kabir", cgpa: 8.8 },
        { name: "Rhea", cgpa: 8.6 },
      ];
      const passedAll = JSON.stringify(evalRes.rows) === JSON.stringify(expectedRows);

      careerStore.updateState((prev) => {
        const attempted = Array.from(new Set([...prev.arenaProgress.attemptedProblemIds, problem.id]));
        const solved = passedAll
          ? Array.from(new Set([...prev.arenaProgress.solvedProblemIds, problem.id]))
          : prev.arenaProgress.solvedProblemIds;
        return {
          ...prev,
          arenaProgress: {
            ...prev.arenaProgress,
            attemptedProblemIds: attempted,
            solvedProblemIds: solved,
            submissions: [
              {
                id: `sub-${Date.now()}`,
                problemId: problem.id,
                problemTitle: problem.title,
                language: "sql",
                passed: passedAll,
                passedCount: passedAll ? 1 : 0,
                totalCount: 1,
                executionMode: "live-sql" as const,
                timestamp: new Date().toISOString(),
              },
              ...prev.arenaProgress.submissions,
            ].slice(0, 20),
          },
        };
      });

      res.json({
        executed: true,
        executionMode: "live-sql",
        passedAll,
        stdout: JSON.stringify(evalRes.rows, null, 2),
        sqlRows: evalRes.rows,
        results: [
          {
            label: "Matched CSE students with CGPA >= 8.5 descending",
            passed: passedAll,
            expected: JSON.stringify(expectedRows),
            actual: JSON.stringify(evalRes.rows),
          },
        ],
        state: careerStore.getState(),
      });
      return;
    }

    // Honest Demo Mode for C / Python / Java (no compiler execution backend configured)
    res.json({
      executed: false,
      executionMode: "guided-demo",
      passedAll: false,
      stdout: "",
      results: [],
      demoNotice: `Interactive Guided Mode (Demo): Live server compilation is not configured for ${problem.language.toUpperCase()}. Switch to JavaScript or SQL for live test-case execution, or review the hints and solution explanation below.`,
      state: careerStore.getState(),
    });
  });

  // Tech Games
  app.post("/api/games/complete", (req, res) => {
    const { challengeId, points, badgeReward } = req.body as {
      challengeId: string;
      points: number;
      badgeReward?: string;
    };
    careerStore.updateState((prev) => {
      const alreadyCompleted = prev.gameProgress.completedChallengeIds.includes(challengeId);
      const nextPoints = alreadyCompleted
        ? prev.gameProgress.points
        : prev.gameProgress.points + (Number(points) || 25);
      const nextLevel = Math.max(1, Math.floor(nextPoints / 100) + 1);
      const nextBadges =
        badgeReward && !prev.gameProgress.earnedBadges.includes(badgeReward)
          ? [...prev.gameProgress.earnedBadges, badgeReward]
          : prev.gameProgress.earnedBadges;
      return {
        ...prev,
        gameProgress: {
          points: nextPoints,
          level: nextLevel,
          completedChallengeIds: alreadyCompleted
            ? prev.gameProgress.completedChallengeIds
            : [...prev.gameProgress.completedChallengeIds, challengeId],
          earnedBadges: nextBadges,
        },
      };
    });
    careerStore.addEvent("games", "ChallengeCompleted", `Completed Tech Game challenge (${challengeId})`);
    res.json(careerStore.getState());
  });

  // Skill Assessment
  app.post("/api/assessment/submit", (req, res) => {
    const record = req.body as Omit<AssessmentResultRecord, "id" | "takenAt">;
    const saved: AssessmentResultRecord = {
      ...record,
      id: `assess-${Date.now()}`,
      takenAt: new Date().toISOString(),
    };
    careerStore.updateState((prev) => {
      // Also synchronize skills and roadmap suggestion when a domain score is high or low
      const updatedSkills = prev.skills.map((s) => {
        if (saved.domainName.includes("Programming") && s.id === "sk-1") {
          return { ...s, status: (saved.scorePct >= 75 ? "verified" : "developing") as SkillLevel };
        }
        if (saved.domainName.includes("Web") && s.id === "sk-3") {
          return { ...s, status: (saved.scorePct >= 75 ? "verified" : "developing") as SkillLevel };
        }
        if (saved.domainName.includes("Data Structures") && s.id === "sk-6") {
          return {
            ...s,
            status: (saved.scorePct >= 75 ? "verified" : saved.scorePct >= 40 ? "developing" : "missing") as SkillLevel,
          };
        }
        if (saved.domainName.includes("Database") && s.id === "sk-5") {
          return { ...s, status: (saved.scorePct >= 75 ? "verified" : "developing") as SkillLevel };
        }
        return s;
      });
      return {
        ...prev,
        assessmentResults: [saved, ...prev.assessmentResults],
        skills: updatedSkills,
      };
    });
    careerStore.addEvent(
      "assessment",
      "AssessmentGraded",
      `Scored ${saved.scorePct}% on ${saved.domainName} skill assessment`
    );
    res.json({ result: saved, state: careerStore.getState() });
  });

  // Module: Career Explorer
  app.post("/api/ai/discover", async (req, res) => {
    try {
      const { reflection } = req.body as { reflection?: string };
      const tracks = await runCareerDiscovery(careerStore.getState(), reflection);
      careerStore.updateState((prev) => ({ ...prev, discoveryTracks: tracks }));
      careerStore.addEvent(
        "explorer",
        "CareerTracksSynthesized",
        `Generated ${tracks.length} personalized career paths led by ${tracks[0]?.roleTitle ?? "custom track"}`
      );
      res.json({ tracks, state: careerStore.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/discovery/adopt", (req, res) => {
    const { roleTitle, careerGoalId } = req.body as { roleTitle: string; careerGoalId?: string };
    if (!roleTitle?.trim()) {
      res.status(400).json({ error: "roleTitle is required" });
      return;
    }
    careerStore.updateState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        targetRole: roleTitle.trim(),
        careerGoalId: careerGoalId || prev.profile.careerGoalId,
      },
    }));
    careerStore.addEvent("explorer", "TargetRoleAdopted", `Selected career goal: ${roleTitle}`);
    res.json(careerStore.getState());
  });

  // Skill Gap Diagnostics (Gemini AI)
  app.post("/api/ai/skill-gap", async (req, res) => {
    try {
      const { evidenceText } = req.body as { evidenceText?: string };
      const skills = await runSkillGapDiagnostics(
        careerStore.getState(),
        evidenceText || careerStore.getState().profile.courseworkAndExperience
      );
      careerStore.updateState((prev) => ({ ...prev, skills }));
      careerStore.addEvent("assessment", "SkillGapDiagnosed", `Evaluated ${skills.length} target skills`);
      res.json({ skills, state: careerStore.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/skills/status", (req, res) => {
    const { skillId, status } = req.body as { skillId: string; status: SkillLevel };
    careerStore.updateState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === skillId ? { ...s, status } : s)),
    }));
    res.json(careerStore.getState());
  });

  // Adaptive Roadmap Milestones
  app.post("/api/ai/roadmap", async (req, res) => {
    try {
      const { weeklyHours = 6, horizonWeeks = 4 } = req.body as {
        weeklyHours?: number;
        horizonWeeks?: number;
      };
      const roadmap = await runRoadmapGeneration(
        careerStore.getState(),
        Number(weeklyHours) || 6,
        Number(horizonWeeks) || 4
      );
      careerStore.updateState((prev) => ({ ...prev, roadmap }));
      careerStore.addEvent(
        "learning",
        "RoadmapGenerated",
        `Generated ${horizonWeeks}-week adaptive study plan (${roadmap.length} milestones)`
      );
      res.json({ roadmap, state: careerStore.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/roadmap/toggle", (req, res) => {
    const { milestoneId } = req.body as { milestoneId: string };
    let toggledTitle = "";
    let completed = false;
    careerStore.updateState((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((m) => {
        if (m.id === milestoneId) {
          toggledTitle = m.title;
          completed = !m.completed;
          return { ...m, completed };
        }
        return m;
      }),
    }));
    if (toggledTitle) {
      careerStore.addEvent(
        "learning",
        completed ? "MilestoneCompleted" : "MilestoneReopened",
        `${completed ? "Completed" : "Reopened"}: ${toggledTitle}`
      );
    }
    res.json(careerStore.getState());
  });

  // Project Lab CRUD + AI Spec/STAR
  app.post("/api/projects/create", (req, res) => {
    const body = req.body as Partial<PortfolioProject> & { checklistSteps?: string[] };
    if (!body.title?.trim()) {
      res.status(400).json({ error: "Project title is required." });
      return;
    }
    const newProject: PortfolioProject = {
      id: `proj-${Date.now()}`,
      title: body.title.trim(),
      level: body.level || "Beginner",
      track: body.track || "Full-Stack",
      targetSkill: body.targetSkill || "Full-Stack Engineering",
      technologies: body.technologies || ["React", "TypeScript"],
      scopeSummary: body.scopeSummary || "Student build project.",
      architectureNotes: body.architectureNotes || "Clean modular architecture.",
      features: body.features || [],
      learningObjectives: body.learningObjectives || [],
      checklist: (body.checklistSteps || body.checklist?.map((c) => c.label) || [
        "Set up repository & structure",
        "Implement core features",
        "Write clear README",
      ]).map((label, i) => ({ id: `step-${Date.now()}-${i}`, label, done: false })),
      githubUrl: body.githubUrl || "",
      liveDemoUrl: body.liveDemoUrl || "",
      status: body.status || "in_progress",
      aiFeedback: "",
      starBullets: [],
    };
    careerStore.updateState((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
    }));
    careerStore.addEvent("projects", "ProjectAdded", `Added project "${newProject.title}" to Project Lab`);
    res.json(careerStore.getState());
  });

  app.post("/api/projects/toggle-step", (req, res) => {
    const { projectId, stepId } = req.body as { projectId: string; stepId: string };
    careerStore.updateState((prev) => ({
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
    res.json(careerStore.getState());
  });

  app.post("/api/projects/update", (req, res) => {
    const { projectId, githubUrl, status } = req.body as {
      projectId: string;
      githubUrl?: string;
      status?: PortfolioProject["status"];
    };
    careerStore.updateState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              githubUrl: githubUrl !== undefined ? githubUrl : p.githubUrl,
              status: status !== undefined ? status : p.status,
            }
          : p
      ),
    }));
    res.json(careerStore.getState());
  });

  app.post("/api/ai/project-lab", async (req, res) => {
    try {
      const { mode, projectTitle, targetSkill, architectureSummary, impactNotes } = req.body as {
        mode: "scaffold" | "review";
        projectTitle?: string;
        targetSkill?: string;
        architectureSummary?: string;
        impactNotes?: string;
      };

      const analysis = await runProjectLabAnalysis(careerStore.getState(), mode, {
        projectTitle,
        targetSkill,
        architectureSummary,
        impactNotes,
      });

      const projId = `proj-${Date.now()}`;
      const newProject: PortfolioProject = {
        id: projId,
        title: analysis.title,
        level: "Intermediate",
        track: "Full-Stack",
        targetSkill: analysis.targetSkill,
        technologies: ["React", "TypeScript", "Node.js"],
        scopeSummary: analysis.scopeSummary,
        architectureNotes: analysis.architectureNotes,
        features: ["Core implementation", "Documented README"],
        learningObjectives: [analysis.targetSkill],
        checklist: [
          { id: `chk-${Date.now()}-1`, label: "Scaffold repo & data models", done: mode === "review" },
          { id: `chk-${Date.now()}-2`, label: "Implement core endpoints & UI", done: mode === "review" },
          { id: `chk-${Date.now()}-3`, label: "Document metrics & README", done: mode === "review" },
        ],
        githubUrl: "",
        status: mode === "review" ? "reviewed" : "planned",
        aiFeedback: analysis.aiFeedback,
        starBullets: [
          {
            id: `star-${Date.now()}`,
            projectId: projId,
            projectTitle: analysis.title,
            ...analysis.starBullet,
          },
        ],
      };

      careerStore.updateState((prev) => ({
        ...prev,
        projects: [newProject, ...prev.projects],
      }));

      careerStore.addEvent(
        "projects",
        mode === "review" ? "StarBulletExtracted" : "ProjectScaffolded",
        `${mode === "review" ? "Reviewed" : "Scaffolded"} "${newProject.title}"`
      );

      res.json({ project: newProject, state: careerStore.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Resume Studio Save & AI Tailoring
  app.post("/api/resume/save", (req, res) => {
    const patch = req.body as Partial<ResumeVersion>;
    careerStore.updateState((prev) => ({
      ...prev,
      resume: { ...prev.resume, ...patch, updatedAt: new Date().toISOString() },
    }));
    careerStore.addEvent("resume", "ResumeSaved", "Saved updates to Resume Studio");
    res.json(careerStore.getState());
  });

  app.post("/api/ai/resume-tailor", async (req, res) => {
    try {
      const { targetCompanyRole, jobDescription } = req.body as {
        targetCompanyRole: string;
        jobDescription: string;
      };
      if (!targetCompanyRole?.trim() || !jobDescription?.trim()) {
        res.status(400).json({ error: "Target role and job description are required." });
        return;
      }

      const resume = await runResumeTailoring(
        careerStore.getState(),
        targetCompanyRole.trim(),
        jobDescription.trim()
      );
      careerStore.updateState((prev) => ({ ...prev, resume }));
      careerStore.addEvent("resume", "ResumeTailored", `Tailored resume for ${resume.targetCompanyRole}`);
      res.json({ resume, state: careerStore.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Opportunity Hub Save/Status + Gemini Embedding Match
  app.post("/api/opportunities/update", (req, res) => {
    const { opportunityId, saved, applicationStatus } = req.body as {
      opportunityId: string;
      saved?: boolean;
      applicationStatus?: OpportunityApplicationStatus;
    };
    careerStore.updateState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === opportunityId
          ? {
              ...o,
              saved: saved !== undefined ? saved : o.saved,
              applicationStatus:
                applicationStatus !== undefined ? applicationStatus : o.applicationStatus,
            }
          : o
      ),
    }));
    res.json(careerStore.getState());
  });

  app.post("/api/opportunities/add", (req, res) => {
    const { company, role, category = "Internship", location = "Remote", deadline = "Rolling", description = "", requiredSkills = [] } =
      req.body as Partial<OpportunityItem>;
    if (!company?.trim() || !role?.trim()) {
      res.status(400).json({ error: "Company/Organization and Role/Title are required." });
      return;
    }
    const added: OpportunityItem = {
      id: `opp-${Date.now()}`,
      company: company.trim(),
      role: role.trim(),
      category: category as OpportunityCategory,
      sourceType: "User Added",
      location,
      type: category,
      deadline,
      description,
      requiredSkills,
      saved: true,
      applicationStatus: "Saved",
      matchScore: null,
      matchRationale: "Added by you — click Re-score Opportunities to rank via embeddings.",
      missingPrerequisites: [],
    };
    careerStore.updateState((prev) => ({
      ...prev,
      opportunities: [added, ...prev.opportunities],
    }));
    careerStore.addEvent("opportunities", "OpportunityAdded", `Saved ${added.role} at ${added.company}`);
    res.json(careerStore.getState());
  });

  app.post("/api/ai/match-opportunities", async (req, res) => {
    try {
      const list = careerStore.getState().opportunities;
      const ranked = await runOpportunityMatching(careerStore.getState(), list);
      careerStore.updateState((prev) => ({ ...prev, opportunities: ranked }));
      careerStore.addEvent(
        "opportunities",
        "OpportunitiesRanked",
        `Ranked ${ranked.length} opportunities via gemini-embedding-2`
      );
      res.json({ opportunities: ranked, state: careerStore.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Mock Interviews
  app.post("/api/ai/mock-interview/start", async (req, res) => {
    try {
      const { focusArea, interviewType, targetCompany } = req.body as {
        focusArea: string;
        interviewType: "behavioral" | "technical" | "system_design";
        targetCompany: string;
      };

      const openingQuestion = await runMockInterviewTurn(careerStore.getState(), {
        focusArea: focusArea || "Full-Stack Fundamentals",
        interviewType: interviewType || "technical",
        targetCompany: targetCompany || "Software Engineering Team",
        turns: [],
      });

      const session: InterviewSession = {
        id: `int-${Date.now()}`,
        focusArea: focusArea || "Full-Stack Fundamentals",
        interviewType: interviewType || "technical",
        targetCompany: targetCompany || "Software Engineering Team",
        turns: [
          {
            role: "interviewer",
            content: openingQuestion,
            timestamp: new Date().toISOString(),
          },
        ],
        evaluation: null,
        createdAt: new Date().toISOString(),
      };

      careerStore.updateState((prev) => ({
        ...prev,
        interviews: [session, ...prev.interviews],
      }));
      careerStore.addEvent(
        "interviews",
        "MockInterviewStarted",
        `Started ${session.interviewType} mock for ${session.targetCompany}`
      );
      res.json({ session, state: careerStore.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/ai/mock-interview/turn", async (req, res) => {
    try {
      const { sessionId, answer } = req.body as { sessionId: string; answer: string };
      const current = careerStore.getState().interviews.find((i) => i.id === sessionId);
      if (!current) {
        res.status(404).json({ error: "Interview session not found." });
        return;
      }

      const candidateTurn: InterviewTurn = {
        role: "candidate",
        content: answer,
        timestamp: new Date().toISOString(),
      };
      const updatedTurns = [...current.turns, candidateTurn];

      const followUp = await runMockInterviewTurn(careerStore.getState(), {
        focusArea: current.focusArea,
        interviewType: current.interviewType,
        targetCompany: current.targetCompany,
        turns: updatedTurns,
      });

      const interviewerTurn: InterviewTurn = {
        role: "interviewer",
        content: followUp,
        timestamp: new Date().toISOString(),
      };

      const finalTurns = [...updatedTurns, interviewerTurn];
      careerStore.updateState((prev) => ({
        ...prev,
        interviews: prev.interviews.map((i) =>
          i.id === sessionId ? { ...i, turns: finalTurns } : i
        ),
      }));

      res.json({
        session: careerStore.getState().interviews.find((i) => i.id === sessionId),
        state: careerStore.getState(),
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/ai/mock-interview/evaluate", async (req, res) => {
    try {
      const { sessionId } = req.body as { sessionId: string };
      const current = careerStore.getState().interviews.find((i) => i.id === sessionId);
      if (!current) {
        res.status(404).json({ error: "Interview session not found." });
        return;
      }

      const evaluation = await runMockInterviewEvaluation(careerStore.getState(), {
        focusArea: current.focusArea,
        interviewType: current.interviewType,
        targetCompany: current.targetCompany,
        turns: current.turns,
      });

      careerStore.updateState((prev) => ({
        ...prev,
        interviews: prev.interviews.map((i) =>
          i.id === sessionId ? { ...i, evaluation } : i
        ),
      }));

      careerStore.addEvent(
        "interviews",
        "MockInterviewEvaluated",
        `Graded ${current.targetCompany} mock (${evaluation.technicalDepthScore.toFixed(1)}/5 depth)`
      );

      res.json({
        evaluation,
        session: careerStore.getState().interviews.find((i) => i.id === sessionId),
        state: careerStore.getState(),
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // AI Career Coach
  app.post("/api/ai/agent", async (req, res) => {
    try {
      const { message } = req.body as { message: string };
      if (!message?.trim()) {
        res.status(400).json({ error: "Message is required." });
        return;
      }

      const userMsg: AgentMessage = {
        id: `msg-${Date.now()}-u`,
        role: "user",
        text: message.trim(),
        timestamp: new Date().toISOString(),
      };

      careerStore.updateState((prev) => ({
        ...prev,
        agentMessages: [...prev.agentMessages, userMsg],
      }));

      const agentOutput = await runCentralCareerAgent(careerStore.getState(), message.trim());

      const executedTools = (agentOutput.toolActions ?? []).map((t) => {
        if (t.action_name === "add_roadmap_milestone" && !t.requires_user_confirmation) {
          try {
            const p = JSON.parse(t.parameters_json);
            if (p.title) {
              careerStore.updateState((prev) => ({
                ...prev,
                roadmap: [
                  ...prev.roadmap,
                  {
                    id: `rm-${Date.now()}`,
                    week: Number(p.week) || prev.roadmap.length + 1,
                    title: String(p.title),
                    description: String(p.description || ""),
                    linkedSkill: String(p.linkedSkill || prev.profile.targetRole),
                    estimatedHours: Number(p.estimatedHours) || 4,
                    deliverable: String(p.deliverable || "Completed sprint milestone"),
                    completed: false,
                  },
                ],
              }));
              return { ...t, executed: true, executionNote: "Added milestone to Learning Roadmap" };
            }
          } catch {
            // ignore parse failure
          }
        }
        return t;
      });

      const botMsg: AgentMessage = {
        id: `msg-${Date.now()}-a`,
        role: "agent",
        ...agentOutput,
        toolActions: executedTools,
        timestamp: new Date().toISOString(),
      };

      careerStore.updateState((prev) => ({
        ...prev,
        agentMessages: [...prev.agentMessages, botMsg],
      }));

      careerStore.addEvent(
        "agent",
        "CoachResponded",
        `AI Career Coach answered "${agentOutput.intent ?? "student inquiry"}"`
      );

      res.json({ reply: botMsg, state: careerStore.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/ai/agent/execute-tool", (req, res) => {
    const { messageId, actionIndex } = req.body as { messageId: string; actionIndex: number };
    const state = careerStore.getState();
    const msg = state.agentMessages.find((m) => m.id === messageId);
    const tool = msg?.toolActions?.[actionIndex];

    if (!msg || !tool) {
      res.status(404).json({ error: "Tool action not found" });
      return;
    }

    let note = "Action confirmed";
    if (tool.action_name === "add_roadmap_milestone") {
      try {
        const p = JSON.parse(tool.parameters_json);
        careerStore.updateState((prev) => ({
          ...prev,
          roadmap: [
            ...prev.roadmap,
            {
              id: `rm-${Date.now()}`,
              week: Number(p.week) || prev.roadmap.length + 1,
              title: String(p.title || "Coach-Scheduled Milestone"),
              description: String(p.description || ""),
              linkedSkill: String(p.linkedSkill || prev.profile.targetRole),
              estimatedHours: Number(p.estimatedHours) || 4,
              deliverable: String(p.deliverable || "Verified artifact"),
              completed: false,
            },
          ],
        }));
        note = "Added milestone to Learning Roadmap";
      } catch {
        note = "Could not parse milestone payload";
      }
    }

    careerStore.updateState((prev) => ({
      ...prev,
      agentMessages: prev.agentMessages.map((m) =>
        m.id === messageId
          ? {
              ...m,
              toolActions: m.toolActions?.map((ta, idx) =>
                idx === actionIndex ? { ...ta, executed: true, executionNote: note } : ta
              ),
            }
          : m
      ),
    }));

    careerStore.addEvent("agent", "ToolActionConfirmed", `${tool.action_name}: ${note}`);
    res.json(careerStore.getState());
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerOS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
