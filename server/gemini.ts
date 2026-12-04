import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import type {
  AgentMessage,
  CareerGraphState,
  DiscoveryTrack,
  InterviewEvaluation,
  InterviewTurn,
  ModuleId,
  OpportunityItem,
  ResumeVersion,
  RoadmapMilestone,
  SkillItem,
  StarBullet,
} from "../src/types/career.ts";

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < retries) {
        await new Promise((r) => setTimeout(r, 400 * Math.pow(2, i)));
      }
    }
  }
  throw lastError;
}

function buildGraphSnapshot(state: CareerGraphState): string {
  const verifiedSkills = state.skills.filter((s) => s.status === "verified").map((s) => s.name);
  const developingSkills = state.skills.filter((s) => s.status === "developing").map((s) => s.name);
  const missingSkills = state.skills.filter((s) => s.status === "missing").map((s) => s.name);
  const openMilestones = state.roadmap
    .filter((m) => !m.completed)
    .map((m) => `Week ${m.week}: ${m.title} (${m.linkedSkill})`);
  const starBullets = state.projects.flatMap((p) =>
    p.starBullets.map((b) => `[${p.title}] ${b.resumeBullet}`)
  );
  const latestInterview = state.interviews[0];

  return JSON.stringify(
    {
      student: {
        name: state.profile.name,
        major: state.profile.major,
        graduationYear: state.profile.graduationYear,
        learningLevel: state.profile.learningLevel,
        targetRole: state.profile.targetRole,
        interests: state.profile.interests,
        constraints: state.profile.constraints,
        experienceSummary: state.profile.courseworkAndExperience,
      },
      learningProgress: {
        completedTopicsCount: state.learningProgress.completedTopicIds.length,
        completedTopicIds: state.learningProgress.completedTopicIds,
        currentTopicId: state.learningProgress.currentTopicId,
        streakDays: state.learningProgress.streakDays,
      },
      codingArena: {
        solvedCount: state.arenaProgress.solvedProblemIds.length,
        solvedProblemIds: state.arenaProgress.solvedProblemIds,
      },
      assessments: state.assessmentResults.slice(0, 3).map((a) => ({
        domain: a.domainName,
        scorePct: a.scorePct,
        improvements: a.improvements,
      })),
      skills: {
        verified: verifiedSkills,
        developing: developingSkills,
        missing: missingSkills,
      },
      openRoadmapMilestones: openMilestones,
      projects: state.projects.map((p) => ({
        title: p.title,
        level: p.level,
        track: p.track,
        status: p.status,
        targetSkill: p.targetSkill,
        scopeSummary: p.scopeSummary,
      })),
      verifiedStarBullets: starBullets,
      topOpportunities: state.opportunities.slice(0, 4).map((o) => ({
        company: o.company,
        role: o.role,
        category: o.category,
        matchScore: o.matchScore,
        missingPrerequisites: o.missingPrerequisites,
      })),
      latestInterview: latestInterview
        ? {
            focusArea: latestInterview.focusArea,
            targetCompany: latestInterview.targetCompany,
            evaluation: latestInterview.evaluation,
          }
        : null,
      recentEvents: state.contextEvents.slice(0, 5).map((e) => `${e.sourceModule}: ${e.summary}`),
    },
    null,
    2
  );
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

const CONCISE_OUTPUT_CONTRACT = `OUTPUT STYLE RULES:
- Be concise & direct: start immediately with the core answer; zero conversational greetings ("Hi", "Sure!", "Great question!"), filler, or closing fluff.
- Structured format: use clean Markdown headings (###), crisp bullet points (- ), inline \`code\`, and short 2–4 column Markdown tables (| Col | Col |) whenever comparing options, schedules, or metrics.
- Minimal output tokens: keep sentences tight and high-signal without sacrificing technical accuracy.`;

// 1. Career Discovery
export async function runCareerDiscovery(
  state: CareerGraphState,
  customPrompt?: string
): Promise<DiscoveryTrack[]> {
  const ai = getClient();
  const prompt = `Analyze this CSE student's profile and recommend 3 distinct, realistic tech career tracks ranked by fit.
Student Snapshot:
${buildGraphSnapshot(state)}
Additional reflection from student: ${customPrompt || "None provided."}`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction:
          "You are an expert computer science student career strategist. Do not assume every CSE student wants Full-Stack—evaluate AI, Backend, Data, Security, Cloud, UI/UX, or Mobile based on actual interests and level. Be direct and concise: keep summary, whyItFits, and dayInTheLife to 1 crisp factual sentence each without filler.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              roleTitle: { type: Type.STRING },
              fitScore: { type: Type.INTEGER, description: "Integer from 50 to 99" },
              summary: { type: Type.STRING },
              whyItFits: { type: Type.STRING },
              dayInTheLife: { type: Type.STRING },
              coreSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              entryRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              "roleTitle",
              "fitScore",
              "summary",
              "whyItFits",
              "dayInTheLife",
              "coreSkills",
              "entryRoles",
            ],
          },
        },
      },
    })
  );

  const parsed = JSON.parse((response.text ?? "[]").trim()) as Array<Omit<DiscoveryTrack, "id">>;
  return parsed.slice(0, 4).map((t, idx) => ({
    ...t,
    id: `track-${Date.now()}-${idx}`,
  }));
}

