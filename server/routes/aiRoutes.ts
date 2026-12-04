import { Router } from "express";
import {
  inspectStudentInput,
  normalizeCareerRole,
} from "../../src/lib/careerPipeline.ts";
import type {
  AgentMessage,
  InterviewSession,
  InterviewTurn,
  PortfolioProject,
} from "../../src/types/career.ts";
import * as defaultGemini from "../gemini.ts";
import type { CareerStore } from "../store.ts";
import { formatApiError } from "../utils/errors.ts";
import { clampNumber, isNonEmptyString, VALID_INTERVIEW_TYPES } from "../validators.ts";

export type GeminiService = Pick<
  typeof defaultGemini,
  | "runCareerDiscovery"
  | "runSkillGapDiagnostics"
  | "runRoadmapGeneration"
  | "runProjectLabAnalysis"
  | "runResumeTailoring"
  | "runOpportunityMatching"
  | "runMockInterviewTurn"
  | "runMockInterviewEvaluation"
  | "runCentralCareerAgent"
>;

export function createAiRouter(
  store: CareerStore,
  ai: GeminiService = defaultGemini
): Router {
  const router = Router();

  router.post("/ai/discover", async (req, res) => {
    try {
      const { reflection } = (req.body ?? {}) as { reflection?: string };
      const check = inspectStudentInput(reflection ?? "");
      if (check.decision === "REJECT") {
        res.status(400).json({ error: check.reason });
        return;
      }
      const tracks = await ai.runCareerDiscovery(
        store.getState(),
        check.sanitizedText || reflection
      );
      store.updateState((prev) => ({ ...prev, discoveryTracks: tracks }));
      store.addEvent(
        "explorer",
        "CareerTracksSynthesized",
        `Generated ${tracks.length} personalized career paths led by ${tracks[0]?.roleTitle ?? "custom track"}`
      );
      res.json({ tracks, state: store.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/skill-gap", async (req, res) => {
    try {
      const { evidenceText } = (req.body ?? {}) as { evidenceText?: string };
      const rawEvidence = evidenceText || store.getState().profile.courseworkAndExperience;
      const check = inspectStudentInput(rawEvidence);
      if (check.decision === "REJECT") {
        res.status(400).json({ error: check.reason });
        return;
      }
      const skills = await ai.runSkillGapDiagnostics(
        store.getState(),
        check.sanitizedText || rawEvidence
      );
      store.updateState((prev) => ({ ...prev, skills }));
      store.addEvent(
        "assessment",
        "SkillGapDiagnosed",
        `Evaluated ${skills.length} target skills`
      );
      res.json({ skills, state: store.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/roadmap", async (req, res) => {
    try {
      const { weeklyHours = 6, horizonWeeks = 4 } = (req.body ?? {}) as {
        weeklyHours?: number;
        horizonWeeks?: number;
      };
      const safeHours = clampNumber(weeklyHours, 2, 40, 6);
      const safeWeeks = clampNumber(horizonWeeks, 1, 12, 4);
      const roadmap = await ai.runRoadmapGeneration(store.getState(), safeHours, safeWeeks);
      store.updateState((prev) => ({ ...prev, roadmap }));
      store.addEvent(
        "learning",
        "RoadmapGenerated",
        `Generated ${safeWeeks}-week adaptive study plan (${roadmap.length} milestones)`
      );
      res.json({ roadmap, state: store.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/project-lab", async (req, res) => {
    try {
      const { mode, projectTitle, targetSkill, architectureSummary, impactNotes } = (req.body ??
        {}) as {
        mode?: "scaffold" | "review";
        projectTitle?: string;
        targetSkill?: string;
        architectureSummary?: string;
        impactNotes?: string;
      };

      const safeMode = mode === "review" ? "review" : "scaffold";
      const analysis = await ai.runProjectLabAnalysis(store.getState(), safeMode, {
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
          {
            id: `chk-${Date.now()}-1`,
            label: "Scaffold repo & data models",
            done: safeMode === "review",
          },
          {
            id: `chk-${Date.now()}-2`,
            label: "Implement core endpoints & UI",
            done: safeMode === "review",
          },
          {
            id: `chk-${Date.now()}-3`,
            label: "Document metrics & README",
            done: safeMode === "review",
          },
        ],
        githubUrl: "",
        status: safeMode === "review" ? "reviewed" : "planned",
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

      store.updateState((prev) => ({
        ...prev,
        projects: [newProject, ...prev.projects],
      }));

      store.addEvent(
        "projects",
        safeMode === "review" ? "StarBulletExtracted" : "ProjectScaffolded",
        `${safeMode === "review" ? "Reviewed" : "Scaffolded"} "${newProject.title}"`
      );

      res.json({ project: newProject, state: store.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/resume-tailor", async (req, res) => {
    try {
      const { targetCompanyRole, jobDescription } = (req.body ?? {}) as {
        targetCompanyRole?: unknown;
        jobDescription?: unknown;
      };
      if (!isNonEmptyString(targetCompanyRole) || !isNonEmptyString(jobDescription)) {
        res.status(400).json({ error: "Target role and job description are required." });
        return;
      }

      const roleNorm = normalizeCareerRole(
        targetCompanyRole.trim(),
        targetCompanyRole.trim(),
        store.getState().profile.careerGoalId
      );
      const jdCheck = inspectStudentInput(jobDescription.trim());
      if (jdCheck.decision === "REJECT") {
        res.status(400).json({ error: jdCheck.reason });
        return;
      }

      const resume = await ai.runResumeTailoring(
        store.getState(),
        roleNorm.known ? roleNorm.canonicalRole : targetCompanyRole.trim(),
        jdCheck.sanitizedText || jobDescription.trim()
      );
      store.updateState((prev) => ({ ...prev, resume }));
      store.addEvent("resume", "ResumeTailored", `Tailored resume for ${resume.targetCompanyRole}`);
      res.json({ resume, state: store.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/match-opportunities", async (_req, res) => {
    try {
      const list = store.getState().opportunities;
      const ranked = await ai.runOpportunityMatching(store.getState(), list);
      store.updateState((prev) => ({ ...prev, opportunities: ranked }));
      store.addEvent(
        "opportunities",
        "OpportunitiesRanked",
        `Ranked ${ranked.length} opportunities via gemini-embedding-2`
      );
      res.json({ opportunities: ranked, state: store.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/mock-interview/start", async (req, res) => {
    try {
      const { focusArea, interviewType, targetCompany } = (req.body ?? {}) as {
        focusArea?: string;
        interviewType?: "behavioral" | "technical" | "system_design";
        targetCompany?: string;
      };
      const safeType = VALID_INTERVIEW_TYPES.has(
        interviewType as "behavioral" | "technical" | "system_design"
      )
        ? interviewType!
        : "technical";
      const safeFocus = isNonEmptyString(focusArea)
        ? focusArea.trim().slice(0, 140)
        : "Full-Stack Fundamentals";
      const safeCompany = isNonEmptyString(targetCompany)
        ? targetCompany.trim().slice(0, 120)
        : "Software Engineering Team";

      const openingQuestion = await ai.runMockInterviewTurn(store.getState(), {
        focusArea: safeFocus,
        interviewType: safeType,
        targetCompany: safeCompany,
        turns: [],
      });

      const session: InterviewSession = {
        id: `int-${Date.now()}`,
        focusArea: safeFocus,
        interviewType: safeType,
        targetCompany: safeCompany,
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

      store.updateState((prev) => ({
        ...prev,
        interviews: [session, ...prev.interviews],
      }));
      store.addEvent(
        "interviews",
        "MockInterviewStarted",
        `Started ${session.interviewType} mock for ${session.targetCompany}`
      );
      res.json({ session, state: store.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/mock-interview/turn", async (req, res) => {
    try {
      const { sessionId, answer } = (req.body ?? {}) as {
        sessionId?: unknown;
        answer?: unknown;
      };
      if (!isNonEmptyString(sessionId) || !isNonEmptyString(answer)) {
        res.status(400).json({ error: "sessionId and answer are required." });
        return;
      }
      const current = store.getState().interviews.find((i) => i.id === sessionId);
      if (!current) {
        res.status(404).json({ error: "Interview session not found." });
        return;
      }

      const candidateTurn: InterviewTurn = {
        role: "candidate",
        content: answer.trim(),
        timestamp: new Date().toISOString(),
      };
      const updatedTurns = [...current.turns, candidateTurn];

      const followUp = await ai.runMockInterviewTurn(store.getState(), {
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
      store.updateState((prev) => ({
        ...prev,
        interviews: prev.interviews.map((i) =>
          i.id === sessionId ? { ...i, turns: finalTurns } : i
        ),
      }));

      res.json({
        session: store.getState().interviews.find((i) => i.id === sessionId),
        state: store.getState(),
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/mock-interview/evaluate", async (req, res) => {
    try {
      const { sessionId } = (req.body ?? {}) as { sessionId?: unknown };
      if (!isNonEmptyString(sessionId)) {
        res.status(400).json({ error: "sessionId is required." });
        return;
      }
      const current = store.getState().interviews.find((i) => i.id === sessionId);
      if (!current) {
        res.status(404).json({ error: "Interview session not found." });
        return;
      }

      const evaluation = await ai.runMockInterviewEvaluation(store.getState(), {
        focusArea: current.focusArea,
        interviewType: current.interviewType,
        targetCompany: current.targetCompany,
        turns: current.turns,
      });

      store.updateState((prev) => ({
        ...prev,
        interviews: prev.interviews.map((i) =>
          i.id === sessionId ? { ...i, evaluation } : i
        ),
      }));

      store.addEvent(
        "interviews",
        "MockInterviewEvaluated",
        `Graded ${current.targetCompany} mock (${evaluation.technicalDepthScore.toFixed(1)}/5 depth)`
      );

      res.json({
        evaluation,
        session: store.getState().interviews.find((i) => i.id === sessionId),
        state: store.getState(),
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/agent", async (req, res) => {
    try {
      const { message } = (req.body ?? {}) as { message?: unknown };
      if (!isNonEmptyString(message)) {
        res.status(400).json({ error: "Message is required." });
        return;
      }

      const userMsg: AgentMessage = {
        id: `msg-${Date.now()}-u`,
        role: "user",
        text: message.trim().slice(0, 2000),
        timestamp: new Date().toISOString(),
      };

      store.updateState((prev) => ({
        ...prev,
        agentMessages: [...prev.agentMessages, userMsg],
      }));

      const guardrail = inspectStudentInput(message.trim());
      if (guardrail.decision === "REJECT") {
        const botMsg: AgentMessage = {
          id: `msg-${Date.now()}-a`,
          role: "agent",
          intent: guardrail.code,
          reasoningSummary: guardrail.reason,
          text: `### ${guardrail.code === "PROMPT_INJECTION" ? "Guardrail Activated" : "Outside CareerOS Scope"}\n\n- ${guardrail.reason}\n- Ask about CSE concepts, coding drills, projects, ATS resumes, or interview prep.`,
          toolActions: [],
          nextUiCards: [
            {
              title: "Open My Learning Path",
              cta_label: "Continue Learning",
              deep_link_route: "learning",
              priority: "medium",
            },
            {
              title: "Practice Coding Arena",
              cta_label: "Solve Drills",
              deep_link_route: "arena",
              priority: "medium",
            },
          ],
          timestamp: new Date().toISOString(),
        };
        store.updateState((prev) => ({
          ...prev,
          agentMessages: [...prev.agentMessages, botMsg],
        }));
        res.json({ reply: botMsg, state: store.getState() });
        return;
      }

      const agentOutput = await ai.runCentralCareerAgent(
        store.getState(),
        guardrail.sanitizedText || message.trim()
      );

      const executedTools = (agentOutput.toolActions ?? []).map((t) => {
        if (t.action_name === "add_roadmap_milestone" && !t.requires_user_confirmation) {
          try {
            const p = JSON.parse(t.parameters_json) as Record<string, unknown>;
            if (isNonEmptyString(p.title)) {
              const milestoneTitle = p.title.trim();
              store.updateState((prev) => ({
                ...prev,
                roadmap: [
                  ...prev.roadmap,
                  {
                    id: `rm-${Date.now()}`,
                    week: clampNumber(p.week, 1, 52, prev.roadmap.length + 1),
                    title: milestoneTitle,
                    description: typeof p.description === "string" ? p.description : "",
                    linkedSkill: isNonEmptyString(p.linkedSkill)
                      ? p.linkedSkill.trim()
                      : prev.profile.targetRole,
                    estimatedHours: clampNumber(p.estimatedHours, 1, 40, 4),
                    deliverable: isNonEmptyString(p.deliverable)
                      ? p.deliverable.trim()
                      : "Completed sprint milestone",
                    completed: false,
                  },
                ],
              }));
              return { ...t, executed: true, executionNote: "Added milestone to Learning Roadmap" };
            }
          } catch {
            // ignore invalid JSON tool payload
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

      store.updateState((prev) => ({
        ...prev,
        agentMessages: [...prev.agentMessages, botMsg],
      }));

      store.addEvent(
        "agent",
        "CoachResponded",
        `AI Career Coach answered "${agentOutput.intent ?? "student inquiry"}"`
      );

      res.json({ reply: botMsg, state: store.getState() });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  router.post("/ai/agent/execute-tool", (req, res) => {
    const { messageId, actionIndex } = (req.body ?? {}) as {
      messageId?: unknown;
      actionIndex?: unknown;
    };
    if (!isNonEmptyString(messageId) || typeof actionIndex !== "number") {
      res.status(400).json({ error: "messageId and numeric actionIndex are required." });
      return;
    }
    const state = store.getState();
    const msg = state.agentMessages.find((m) => m.id === messageId);
    const tool = msg?.toolActions?.[actionIndex];

    if (!msg || !tool) {
      res.status(404).json({ error: "Tool action not found" });
      return;
    }

    let note = "Action confirmed";
    if (tool.action_name === "add_roadmap_milestone") {
      try {
        const p = JSON.parse(tool.parameters_json) as Record<string, unknown>;
        store.updateState((prev) => ({
          ...prev,
          roadmap: [
            ...prev.roadmap,
            {
              id: `rm-${Date.now()}`,
              week: clampNumber(p.week, 1, 52, prev.roadmap.length + 1),
              title: isNonEmptyString(p.title) ? p.title.trim() : "Coach-Scheduled Milestone",
              description: typeof p.description === "string" ? p.description : "",
              linkedSkill: isNonEmptyString(p.linkedSkill)
                ? p.linkedSkill.trim()
                : prev.profile.targetRole,
              estimatedHours: clampNumber(p.estimatedHours, 1, 40, 4),
              deliverable: isNonEmptyString(p.deliverable)
                ? p.deliverable.trim()
                : "Verified artifact",
              completed: false,
            },
          ],
        }));
        note = "Added milestone to Learning Roadmap";
      } catch {
        note = "Could not parse milestone payload";
      }
    }

    store.updateState((prev) => ({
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

    store.addEvent("agent", "ToolActionConfirmed", `${tool.action_name}: ${note}`);
    res.json(store.getState());
  });

  return router;
}
