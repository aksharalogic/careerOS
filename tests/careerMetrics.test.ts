import { describe, expect, it } from "vitest";
import { createInitialCareerState } from "../server/store";
import { calculateReadinessMetrics, safeExternalUrl } from "../src/lib/careerMetrics";

describe("safeExternalUrl", () => {
  it("allows valid http and https URLs", () => {
    expect(safeExternalUrl("https://github.com/akshara-cse")).toBe(
      "https://github.com/akshara-cse"
    );
    expect(safeExternalUrl("  http://localhost:3000/demo  ")).toBe(
      "http://localhost:3000/demo"
    );
  });

  it("rejects unsafe schemes and malformed values", () => {
    expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(safeExternalUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(safeExternalUrl("not-a-url")).toBeNull();
    expect(safeExternalUrl("   ")).toBeNull();
    expect(safeExternalUrl(undefined)).toBeNull();
    expect(safeExternalUrl(null)).toBeNull();
  });
});

describe("calculateReadinessMetrics", () => {
  it("computes deterministic weighted metrics from state", () => {
    const state = createInitialCareerState();
    const initial = calculateReadinessMetrics(state);

    expect(initial.totalTopics).toBeGreaterThanOrEqual(16);
    expect(initial.completedTopics).toBe(state.learningProgress.completedTopicIds.length);
    expect(initial.solvedProblems).toBe(state.arenaProgress.solvedProblemIds.length);
    expect(initial.readinessScore).toBeGreaterThanOrEqual(0);
    expect(initial.readinessScore).toBeLessThanOrEqual(100);
    expect(initial.weeklyTotalMinutes).toBeGreaterThan(0);

    const boosted = structuredClone(state);
    boosted.projects = boosted.projects.map((p) => ({ ...p, status: "completed" as const }));
    boosted.skills = boosted.skills.map((s) => ({ ...s, status: "verified" as const }));
    boosted.assessmentResults = [
      {
        id: "a1",
        domainId: "web",
        domainName: "Web Development",
        scorePct: 100,
        correctCount: 4,
        totalQuestions: 4,
        strengths: ["React"],
        improvements: [],
        recommendedTopicIds: [],
        recommendedProblemIds: [],
        takenAt: new Date().toISOString(),
      },
    ];
    const afterBoost = calculateReadinessMetrics(boosted);
    expect(afterBoost.readinessScore).toBeGreaterThan(initial.readinessScore);
    expect(afterBoost.avgAssessmentPct).toBe(100);
  });
});
