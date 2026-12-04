import vm from "vm";
import type { CodingProblem } from "../src/data/codingProblems.ts";

export interface ArenaCaseResult {
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
}

export interface ArenaExecutionOutput {
  executed: boolean;
  executionMode: "live-js" | "live-sql" | "guided-demo";
  passedAll: boolean;
  stdout: string;
  error?: string;
  demoNotice?: string;
  results: ArenaCaseResult[];
  sqlRows?: Array<Record<string, unknown>>;
}

const MAX_CODE_LENGTH = 12_000;

export const SQL_STUDENTS_TABLE = [
  { id: 1, name: "Akshara", branch: "CSE", cgpa: 9.1, solved: 18 },
  { id: 2, name: "Kabir", branch: "CSE", cgpa: 8.8, solved: 14 },
  { id: 3, name: "Rhea", branch: "CSE", cgpa: 8.6, solved: 11 },
  { id: 4, name: "Vikram", branch: "ECE", cgpa: 9.0, solved: 9 },
  { id: 5, name: "Neha", branch: "CSE", cgpa: 7.9, solved: 6 },
] as const;

const ALLOWED_SQL_COLUMNS = new Set(["id", "name", "branch", "cgpa", "solved"]);

export function evaluateSqlSelect(query: string): {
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

  let rows: Array<Record<string, unknown>> = SQL_STUDENTS_TABLE.map((r) => ({ ...r }));

  if (whereRaw) {
    const clauses = whereRaw.split(/\s+AND\s+/i);
    for (const clause of clauses) {
      const m = clause.trim().match(/^(\w+)\s*(=|>=|<=|>|<)\s*'?([^']+)'?$/);
      if (!m) {
        return { rows: [], error: `Unsupported WHERE expression: ${clause}` };
      }
      const [, col, op, valRaw] = m;
      if (!ALLOWED_SQL_COLUMNS.has(col)) {
        return { rows: [], error: `Unknown column in WHERE clause: ${col}` };
      }
      rows = rows.filter((row) => {
        const v = row[col];
        if (v === undefined) return false;
        const numVal = Number(valRaw);
        const isNum = typeof v === "number" && !Number.isNaN(numVal);
        if (op === "=") {
          return isNum
            ? v === numVal
            : String(v).toUpperCase() === valRaw.toUpperCase();
        }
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
    if (!om) {
      return { rows: [], error: `Unsupported ORDER BY expression: ${orderRaw}` };
    }
    const [, col, dir = "ASC"] = om;
    if (!ALLOWED_SQL_COLUMNS.has(col)) {
      return { rows: [], error: `Unknown column in ORDER BY: ${col}` };
    }
    rows.sort((a, b) => {
      const av = a[col];
      const bv = b[col];
      if (av === bv) return 0;
      if (av == null || bv == null) return 0;
      const cmp = av > bv ? 1 : -1;
      return dir.toUpperCase() === "DESC" ? -cmp : cmp;
    });
  }

  if (colsRaw !== "*") {
    const cols = colsRaw.split(",").map((c) => c.trim());
    for (const c of cols) {
      if (!ALLOWED_SQL_COLUMNS.has(c)) {
        return { rows: [], error: `Unknown column in SELECT list: ${c}` };
      }
    }
    rows = rows.map((row) => {
      const projected: Record<string, unknown> = {};
      for (const c of cols) {
        projected[c] = row[c];
      }
      return projected;
    });
  }

  return { rows };
}

export function executeArenaProblem(
  problem: CodingProblem,
  code: string
): ArenaExecutionOutput {
  if (code.length > MAX_CODE_LENGTH) {
    return {
      executed: false,
      executionMode:
        problem.language === "javascript"
          ? "live-js"
          : problem.language === "sql"
          ? "live-sql"
          : "guided-demo",
      passedAll: false,
      stdout: "",
      error: `Code exceeds maximum allowed length (${MAX_CODE_LENGTH} characters).`,
      results: [],
    };
  }

  if (problem.language === "javascript" && problem.testCases) {
    const logs: string[] = [];
    const results: ArenaCaseResult[] = [];

    try {
      const sandbox = Object.assign(Object.create(null), {
        console: {
          log: (...args: unknown[]) =>
            logs.push(
              args
                .map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a)))
                .join(" ")
            ),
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
      });
      const context = vm.createContext(sandbox, {
        codeGeneration: { strings: false, wasm: false },
      });
      vm.runInContext(code, context, { timeout: 400 });

      const fnName = problem.functionName || "solve";
      if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(fnName)) {
        return {
          executed: true,
          executionMode: "live-js",
          passedAll: false,
          stdout: logs.join("\n"),
          error: "Invalid target function name.",
          results: [],
        };
      }

      const fnExists = vm.runInContext(`typeof ${fnName} === "function"`, context, {
        timeout: 100,
      });
      if (!fnExists) {
        return {
          executed: true,
          executionMode: "live-js",
          passedAll: false,
          stdout: logs.join("\n"),
          error: `Expected a function named \`${fnName}\`.`,
          results: [],
        };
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
      return {
        executed: true,
        executionMode: "live-js",
        passedAll: false,
        stdout: logs.join("\n"),
        error: err instanceof Error ? err.message : "Runtime execution error",
        results: [],
      };
    }

    const passedCount = results.filter((r) => r.passed).length;
    const passedAll = results.length > 0 && passedCount === results.length;

    return {
      executed: true,
      executionMode: "live-js",
      passedAll,
      stdout: logs.join("\n"),
      results,
    };
  }

  if (problem.language === "sql") {
    const evalRes = evaluateSqlSelect(code);
    if (evalRes.error) {
      return {
        executed: true,
        executionMode: "live-sql",
        passedAll: false,
        stdout: "",
        error: evalRes.error,
        results: [],
        sqlRows: [],
      };
    }

    const expectedRows = [
      { name: "Akshara", cgpa: 9.1 },
      { name: "Kabir", cgpa: 8.8 },
      { name: "Rhea", cgpa: 8.6 },
    ];
    const passedAll = JSON.stringify(evalRes.rows) === JSON.stringify(expectedRows);

    return {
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
    };
  }

  return {
    executed: false,
    executionMode: "guided-demo",
    passedAll: false,
    stdout: "",
    results: [],
    demoNotice: `Interactive Guided Mode (Demo): Live server compilation is not configured for ${problem.language.toUpperCase()}. Switch to JavaScript or SQL for live test-case execution, or review the hints and solution explanation below.`,
  };
}
