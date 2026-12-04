// @vitest-environment node
import { describe, expect, it } from "vitest";
import { evaluateSqlSelect, executeArenaProblem } from "../server/arenaRunner";
import { CODING_PROBLEMS } from "../src/data/codingProblems";

describe("arenaRunner", () => {
  it("passes valid JavaScript solution across all test cases", () => {
    const jsProblem = CODING_PROBLEMS.find((p) => p.id === "prob-js-sum-even")!;
    const res = executeArenaProblem(
      jsProblem,
      "function solve(nums) { return nums.filter(n => n % 2 === 0).reduce((a, b) => a + b, 0); }"
    );

    expect(res.executed).toBe(true);
    expect(res.executionMode).toBe("live-js");
    expect(res.passedAll).toBe(true);
    expect(res.results).toHaveLength(3);
    expect(res.results.every((r) => r.passed)).toBe(true);
  });

  it("catches missing function and blocks dynamic code generation", () => {
    const jsProblem = CODING_PROBLEMS.find((p) => p.id === "prob-js-sum-even")!;

    const missingFn = executeArenaProblem(jsProblem, "function wrongName(x) { return x; }");
    expect(missingFn.executed).toBe(true);
    expect(missingFn.passedAll).toBe(false);
    expect(missingFn.error ?? "").toMatch(/solve/);

    const evalBlocked = executeArenaProblem(
      jsProblem,
      "function solve(nums) { return eval('1+1'); }"
    );
    expect(evalBlocked.executed).toBe(true);
    expect(evalBlocked.passedAll).toBe(false);
    expect(evalBlocked.error).toBeTruthy();
  });

  it("evaluates valid SQL SELECT/WHERE/ORDER BY and rejects unknown columns", () => {
    const sqlProblem = CODING_PROBLEMS.find((p) => p.id === "prob-sql-top-students")!;
    const valid = executeArenaProblem(
      sqlProblem,
      "SELECT name, cgpa FROM students WHERE branch = 'CSE' AND cgpa >= 8.5 ORDER BY cgpa DESC;"
    );
    expect(valid.executed).toBe(true);
    expect(valid.executionMode).toBe("live-sql");
    expect(valid.passedAll).toBe(true);
    expect(valid.sqlRows).toHaveLength(3);

    const badCol = evaluateSqlSelect("SELECT __proto__ FROM students;");
    expect(badCol.error).toMatch(/Unknown column/i);
  });

  it("returns explicit Guided Demo mode for Python/C/Java problems", () => {
    const pyProblem = CODING_PROBLEMS.find((p) => p.id === "prob-py-freq")!;
    const res = executeArenaProblem(pyProblem, "def count_freq(items):\n  return {}");

    expect(res.executed).toBe(false);
    expect(res.executionMode).toBe("guided-demo");
    expect(res.passedAll).toBe(false);
    expect(res.demoNotice ?? "").toMatch(/Guided Mode/i);
  });
});