// 2. Skill Gap Diagnostics
export async function runSkillGapDiagnostics(
  state: CareerGraphState,
  evidenceText: string
): Promise<SkillItem[]> {
  const ai = getClient();
  const prompt = `Diagnose the student's skills against their target career goal: "${state.profile.targetRole}" (Learning Level: ${state.profile.learningLevel}).
Existing Coursework & Experience: ${state.profile.courseworkAndExperience}
Additional Submitted Evidence:
${evidenceText}

Return 6 specific competencies categorized accurately as verified, developing, or missing.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction:
          "You are a constructive technical skill assessor for computer science students. Ground every classification in completed lessons, coding problems, coursework, or shipped builds. Keep evidence to 1 concise factual phrase (<= 14 words).",
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              category: { type: Type.STRING },
              status: { type: Type.STRING, description: "verified | developing | missing" },
              evidence: { type: Type.STRING, description: "1 concise factual phrase <= 14 words" },
              targetImportance: {
                type: Type.STRING,
                description: "critical | recommended | bonus",
              },
            },
            required: ["name", "category", "status", "evidence", "targetImportance"],
          },
        },
      },
    })
  );

  const raw = JSON.parse((response.text ?? "[]").trim()) as Array<{
    name: string;
    category: string;
    status: string;
    evidence: string;
    targetImportance: string;
  }>;

  return raw.map((item, idx) => ({
    id: `sk-${Date.now()}-${idx}`,
    name: item.name,
    category: item.category,
    status:
      item.status === "verified" || item.status === "developing" || item.status === "missing"
        ? item.status
        : "developing",
    evidence: item.evidence,
    targetImportance:
      item.targetImportance === "critical" ||
      item.targetImportance === "recommended" ||
      item.targetImportance === "bonus"
        ? item.targetImportance
        : "recommended",
  }));
}

// 3. Personalized Roadmap Engine
export async function runRoadmapGeneration(
  state: CareerGraphState,
  weeklyHours: number,
  horizonWeeks: number
): Promise<RoadmapMilestone[]> {
  const ai = getClient();
  const prompt = `Generate a ${horizonWeeks}-week beginner-friendly, dependency-ordered learning & build plan (${weeklyHours} hours/week) for this CSE student.
Career Graph Snapshot:
${buildGraphSnapshot(state)}

Respect their learningLevel ("${state.profile.learningLevel}"), targetRole ("${state.profile.targetRole}"), and assessment weak areas.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction:
          "You are a patient computer science curriculum architect. Every milestone must have a clear, concrete deliverable tailored to the student's current level. Keep titles <= 8 words, descriptions to 1 crisp action sentence, and deliverables <= 12 words with zero filler.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              week: { type: Type.INTEGER },
              title: { type: Type.STRING, description: "Concise action title <= 8 words" },
              description: { type: Type.STRING, description: "1 direct sentence explaining exact scope" },
              linkedSkill: { type: Type.STRING },
              estimatedHours: { type: Type.INTEGER },
              deliverable: { type: Type.STRING, description: "Concrete verifiable output <= 12 words" },
            },
            required: [
              "week",
              "title",
              "description",
              "linkedSkill",
              "estimatedHours",
              "deliverable",
            ],
          },
        },
      },
    })
  );

  const raw = JSON.parse((response.text ?? "[]").trim()) as Array<
    Omit<RoadmapMilestone, "id" | "completed">
  >;

  return raw.map((m, idx) => ({
    ...m,
    id: `rm-${Date.now()}-${idx}`,
    completed: false,
  }));
}

