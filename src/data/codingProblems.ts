export type CodingCategory =
  | "JavaScript"
  | "SQL"
  | "Python"
  | "C Programming"
  | "Java"
  | "Data Structures"
  | "Algorithms"
  | "Problem Solving";

export interface CodingProblem {
  id: string;
  title: string;
  category: CodingCategory;
  language: "javascript" | "sql" | "python" | "c" | "java";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  supportsLiveExecution: boolean;
  description: string;
  sampleInput: string;
  expectedOutput: string;
  starterCode: string;
  functionName?: string;
  hints: string[];
  solutionExplanation: string;
  solutionCode: string;
  testCases?: Array<{
    label: string;
    argsJson: string;
    expectedJson: string;
  }>;
  sqlExpectedColumns?: string[];
  sqlExpectedRowCount?: number;
  sqlRequiredKeywords?: string[];
}

export const CODING_PROBLEMS: CodingProblem[] = [
  {
    id: "prob-js-sum-even",
    title: "Sum of Even Numbers",
    category: "JavaScript",
    language: "javascript",
    difficulty: "Beginner",
    supportsLiveExecution: true,
    description:
      "Write a function `solve(nums)` that takes an array of integers and returns the sum of all even numbers.",
    sampleInput: "[1, 2, 3, 4, 6]",
    expectedOutput: "12",
    functionName: "solve",
    starterCode: `function solve(nums) {\n  // Return the sum of even integers in nums\n  let sum = 0;\n  for (const n of nums) {\n    if (n % 2 === 0) sum += n;\n  }\n  return sum;\n}`,
    hints: [
      "An integer n is even when n % 2 === 0.",
      "Initialize sum = 0 and loop through every element in nums.",
    ],
    solutionExplanation:
      "Iterate once across the array (O(n) time, O(1) space) and accumulate numbers divisible by 2.",
    solutionCode: `function solve(nums) {\n  return nums.filter((n) => n % 2 === 0).reduce((a, b) => a + b, 0);\n}`,
    testCases: [
      { label: "Mixed numbers", argsJson: "[[1, 2, 3, 4, 6]]", expectedJson: "12" },
      { label: "All odd", argsJson: "[[1, 3, 5]]", expectedJson: "0" },
      { label: "With negatives", argsJson: "[[-2, 4, 7]]", expectedJson: "2" },
    ],
  },
  {
    id: "prob-ds-valid-parens",
    title: "Valid Brackets Stack Check",
    category: "Data Structures",
    language: "javascript",
    difficulty: "Intermediate",
    supportsLiveExecution: true,
    description:
      "Given a string `s` containing only `(`, `)`, `{`, `}`, `[`, `]`, return `true` if every bracket closes in the correct order.",
    sampleInput: "\"({[]})\"",
    expectedOutput: "true",
    functionName: "solve",
    starterCode: `function solve(s) {\n  const stack = [];\n  const pairs = { ")": "(", "}": "{", "]": "[" };\n  for (const ch of s) {\n    if (ch === "(" || ch === "{" || ch === "[") {\n      stack.push(ch);\n    } else if (stack.pop() !== pairs[ch]) {\n      return false;\n    }\n  }\n  return stack.length === 0;\n}`,
    hints: [
      "Use an array as a LIFO stack: push opening brackets and pop on closing brackets.",
      "At the end, return true only if stack.length === 0.",
    ],
    solutionExplanation:
      "A stack naturally tracks the most recent unclosed bracket in O(n) linear time.",
    solutionCode: `function solve(s) {\n  const stack = [];\n  const map = { ")": "(", "}": "{", "]": "[" };\n  for (const ch of s) {\n    if (!map[ch]) stack.push(ch);\n    else if (stack.pop() !== map[ch]) return false;\n  }\n  return stack.length === 0;\n}`,
    testCases: [
      { label: "Nested valid", argsJson: "[\"({[]})\"]", expectedJson: "true" },
      { label: "Mismatched", argsJson: "[\"([)]\"]", expectedJson: "false" },
      { label: "Empty", argsJson: "[\"\"]", expectedJson: "true" },
    ],
  },
  {
    id: "prob-algo-two-sum",
    title: "Two Sum Indices",
    category: "Algorithms",
    language: "javascript",
    difficulty: "Intermediate",
    supportsLiveExecution: true,
    description:
      "Given an integer array `nums` and integer `target`, return `[i, j]` indices of two distinct elements adding up to `target`.",
    sampleInput: "[2, 7, 11, 15], 9",
    expectedOutput: "[0, 1]",
    functionName: "solve",
    starterCode: `function solve(nums, target) {\n  const seen = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (seen.has(need)) return [seen.get(need), i];\n    seen.set(nums[i], i);\n  }\n  return [];\n}`,
    hints: [
      "Store each visited value -> index in a Map.",
      "For each element x, check if (target - x) is already in the Map.",
    ],
    solutionExplanation:
      "Hash map complement lookup reduces Two Sum from O(n^2) nested loops down to O(n).",
    solutionCode: `function solve(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    if (map.has(target - nums[i])) return [map.get(target - nums[i]), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
    testCases: [
      { label: "Standard case", argsJson: "[[2, 7, 11, 15], 9]", expectedJson: "[0,1]" },
      { label: "Later pair", argsJson: "[[3, 2, 4], 6]", expectedJson: "[1,2]" },
    ],
  },
  {
    id: "prob-ps-max-subarray",
    title: "Maximum Subarray Sum (Kadane)",
    category: "Problem Solving",
    language: "javascript",
    difficulty: "Advanced",
    supportsLiveExecution: true,
    description:
      "Find the contiguous subarray with the largest sum inside integer array `nums` and return that maximum sum.",
    sampleInput: "[-2, 1, -3, 4, -1, 2, 1, -5, 4]",
    expectedOutput: "6",
    functionName: "solve",
    starterCode: `function solve(nums) {\n  let best = nums[0];\n  let current = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    current = Math.max(nums[i], current + nums[i]);\n    best = Math.max(best, current);\n  }\n  return best;\n}`,
    hints: [
      "At each index, decide whether extending the previous subarray or starting fresh is larger.",
      "Track the global best sum across all steps.",
    ],
    solutionExplanation:
      "Kadane's Algorithm runs in O(n) time and O(1) space by discarding negative running prefixes.",
    solutionCode: `function solve(nums) {\n  let best = nums[0], cur = nums[0];\n  for (let i = 1; i < nums.length; i++) {\n    cur = Math.max(nums[i], cur + nums[i]);\n    best = Math.max(best, cur);\n  }\n  return best;\n}`,
    testCases: [
      { label: "Mixed values", argsJson: "[[-2,1,-3,4,-1,2,1,-5,4]]", expectedJson: "6" },
      { label: "Single negative", argsJson: "[[-5]]", expectedJson: "-5" },
    ],
  },
  {
    id: "prob-sql-top-students",
    title: "Filter & Rank CSE Students",
    category: "SQL",
    language: "sql",
    difficulty: "Beginner",
    supportsLiveExecution: true,
    description:
      "Query the `students` table (`id, name, branch, cgpa, solved`) to return `name` and `cgpa` for students in `CSE` with `cgpa >= 8.5`, ordered by `cgpa DESC`.",
    sampleInput: "Table: students (5 sample rows)",
    expectedOutput: "Akshara (9.1), Kabir (8.8), Rhea (8.6)",
    starterCode: `SELECT name, cgpa\nFROM students\nWHERE branch = 'CSE' AND cgpa >= 8.5\nORDER BY cgpa DESC;`,
    hints: [
      "Use WHERE branch = 'CSE' AND cgpa >= 8.5 to filter rows.",
      "Sort descending using ORDER BY cgpa DESC.",
    ],
    solutionExplanation:
      "Combines column projection, dual predicate filtering, and descending sorting.",
    solutionCode: `SELECT name, cgpa FROM students WHERE branch = 'CSE' AND cgpa >= 8.5 ORDER BY cgpa DESC;`,
    sqlExpectedColumns: ["name", "cgpa"],
    sqlExpectedRowCount: 3,
    sqlRequiredKeywords: ["SELECT", "FROM", "STUDENTS", "WHERE", "ORDER BY"],
  },
  {
    id: "prob-py-freq",
    title: "Character Frequency Dictionary",
    category: "Python",
    language: "python",
    difficulty: "Beginner",
    supportsLiveExecution: false,
    description:
      "Write a Python function `char_freq(text)` that returns a dictionary counting how many times each lowercase letter appears.",
    sampleInput: "\"careeros\"",
    expectedOutput: "{'c': 1, 'a': 1, 'r': 2, 'e': 2, 'o': 1, 's': 1}",
    starterCode: `def char_freq(text: str) -> dict:\n    counts = {}\n    for ch in text.lower():\n        if ch.isalpha():\n            counts[ch] = counts.get(ch, 0) + 1\n    return counts`,
    hints: [
      "Use `counts.get(ch, 0) + 1` to avoid KeyError on unseen characters.",
      "Normalize uppercase letters with `.lower()`.",
    ],
    solutionExplanation:
      "Python's dict.get(key, default) makes frequency counting concise and readable in O(n).",
    solutionCode: `from collections import Counter\ndef char_freq(text: str) -> dict:\n    return dict(Counter(c for c in text.lower() if c.isalpha()))`,
  },
  {
    id: "prob-c-reverse-array",
    title: "In-Place Array Reversal",
    category: "C Programming",
    language: "c",
    difficulty: "Beginner",
    supportsLiveExecution: false,
    description:
      "Reverse an integer array `arr` of size `n` in-place in C using two pointers without allocating a second array.",
    sampleInput: "arr = {10, 20, 30, 40}, n = 4",
    expectedOutput: "{40, 30, 20, 10}",
    starterCode: `#include <stdio.h>\n\nvoid reverseArray(int arr[], int n) {\n    int left = 0, right = n - 1;\n    while (left < right) {\n        int tmp = arr[left];\n        arr[left] = arr[right];\n        arr[right] = tmp;\n        left++;\n        right--;\n    }\n}`,
    hints: [
      "Maintain two indices: left = 0 and right = n - 1.",
      "Swap arr[left] and arr[right] while left < right.",
    ],
    solutionExplanation:
      "Two-pointer swapping performs n/2 swaps using O(1) auxiliary memory.",
    solutionCode: `void reverseArray(int arr[], int n) {\n    for (int l = 0, r = n - 1; l < r; l++, r--) {\n        int t = arr[l]; arr[l] = arr[r]; arr[r] = t;\n    }\n}`,
  },
  {
    id: "prob-java-binary-search",
    title: "Binary Search in Sorted Array",
    category: "Java",
    language: "java",
    difficulty: "Intermediate",
    supportsLiveExecution: false,
    description:
      "Implement iterative Binary Search in Java to return the index of `target` in sorted array `nums`, or `-1` if absent.",
    sampleInput: "nums = [2, 5, 8, 12, 16, 23], target = 12",
    expectedOutput: "3",
    starterCode: `public class Solution {\n    public static int binarySearch(int[] nums, int target) {\n        int low = 0, high = nums.length - 1;\n        while (low <= high) {\n            int mid = low + (high - low) / 2;\n            if (nums[mid] == target) return mid;\n            if (nums[mid] < target) low = mid + 1;\n            else high = mid - 1;\n        }\n        return -1;\n    }\n}`,
    hints: [
      "Compute mid = low + (high - low) / 2 to avoid integer overflow.",
      "Cut the search half each iteration in O(log n).",
    ],
    solutionExplanation:
      "Binary search halves the remaining search space every step, achieving O(log n) lookup.",
    solutionCode: `int mid = low + (high - low) / 2;`,
  },
];
