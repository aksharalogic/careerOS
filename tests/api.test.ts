// @vitest-environment node
import fs from "node:fs";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../server/app";
import type { GeminiService } from "../server/routes/aiRoutes";
import { createCareerStore } from "../server/store";
import type { OpportunityItem } from "../src/types/career";

function createMockAiService(): GeminiService {
  return {
    runCareerDiscovery: vi.fn(async () => [
      {
        id: "track-mock-1",
        roleTitle: "AI & ML Engineer",
        fitScore: 93,
        whyItFits: "Strong match for **Python** and math coursework.",
        summary: "Builds and evaluates applied ML systems.",
        dayInTheLife: "Evaluate model outputs and clean training datasets.",
        coreSkills: ["Python", "ML Evaluation"],
        entryRoles: ["ML Engineering Intern"],
        bridgeSkills: ["PyTorch", "Model Evaluation"],
        sampleProblems: ["Build a sentiment classifier"],
        recommendedNextSteps: ["Complete Stage 4 API module"],
      },
    ]),
    runSkillGapDiagnostics: vi.fn(async (state) => state.skills),
    runRoadmapGeneration: vi.fn(async (state) => state.roadmap),
    runProjectLabAnalysis: vi.fn(async (_state, _mode, input) => ({
      title: input.projectTitle || "API Health Monitor",
      targetSkill: input.targetSkill || "REST APIs",
      scopeSummary: "Lightweight endpoint monitor built for B.Tech coursework.",
      architectureNotes: "- Express API\n- SQLite storage",
      aiFeedback: "### Review\n- Clear separation of concerns",
      starBullet: {
        situation: "Campus apps lacked uptime tracking",
        task: "Build an endpoint monitor",
        action: "Implemented scheduled Express checks",
        result: "Cut debugging time by 40%",
        resumeBullet: "Built API Health Monitor with Express checks, reducing issue triage time by 40%.",
      },
    })),
    runResumeTailoring: vi.fn(async (state, targetCompanyRole) => ({
      ...state.resume,
      targetCompanyRole,
      tailoredSummary: "B.Tech CSE builder focused on TypeScript, React, and Express APIs.",
      atsKeywordsMatched: ["React", "TypeScript", "SQL"],
      atsKeywordsMissing: ["Docker"],
      truthfulnessCheck: "- Verified against Project Lab builds.",
    })),
    runOpportunityMatching: vi.fn(async (_state, opportunities: OpportunityItem[]) =>
      opportunities.map((o: OpportunityItem, idx: number) => ({
        ...o,
        matchScore: 92 - idx * 3,
        matchRationale: "Matches React and SQL foundations.",
      }))
    ),
    runMockInterviewTurn: vi.fn(async (_state, session) =>
      session.turns.length === 0
        ? "Walk me through how you structure React state."
        : "Good explanation. How would you prevent unnecessary re-renders?"
    ),
    runMockInterviewEvaluation: vi.fn(async () => ({
      clarityScore: 4.5,
      technicalDepthScore: 4.3,
      starStructureScore: 4.1,
      overallSummary: "- Concise structure\n- Clear component boundaries",
      strengths: ["Clear mental model"],
      improvements: ["Include concrete complexity metrics"],
      recommendedDrill: "Practice React memoization patterns.",
    })),
    runCentralCareerAgent: vi.fn(async () => ({
      intent: "study_plan",
      text: "### Next Step\n- Focus on **Two Pointers** and **SQL Joins** this week.",
      reasoningSummary: "Checked completed Stage 1-4 topics.",
      toolActions: [
        {
          module: "learning",
          action_name: "add_roadmap_milestone",
          parameters_json: JSON.stringify({
            week: 5,
            title: "Practice Two Pointers",
            description: "Solve 4 array problems",
            linkedSkill: "Algorithms",
            estimatedHours: 4,
            deliverable: "4 Arena passes",
          }),
          requires_user_confirmation: true,
        },
      ],
      nextUiCards: [
        {
          module: "arena",
          title: "Open Coding Arena",
          cta_label: "Practice now",
          deep_link_route: "arena",
          priority: "high" as const,
        },
      ],
    })),
  };
}

function withTestServer(aiService?: GeminiService) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "careeros-vitest-"));
  const tmpFile = path.join(tmpDir, "state.json");
  const store = createCareerStore(tmpFile);
  const app = createApp(store, aiService);
  const server = app.listen(0);
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    close: async () => {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}

async function apiJson<T>(url: string, method: "GET" | "POST", body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json()) as T;
  return { status: res.status, data };
}