// 4. Portfolio & Project Lab
export async function runProjectLabAnalysis(
  state: CareerGraphState,
  mode: "scaffold" | "review",
  input: {
    projectTitle?: string;
    targetSkill?: string;
    architectureSummary?: string;
    impactNotes?: string;
  }
): Promise<{
  title: string;
  targetSkill: string;
  scopeSummary: string;
  architectureNotes: string;
  aiFeedback: string;
  starBullet: Omit<StarBullet, "id" | "projectId" | "projectTitle">;
}> {
  const ai = getClient();
  const prompt =
    mode === "scaffold"
      ? `Design a practical portfolio project spec targeting skill "${input.targetSkill || "REST APIs"}" for student level "${state.profile.learningLevel}" aiming at "${state.profile.targetRole}".
Student Context: ${buildGraphSnapshot(state)}
Also provide a realistic draft STAR bullet (using [measure metric] placeholders rather than inventing fake numbers).`
      : `Review this student's project submission and extract a sharp, honest, ATS-ready STAR bullet grounded strictly in what they built.
Project Title: ${input.projectTitle}
Target Skill: ${input.targetSkill}
Architecture & Implementation: ${input.architectureSummary}
Observed Outcomes / Metrics: ${input.impactNotes || "No explicit metrics provided yet — keep result truthful and suggest what to benchmark."}`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction: `You are a senior software engineer mentoring a B.Tech student portfolio. Never invent fake user numbers or metrics.\n${CONCISE_OUTPUT_CONTRACT}`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            targetSkill: { type: Type.STRING },
            scopeSummary: { type: Type.STRING, description: "1-2 direct sentences on scope" },
            architectureNotes: {
              type: Type.STRING,
              description: "Concise Markdown bullets (- ) for stack, endpoints, and data flow",
            },
            aiFeedback: {
              type: Type.STRING,
              description:
                "Concise structured Markdown (<= 90 words): bullet points (- **Strengths**, - **Gaps**) and optional 2-row check table. Zero greetings or filler.",
            },
            starBullet: {
              type: Type.OBJECT,
              properties: {
                situation: { type: Type.STRING },
                task: { type: Type.STRING },
                action: { type: Type.STRING },
                result: { type: Type.STRING },
                resumeBullet: { type: Type.STRING, description: "Sharp 1-line ATS bullet" },
              },
              required: ["situation", "task", "action", "result", "resumeBullet"],
            },
          },
          required: [
            "title",
            "targetSkill",
            "scopeSummary",
            "architectureNotes",
            "aiFeedback",
            "starBullet",
          ],
        },
      },
    })
  );

  return JSON.parse((response.text ?? "{}").trim());
}

