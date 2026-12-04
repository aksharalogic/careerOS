import { Router } from "express";
import { CODING_PROBLEMS } from "../../src/data/codingProblems.ts";
import { ALL_LEARNING_TOPICS } from "../../src/data/learningCurriculum.ts";
import type { AssessmentResultRecord, SkillLevel } from "../../src/types/career.ts";
import { executeArenaProblem } from "../arenaRunner.ts";
import type { CareerStore } from "../store.ts";
import { clampNumber, isNonEmptyString, VALID_SKILL_LEVELS } from "../validators.ts";

export function createLearningRouter(store: CareerStore): Router {
  const router = Router();

  router.post("/learning/toggle-topic", (req, res) => {
    const { topicId, setCurrentOnly } = (req.body ?? {}) as {
      topicId?: unknown;
      setCurrentOnly?: boolean;
    };
    if (!isNonEmptyString(topicId)) {
      res.status(400).json({ error: "topicId is required." });
      return;
    }
    const topic = ALL_LEARNING_TOPICS.find((t) => t.id === topicId);
    if (!topic) {
      res.status(404).json({ error: "Learning topic not found." });
      return;
    }

    store.updateState((prev) => {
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
      store.addEvent("learning", "TopicUpdated", `Updated lesson progress: ${topic.title}`);
    }
    res.json(store.getState());
  });

  router.post("/learning/quiz", (req, res) => {
    const { topicId, scorePct } = (req.body ?? {}) as {
      topicId?: unknown;
      scorePct?: unknown;
    };
    if (!isNonEmptyString(topicId)) {
      res.status(400).json({ error: "topicId is required." });
      return;
    }
    const topic = ALL_LEARNING_TOPICS.find((t) => t.id === topicId);
    if (!topic) {
      res.status(404).json({ error: "Learning topic not found." });
      return;
    }
    const safeScore = clampNumber(scorePct, 0, 100, 0);
    store.updateState((prev) => ({
      ...prev,
      learningProgress: {
        ...prev.learningProgress,
        quizScores: { ...prev.learningProgress.quizScores, [topicId]: safeScore },
      },
    }));
    store.addEvent("learning", "QuizRecorded", `Scored ${safeScore}% on ${topic.title} quiz`);
    res.json(store.getState());
  });

  router.post("/arena/run", (req, res) => {
    const { problemId, code } = (req.body ?? {}) as {
      problemId?: unknown;
      code?: unknown;
    };
    if (!isNonEmptyString(problemId) || typeof code !== "string") {
      res.status(400).json({ error: "problemId and code string are required." });
      return;
    }
    const problem = CODING_PROBLEMS.find((p) => p.id === problemId);
    if (!problem) {
      res.status(404).json({ error: "Coding problem not found." });
      return;
    }

    const result = executeArenaProblem(problem, code);
    if (result.executed) {
      const passedCount = result.results.filter((r) => r.passed).length;
      const totalCount =
        problem.language === "sql" ? 1 : result.results.length || (problem.testCases?.length ?? 0);

      store.updateState((prev) => {
        const attempted = Array.from(
          new Set([...prev.arenaProgress.attemptedProblemIds, problem.id])
        );
        const solved = result.passedAll
          ? Array.from(new Set([...prev.arenaProgress.solvedProblemIds, problem.id]))
          : prev.arenaProgress.solvedProblemIds;
        return {
          ...prev,
          arenaProgress: {
            ...prev.arenaProgress,
            attemptedProblemIds: attempted,
            solvedProblemIds: solved,
            codingStreak: result.passedAll
              ? Math.max(prev.arenaProgress.codingStreak, solved.length)
              : prev.arenaProgress.codingStreak,
            submissions: [
              {
                id: `sub-${Date.now()}`,
                problemId: problem.id,
                problemTitle: problem.title,
                language: problem.language,
                passed: result.passedAll,
                passedCount,
                totalCount,
                executionMode: result.executionMode,
                timestamp: new Date().toISOString(),
              },
              ...prev.arenaProgress.submissions,
            ].slice(0, 20),
          },
        };
      });

      if (result.passedAll) {
        store.addEvent(
          "arena",
          "ProblemSolved",
          `Passed all ${problem.language.toUpperCase()} test cases for ${problem.title}`
        );
      }
    }

    res.json({
      ...result,
      state: store.getState(),
    });
  });

  router.post("/games/complete", (req, res) => {
    const { challengeId, points, badgeReward } = (req.body ?? {}) as {
      challengeId?: unknown;
      points?: unknown;
      badgeReward?: unknown;
    };
    if (!isNonEmptyString(challengeId)) {
      res.status(400).json({ error: "challengeId is required." });
      return;
    }
    const safePoints = clampNumber(points, 5, 250, 25);
    const safeBadge = isNonEmptyString(badgeReward) ? badgeReward.trim().slice(0, 80) : undefined;

    store.updateState((prev) => {
      const alreadyCompleted = prev.gameProgress.completedChallengeIds.includes(challengeId);
      const nextPoints = alreadyCompleted
        ? prev.gameProgress.points
        : prev.gameProgress.points + safePoints;
      const nextLevel = Math.max(1, Math.floor(nextPoints / 100) + 1);
      const nextBadges =
        safeBadge && !prev.gameProgress.earnedBadges.includes(safeBadge)
          ? [...prev.gameProgress.earnedBadges, safeBadge]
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
    store.addEvent("games", "ChallengeCompleted", `Completed Tech Game challenge (${challengeId})`);
    res.json(store.getState());
  });

  router.post("/assessment/submit", (req, res) => {
    const body = (req.body ?? {}) as Partial<Omit<AssessmentResultRecord, "id" | "takenAt">>;
    if (!isNonEmptyString(body.domainId) || !isNonEmptyString(body.domainName)) {
      res.status(400).json({ error: "domainId and domainName are required." });
      return;
    }
    const totalQuestions = clampNumber(body.totalQuestions, 1, 50, 1);
    const correctCount = clampNumber(body.correctCount, 0, totalQuestions, 0);
    const scorePct = clampNumber(
      body.scorePct,
      0,
      100,
      Math.round((correctCount / totalQuestions) * 100)
    );

    const saved: AssessmentResultRecord = {
      id: `assess-${Date.now()}`,
      domainId: body.domainId.trim(),
      domainName: body.domainName.trim(),
      scorePct,
      correctCount,
      totalQuestions,
      strengths: Array.isArray(body.strengths) ? body.strengths.map(String) : [],
      improvements: Array.isArray(body.improvements) ? body.improvements.map(String) : [],
      recommendedTopicIds: Array.isArray(body.recommendedTopicIds)
        ? body.recommendedTopicIds.map(String)
        : [],
      recommendedProblemIds: Array.isArray(body.recommendedProblemIds)
        ? body.recommendedProblemIds.map(String)
        : [],
      takenAt: new Date().toISOString(),
    };

    store.updateState((prev) => {
      const updatedSkills = prev.skills.map((s) => {
        if (saved.domainName.includes("Programming") && s.id === "sk-1") {
          return {
            ...s,
            status: (saved.scorePct >= 75 ? "verified" : "developing") as SkillLevel,
          };
        }
        if (saved.domainName.includes("Web") && s.id === "sk-3") {
          return {
            ...s,
            status: (saved.scorePct >= 75 ? "verified" : "developing") as SkillLevel,
          };
        }
        if (saved.domainName.includes("Data Structures") && s.id === "sk-6") {
          return {
            ...s,
            status: (saved.scorePct >= 75
              ? "verified"
              : saved.scorePct >= 40
              ? "developing"
              : "missing") as SkillLevel,
          };
        }
        if (saved.domainName.includes("Database") && s.id === "sk-5") {
          return {
            ...s,
            status: (saved.scorePct >= 75 ? "verified" : "developing") as SkillLevel,
          };
        }
        return s;
      });
      return {
        ...prev,
        assessmentResults: [saved, ...prev.assessmentResults],
        skills: updatedSkills,
      };
    });
    store.addEvent(
      "assessment",
      "AssessmentGraded",
      `Scored ${saved.scorePct}% on ${saved.domainName} skill assessment`
    );
    res.json({ result: saved, state: store.getState() });
  });

  router.post("/skills/status", (req, res) => {
    const { skillId, status } = (req.body ?? {}) as {
      skillId?: unknown;
      status?: unknown;
    };
    if (!isNonEmptyString(skillId) || !VALID_SKILL_LEVELS.has(status as SkillLevel)) {
      res.status(400).json({ error: "Valid skillId and status are required." });
      return;
    }
    store.updateState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id === skillId ? { ...s, status: status as SkillLevel } : s
      ),
    }));
    res.json(store.getState());
  });

  router.post("/roadmap/toggle", (req, res) => {
    const { milestoneId } = (req.body ?? {}) as { milestoneId?: unknown };
    if (!isNonEmptyString(milestoneId)) {
      res.status(400).json({ error: "milestoneId is required." });
      return;
    }
    let toggledTitle = "";
    let completed = false;
    store.updateState((prev) => ({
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
    if (!toggledTitle) {
      res.status(404).json({ error: "Roadmap milestone not found." });
      return;
    }
    store.addEvent(
      "learning",
      completed ? "MilestoneCompleted" : "MilestoneReopened",
      `${completed ? "Completed" : "Reopened"}: ${toggledTitle}`
    );
    res.json(store.getState());
  });

  return router;
}