describe("CareerOS API integration", () => {
  let activeClose: (() => Promise<void>) | null = null;

  afterEach(async () => {
    if (activeClose) {
      await activeClose();
      activeClose = null;
    }
  });

  it("handles malformed JSON bodies with clean 400 error", async () => {
    const srv = withTestServer(createMockAiService());
    activeClose = srv.close;

    const res = await fetch(`${srv.baseUrl}/api/state/profile`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).toMatch(/Malformed JSON/i);
  });

  it("persists workspace state across tasks, arena, projects, opportunities, and reset", async () => {
    const srv = withTestServer(createMockAiService());
    activeClose = srv.close;

    const initial = await apiJson<any>(`${srv.baseUrl}/api/state`, "GET");
    expect(initial.status).toBe(200);
    expect(initial.data.profile.name).toBe("Akshara");

    const badUrl = await apiJson<any>(`${srv.baseUrl}/api/state/profile`, "POST", {
      githubUrl: "javascript:alert(1)",
    });
    expect(badUrl.status).toBe(400);

    const goodProfile = await apiJson<any>(`${srv.baseUrl}/api/state/profile`, "POST", {
      dailyGoalMinutes: 60,
      theme: "dark",
      githubUrl: "https://github.com/akshara-dev",
    });
    expect(goodProfile.status).toBe(200);
    expect(goodProfile.data.profile.dailyGoalMinutes).toBe(60);
    expect(goodProfile.data.profile.theme).toBe("dark");

    const addedTask = await apiJson<any>(`${srv.baseUrl}/api/tasks/add`, "POST", {
      title: "Review Stack and Queue problems",
      category: "Coding",
      estimatedMinutes: 30,
    });
    expect(addedTask.status).toBe(200);
    const createdTaskId = addedTask.data.dailyTasks[0].id;
    const toggledTask = await apiJson<any>(`${srv.baseUrl}/api/tasks/toggle`, "POST", {
      taskId: createdTaskId,
    });
    expect(toggledTask.status).toBe(200);
    expect(toggledTask.data.dailyTasks[0].completed).toBe(true);

    const quizRes = await apiJson<any>(`${srv.baseUrl}/api/learning/quiz`, "POST", {
      topicId: "s1-logic",
      scorePct: 150,
    });
    expect(quizRes.status).toBe(200);
    expect(quizRes.data.learningProgress.quizScores["s1-logic"]).toBe(100);

    const arenaRes = await apiJson<any>(`${srv.baseUrl}/api/arena/run`, "POST", {
      problemId: "prob-ds-valid-parens",
      code: `function solve(s) {
        const stack = [];
        const map = { ')': '(', ']': '[', '}': '{' };
        for (const ch of s) {
          if (ch === '(' || ch === '[' || ch === '{') stack.push(ch);
          else if (stack.pop() !== map[ch]) return false;
        }
        return stack.length === 0;
      }`,
    });
    expect(arenaRes.status).toBe(200);
    expect(arenaRes.data.passedAll).toBe(true);
    expect(arenaRes.data.state.arenaProgress.solvedProblemIds).toContain("prob-ds-valid-parens");

    const projRes = await apiJson<any>(`${srv.baseUrl}/api/projects/create`, "POST", {
      title: "Campus Notes App",
      level: "Beginner",
      track: "Frontend",
      checklistSteps: ["Build UI"],
      githubUrl: "https://github.com/akshara-dev/campus-notes",
    });
    expect(projRes.status).toBe(200);
    const newProj = projRes.data.projects[0];
    const stepDone = await apiJson<any>(`${srv.baseUrl}/api/projects/toggle-step`, "POST", {
      projectId: newProj.id,
      stepId: newProj.checklist[0].id,
    });
    expect(stepDone.status).toBe(200);
    expect(stepDone.data.projects[0].status).toBe("completed");

    const oppRes = await apiJson<any>(`${srv.baseUrl}/api/opportunities/add`, "POST", {
      company: "Open Source Summer",
      role: "Contributor",
      category: "Internship",
    });
    expect(oppRes.status).toBe(200);
    expect(oppRes.data.opportunities[0].sourceType).toBe("User Added");

    const resetRes = await apiJson<any>(`${srv.baseUrl}/api/state/reset`, "POST");
    expect(resetRes.status).toBe(200);
    expect(resetRes.data.profile.theme).toBe("light");
    expect(resetRes.data.projects).toHaveLength(2);
  });

  it("handles mocked Gemini AI endpoints cleanly without live network calls", async () => {
    const mockAi = createMockAiService();
    const srv = withTestServer(mockAi);
    activeClose = srv.close;

    const discover = await apiJson<any>(`${srv.baseUrl}/api/ai/discover`, "POST", {
      reflection: "I enjoy Python and data modeling",
    });
    expect(discover.status).toBe(200);
    expect(discover.data.tracks[0].roleTitle).toBe("AI & ML Engineer");
    expect(mockAi.runCareerDiscovery).toHaveBeenCalledTimes(1);

    const agentRes = await apiJson<any>(`${srv.baseUrl}/api/ai/agent`, "POST", {
      message: "What should I practice next?",
    });
    expect(agentRes.status).toBe(200);
    expect(agentRes.data.reply.intent).toBe("study_plan");

    const execTool = await apiJson<any>(`${srv.baseUrl}/api/ai/agent/execute-tool`, "POST", {
      messageId: agentRes.data.reply.id,
      actionIndex: 0,
    });
    expect(execTool.status).toBe(200);
    expect(execTool.data.roadmap.some((m: any) => m.title === "Practice Two Pointers")).toBe(true);

    const started = await apiJson<any>(`${srv.baseUrl}/api/ai/mock-interview/start`, "POST", {
      targetCompany: "Full-Stack Team",
      focusArea: "React",
      interviewType: "technical",
    });
    expect(started.status).toBe(200);
    const sessionId = started.data.session.id;

    const turned = await apiJson<any>(`${srv.baseUrl}/api/ai/mock-interview/turn`, "POST", {
      sessionId,
      answer: "I keep state local and lift it only when sibling components share it.",
    });
    expect(turned.status).toBe(200);
    expect(turned.data.session.turns).toHaveLength(3);

    const evaluated = await apiJson<any>(`${srv.baseUrl}/api/ai/mock-interview/evaluate`, "POST", {
      sessionId,
    });
    expect(evaluated.status).toBe(200);
    expect(evaluated.data.evaluation.clarityScore).toBe(4.5);

    const badTailor = await apiJson<any>(`${srv.baseUrl}/api/ai/resume-tailor`, "POST", {
      targetCompanyRole: "",
      jobDescription: "",
    });
    expect(badTailor.status).toBe(400);
  });
});