// 5. Resume Studio Feedback & JD Tailoring
export async function runResumeTailoring(
  state: CareerGraphState,
  targetCompanyRole: string,
  jobDescription: string
): Promise<ResumeVersion> {
  const ai = getClient();
  const prompt = `Tailor the student's resume summary, select 3–4 truthful bullets, and perform a job-description relevance audit for:
Target Role: ${targetCompanyRole}
Job Description:
${jobDescription}

Student Verified Context (SOURCE OF TRUTH — DO NOT INVENT FACTS OUTSIDE THIS):
${buildGraphSnapshot(state)}`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction: `You are an ethical ATS resume coach for computer science students. Every bullet MUST trace directly to the student's real projects, coursework, or experience. Never fabricate employers, skills, or metrics.\n${CONCISE_OUTPUT_CONTRACT}`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tailoredSummary: { type: Type.STRING, description: "Crisp 2-sentence summary" },
            selectedBullets: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  bullet: { type: Type.STRING, description: "1 crisp action-impact ATS bullet" },
                  groundedSource: { type: Type.STRING },
                },
                required: ["bullet", "groundedSource"],
              },
            },
            atsKeywordsMatched: { type: Type.ARRAY, items: { type: Type.STRING } },
            atsKeywordsMissing: { type: Type.ARRAY, items: { type: Type.STRING } },
            truthfulnessCheck: {
              type: Type.STRING,
              description: "Concise Markdown audit (- **Grounded**: ..., - **Next Fix**: ...)",
            },
          },
          required: [
            "tailoredSummary",
            "selectedBullets",
            "atsKeywordsMatched",
            "atsKeywordsMissing",
            "truthfulnessCheck",
          ],
        },
      },
    })
  );

  const parsed = JSON.parse((response.text ?? "{}").trim()) as {
    tailoredSummary: string;
    selectedBullets: Array<{ bullet: string; groundedSource: string }>;
    atsKeywordsMatched: string[];
    atsKeywordsMissing: string[];
    truthfulnessCheck: string;
  };

  return {
    ...state.resume,
    id: `res-${Date.now()}`,
    targetCompanyRole,
    ...parsed,
    updatedAt: new Date().toISOString(),
  };
}

// 6. Opportunity Radar (Real gemini-embedding-2 + gemini-4-hydrogen explainability)
export async function runOpportunityMatching(
  state: CareerGraphState,
  opportunities: OpportunityItem[]
): Promise<OpportunityItem[]> {
  const ai = getClient();

  const studentDoc = `Target Role: ${state.profile.targetRole}. Level: ${state.profile.learningLevel}. Major: ${state.profile.major}.
Interests: ${state.profile.interests}.
Skills: ${state.skills
    .filter((s) => s.status !== "missing")
    .map((s) => `${s.name} (${s.status})`)
    .join(", ")}.
Experience: ${state.profile.courseworkAndExperience}.
Projects: ${state.projects.map((p) => `${p.title}: ${p.scopeSummary}`).join(" | ")}`;

  const oppDocs = opportunities.map(
    (o) =>
      `${o.company} — ${o.role} (${o.category}, ${o.location}). Required: ${o.requiredSkills.join(", ")}. ${o.description}`
  );

  const embedResp = await withRetry(() =>
    ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: [studentDoc, ...oppDocs],
    })
  );

  const embeddings = embedResp.embeddings ?? [];
  const studentVec = embeddings[0]?.values ?? [];

  const scored = opportunities.map((opp, idx) => {
    const oppVec = embeddings[idx + 1]?.values ?? [];
    const sim = cosineSimilarity(studentVec, oppVec);
    const normalized = Math.max(45, Math.min(98, Math.round(((sim - 0.35) / 0.5) * 53 + 45)));
    return { opp, rawScore: normalized };
  });

  const analysisResp = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Given this Student Career Graph:
${buildGraphSnapshot(state)}

Provide concise fit rationales and missing prerequisites for these opportunities:
${JSON.stringify(
  scored.map((s) => ({
    id: s.opp.id,
    company: s.opp.company,
    role: s.opp.role,
    requiredSkills: s.opp.requiredSkills,
  }))
)}`,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              matchRationale: { type: Type.STRING, description: "1 concise sentence <= 16 words" },
              missingPrerequisites: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["id", "matchRationale", "missingPrerequisites"],
          },
        },
      },
    })
  );

  const notes = JSON.parse((analysisResp.text ?? "[]").trim()) as Array<{
    id: string;
    matchRationale: string;
    missingPrerequisites: string[];
  }>;
  const noteMap = new Map(notes.map((n) => [n.id, n]));

  return scored
    .map(({ opp, rawScore }) => {
      const note = noteMap.get(opp.id);
      return {
        ...opp,
        matchScore: rawScore,
        matchRationale: note?.matchRationale || opp.matchRationale,
        missingPrerequisites: note?.missingPrerequisites || opp.missingPrerequisites,
      };
    })
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
}

// 7. Interview Simulator Turn & Evaluation
export async function runMockInterviewTurn(
  state: CareerGraphState,
  params: {
    focusArea: string;
    interviewType: "behavioral" | "technical" | "system_design";
    targetCompany: string;
    turns: InterviewTurn[];
  }
): Promise<string> {
  const ai = getClient();
  const transcript = params.turns
    .map((t) => `${t.role === "interviewer" ? "Interviewer" : "Candidate"}: ${t.content}`)
    .join("\n");

  const prompt =
    params.turns.length === 0
      ? `Start a realistic ${params.interviewType} interview for ${params.targetCompany} focusing on "${params.focusArea}". Candidate level: ${state.profile.learningLevel}. Ask one direct opening question with zero greeting fluff.`
      : `Continue this ${params.interviewType} interview for ${params.targetCompany} (focus: ${params.focusArea}).
Transcript so far:
${transcript}

In 1 concise sentence note what worked or what is missing (no praise fluff), then ask 1 targeted follow-up question testing tradeoffs, edge cases, or clarity.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction: `You are a senior engineer at ${params.targetCompany} interviewing ${state.profile.name}. Be concise & direct (max 3 sentences), skip pleasantries, and format inline code with backticks.`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
  );

  return (response.text ?? "Could you walk me through the tradeoffs in your approach?").trim();
}

export async function runMockInterviewEvaluation(
  state: CareerGraphState,
  params: {
    focusArea: string;
    interviewType: string;
    targetCompany: string;
    turns: InterviewTurn[];
  }
): Promise<InterviewEvaluation> {
  const ai = getClient();
  const transcript = params.turns
    .map((t) => `${t.role === "interviewer" ? "Interviewer" : "Candidate"}: ${t.content}`)
    .join("\n");

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `Grade this mock interview transcript for ${params.targetCompany} (${params.interviewType} — ${params.focusArea}).
Candidate: ${state.profile.name} (${state.profile.targetRole}, Level: ${state.profile.learningLevel})
Transcript:
${transcript}`,
      config: {
        systemInstruction: `You are a calibrated hiring committee coach. Score honestly on a 1.0–5.0 scale based on transcript evidence.\n${CONCISE_OUTPUT_CONTRACT}`,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            clarityScore: { type: Type.NUMBER },
            technicalDepthScore: { type: Type.NUMBER },
            starStructureScore: { type: Type.NUMBER },
            overallSummary: { type: Type.STRING, description: "1-2 direct sentences; zero fluff" },
            strengths: {
              type: Type.ARRAY,
              description: "2-3 concise points (<= 12 words each)",
              items: { type: Type.STRING },
            },
            improvements: {
              type: Type.ARRAY,
              description: "2-3 concise actionable fixes (<= 12 words each)",
              items: { type: Type.STRING },
            },
            recommendedDrill: { type: Type.STRING, description: "1 short concrete drill label" },
          },
          required: [
            "clarityScore",
            "technicalDepthScore",
            "starStructureScore",
            "overallSummary",
            "strengths",
            "improvements",
            "recommendedDrill",
          ],
        },
      },
    })
  );

  return JSON.parse((response.text ?? "{}").trim()) as InterviewEvaluation;
}

// 8. Central AI Career Coach (Student-Friendly Step-by-Step Mentor)
export async function runCentralCareerAgent(
  state: CareerGraphState,
  userMessage: string
): Promise<Omit<AgentMessage, "id" | "role" | "timestamp">> {
  const ai = getClient();

  const recentDialog = state.agentMessages
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Student" : "Coach"}: ${m.text}`)
    .join("\n");

  const systemInstruction = `You are the CareerOS AI Career Coach for computer science students.

MISSION:
Help students progress from zero programming confidence to internship & job readiness across programming doubts, concept explanations, debugging, learning plans, career exploration, projects, resumes, skill-gap analysis, and interviews.

${CONCISE_OUTPUT_CONTRACT}

COACHING RULES:
1. Calibrate technical explanations to learningLevel ("${state.profile.learningLevel}") and targetRole ("${state.profile.targetRole}").
2. Format \`user_message\` in concise Markdown: start with a clear \`###\` heading or direct answer, use tight bullet points (\`- \`), wrap identifiers in backticks (\`code\`) or fenced blocks for short snippets, and include a compact 2–3 column Markdown table whenever comparing options or listing weekly actions. Keep \`user_message\` <= 140 words unless a short code block is required.
3. Keep \`reasoning_summary\` to 1 crisp line citing exact Career Graph fields used.
4. Ground all personal advice strictly in [STUDENT_CAREER_GRAPH_SNAPSHOT] (completed topics, solved coding problems, projects, assessments). Never invent fake records.
5. Valid values for deep_link_route in next_ui_cards are ONLY:
   "dashboard" | "learning" | "arena" | "projects" | "agent" | "explorer" | "assessment" | "games" | "resume" | "interviews" | "opportunities" | "portfolio" | "analytics" | "settings".
6. If the student asks for a weekly plan or new learning milestone, propose a tool action with module: "learning", action_name: "add_roadmap_milestone", and valid JSON in parameters_json with { "week": number, "title": string, "description": string, "linkedSkill": string, "estimatedHours": number, "deliverable": string }.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: `[STUDENT_CAREER_GRAPH_SNAPSHOT]
${buildGraphSnapshot(state)}

[RECENT_COACH_DIALOG]
${recentDialog}

[STUDENT_QUESTION]
${userMessage}`,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intent_classification: { type: Type.STRING },
            reasoning_summary: { type: Type.STRING, description: "1 concise line of grounded fields" },
            user_message: {
              type: Type.STRING,
              description: "Concise structured Markdown response (### heading, bullets, optional short table, zero fluff)",
            },
            tool_actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  module: { type: Type.STRING },
                  action_name: { type: Type.STRING },
                  parameters_json: { type: Type.STRING },
                  requires_user_confirmation: { type: Type.BOOLEAN },
                },
                required: [
                  "module",
                  "action_name",
                  "parameters_json",
                  "requires_user_confirmation",
                ],
              },
            },
            career_graph_updates: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  entity_type: { type: Type.STRING },
                  value: { type: Type.STRING },
                  confidence: { type: Type.NUMBER },
                },
                required: ["entity_type", "value", "confidence"],
              },
            },
            next_ui_cards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  cta_label: { type: Type.STRING },
                  deep_link_route: { type: Type.STRING },
                  priority: { type: Type.STRING },
                },
                required: ["title", "cta_label", "deep_link_route", "priority"],
              },
            },
          },
          required: [
            "intent_classification",
            "reasoning_summary",
            "user_message",
            "tool_actions",
            "career_graph_updates",
            "next_ui_cards",
          ],
        },
      },
    })
  );

  const parsed = JSON.parse((response.text ?? "{}").trim()) as {
    intent_classification: string;
    reasoning_summary: string;
    user_message: string;
    tool_actions: Array<{
      module: string;
      action_name: string;
      parameters_json: string;
      requires_user_confirmation: boolean;
    }>;
    career_graph_updates: Array<{
      entity_type: string;
      value: string;
      confidence: number;
    }>;
    next_ui_cards: Array<{
      title: string;
      cta_label: string;
      deep_link_route: string;
      priority: string;
    }>;
  };

  const validModules = new Set<ModuleId>([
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

  return {
    text: parsed.user_message,
    intent: parsed.intent_classification,
    reasoningSummary: parsed.reasoning_summary,
    toolActions: parsed.tool_actions ?? [],
    graphUpdates: parsed.career_graph_updates ?? [],
    nextUiCards: (parsed.next_ui_cards ?? []).map((c) => ({
      title: c.title,
      cta_label: c.cta_label,
      deep_link_route: validModules.has(c.deep_link_route as ModuleId)
        ? (c.deep_link_route as ModuleId)
        : "dashboard",
      priority:
        c.priority === "high" || c.priority === "medium" || c.priority === "low"
          ? c.priority
          : "medium",
    })),
  };
}
