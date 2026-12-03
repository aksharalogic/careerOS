export interface LearningTopic {
  id: string;
  title: string;
  estimatedMinutes: number;
  explanation: string;
  concepts: string[];
  exampleLanguage: string;
  exampleCode: string;
  resources: Array<{ title: string; kind: string; note: string }>;
  exercise: {
    prompt: string;
    hint: string;
    sampleAnswer: string;
  };
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  miniProject: string;
}

export interface LearningStage {
  id: string;
  stageNumber: number;
  title: string;
  subtitle: string;
  topics: LearningTopic[];
}

export const FULL_STACK_STAGES: LearningStage[] = [
  {
    id: "stage-1",
    stageNumber: 1,
    title: "Programming Fundamentals",
    subtitle: "Start from zero: think like a problem solver before memorizing syntax.",
    topics: [
      {
        id: "s1-logic",
        title: "Programming Logic & Flow",
        estimatedMinutes: 20,
        explanation:
          "A program is simply a clear, step-by-step recipe a computer follows in order. Before writing code, you break a big problem into tiny inputs, steps, and outputs.",
        concepts: [
          "Sequence: instructions run top to bottom one at a time",
          "Input -> Process -> Output mental model",
          "Pseudocode: writing steps in plain English before coding",
          "Edge cases: what happens when input is empty or zero",
        ],
        exampleLanguage: "javascript",
        exampleCode: `// Recipe: Calculate exam average and pass status
const math = 78;
const coding = 84;
const average = (math + coding) / 2;
console.log("Average:", average, "Passed:", average >= 40);`,
        resources: [
          { title: "CS50 Scratch & Computational Thinking", kind: "Guide", note: "Visual logic blocks for absolute beginners" },
          { title: "Flowchart Basics", kind: "Reference", note: "Representing decisions and loops cleanly" },
        ],
        exercise: {
          prompt: "Write pseudocode steps to check whether a student is eligible for campus placement (CGPA >= 7.0 and zero active backlogs).",
          hint: "Check both conditions together using AND logic before printing Eligible or Not Eligible.",
          sampleAnswer: "1. Read cgpa and backlogs\n2. If cgpa >= 7.0 AND backlogs == 0 -> print Eligible\n3. Else -> print Not Eligible",
        },
        quiz: {
          question: "What is the best first step when you get a brand-new coding problem?",
          options: [
            "Immediately type random syntax until it compiles",
            "Break the task into Input -> Steps -> Output in plain English",
            "Copy a complex library from GitHub",
            "Skip testing small inputs",
          ],
          correctIndex: 1,
          explanation: "Clarifying inputs, steps, and expected output first prevents 80% of beginner logic bugs.",
        },
        miniProject: "Draft a 5-step Morning Study Planner flowchart in notes covering wake-up, task check, and break timing.",
      },
      {
        id: "s1-variables",
        title: "Variables & Data Types",
        estimatedMinutes: 25,
        explanation:
          "Variables are labeled boxes in memory where your program stores values like your name, age, or score so you can reuse and update them.",
        concepts: [
          "let vs const (use const unless the value needs to change)",
          "Primitive types: String (text), Number (integers/decimals), Boolean (true/false)",
          "Naming conventions: camelCase (studentName) for clarity",
          "Type mismatch bugs (e.g., '5' + 2 = '52' vs 5 + 2 = 7)",
        ],
        exampleLanguage: "javascript",
        exampleCode: `const studentName = "Akshara";
let creditsCompleted = 18;
const isEligible = true;
creditsCompleted = creditsCompleted + 4;
console.log(studentName, creditsCompleted, isEligible);`,
        resources: [
          { title: "MDN JavaScript Data Types", kind: "Docs", note: "Clear overview of strings, numbers, booleans" },
        ],
        exercise: {
          prompt: "Declare variables for a course title, credits (number), and completed (boolean), then print a formatted summary.",
          hint: "Use const for courseTitle and let for credits if it might change.",
          sampleAnswer: `const course = "Data Structures";\nlet credits = 4;\nconst completed = false;\nconsole.log(course, credits, completed);`,
        },
        quiz: {
          question: "Which declaration should you choose by default when a value should NOT be reassigned?",
          options: ["var", "const", "let", "static"],
          correctIndex: 1,
          explanation: "const prevents accidental reassignment and makes code intent obvious.",
        },
        miniProject: "Build a Student ID Card formatter script storing name, roll number, branch, and graduation year.",
      },
      {
        id: "s1-conditionals",
        title: "Conditional Statements",
        estimatedMinutes: 25,
        explanation:
          "Conditionals let your program make decisions—just like choosing whether to carry an umbrella based on whether it is raining.",
        concepts: [
          "Comparison operators: === (strict equality), >, <, >=, !==",
          "if / else if / else branching",
          "Logical operators: && (AND), || (OR), ! (NOT)",
        ],
        exampleLanguage: "javascript",
        exampleCode: `const marks = 86;
if (marks >= 90) {
  console.log("Grade A+");
} else if (marks >= 75) {
  console.log("Grade A");
} else {
  console.log("Keep Practicing");
}`,
        resources: [
          { title: "Making Decisions in Code", kind: "Interactive", note: "Practice boolean truth tables" },
        ],
        exercise: {
          prompt: "Given a number n, print 'Even' if divisible by 2, otherwise print 'Odd'.",
          hint: "Use the remainder operator n % 2 === 0.",
          sampleAnswer: `const n = 14;\nconsole.log(n % 2 === 0 ? "Even" : "Odd");`,
        },
        quiz: {
          question: "What does `5 === '5'` evaluate to in JavaScript?",
          options: ["true", "false", "undefined", "SyntaxError"],
          correctIndex: 1,
          explanation: "Strict equality (===) checks both value AND type, so number 5 !== string '5'.",
        },
        miniProject: "Create a Grade & Scholarship Calculator that classifies marks into Distinction, First Class, Pass, or Retake.",
      },
      {
        id: "s1-loops",
        title: "Loops & Repetition",
        estimatedMinutes: 30,
        explanation:
          "Instead of writing console.log 100 times, loops repeat an action automatically until a stopping condition is reached.",
        concepts: [
          "for loop (when you know how many times to repeat)",
          "while loop (repeat while a condition stays true)",
          "Avoiding infinite loops by updating the counter",
          "break and continue keywords",
        ],
        exampleLanguage: "javascript",
        exampleCode: `let sum = 0;
for (let i = 1; i <= 5; i++) {
  sum += i;
}
console.log("Sum 1..5 =", sum); // 15`,
        resources: [
          { title: "Visualizing Loops", kind: "Guide", note: "Step-by-step variable trace tables" },
        ],
        exercise: {
          prompt: "Print the multiplication table of 7 from 7 x 1 up to 7 x 10.",
          hint: "Loop i from 1 to 10 and multiply 7 * i.",
          sampleAnswer: `for (let i = 1; i <= 10; i++) console.log("7 x " + i + " = " + 7 * i);`,
        },
        quiz: {
          question: "How many times does `for (let i = 0; i < 4; i++)` execute?",
          options: ["3 times", "4 times", "5 times", "Infinite"],
          correctIndex: 1,
          explanation: "It runs for i = 0, 1, 2, 3 — a total of 4 iterations.",
        },
        miniProject: "Write a Habit Streak Counter that sums daily study minutes across 7 days.",
      },
      {
        id: "s1-functions",
        title: "Functions & Modularity",
        estimatedMinutes: 30,
        explanation:
          "Functions bundle reusable logic under a clean name. You pass inputs (parameters) and get an output (return value).",
        concepts: [
          "Function parameters vs arguments",
          "return statement (sending data back vs just printing)",
          "Arrow functions: const add = (a, b) => a + b",
          "Single Responsibility: one function = one clear job",
        ],
        exampleLanguage: "javascript",
        exampleCode: `function calculatePercentage(obtained, total) {
  if (total === 0) return 0;
  return Math.round((obtained / total) * 100);
}
console.log(calculatePercentage(42, 50)); // 84`,
        resources: [{ title: "Clean Functions Guide", kind: "Article", note: "Writing testable pure functions" }],
        exercise: {
          prompt: "Write a function isPalindrome(word) that returns true if a word reads the same backward.",
          hint: "Compare characters from left and right using a loop or reverse().",
          sampleAnswer: `const isPalindrome = (w) => w === w.split("").reverse().join("");`,
        },
        quiz: {
          question: "If a function omits a `return` statement, what does calling it return in JavaScript?",
          options: ["null", "0", "undefined", "false"],
          correctIndex: 2,
          explanation: "Functions without an explicit return value evaluate to undefined.",
        },
        miniProject: "Build a CGPA Helper Library with 3 functions: toGradePoints, averagePoints, and formatSummary.",
      },
      {
        id: "s1-arrays",
        title: "Arrays & Lists",
        estimatedMinutes: 30,
        explanation:
          "An array stores an ordered collection of items under one variable—like a list of student scores or tasks.",
        concepts: [
          "Zero-based indexing (arr[0] is the first element)",
          "push, pop, length",
          "Iterating with for..of and .map() / .filter()",
          "Finding max, min, and average in a single pass",
        ],
        exampleLanguage: "javascript",
        exampleCode: `const scores = [72, 88, 95, 64];
const passed = scores.filter((s) => s >= 70);
console.log("Passed count:", passed.length); // 3`,
        resources: [{ title: "Array Methods Cheat Sheet", kind: "Reference", note: "map, filter, reduce made simple" }],
        exercise: {
          prompt: "Find the largest number in [12, 45, 7, 89, 23] without using Math.max.",
          hint: "Track let max = arr[0] and update whenever arr[i] > max.",
          sampleAnswer: `let max = arr[0]; for (const n of arr) if (n > max) max = n;`,
        },
        quiz: {
          question: "What is the index of the last item in an array of length 5?",
          options: ["5", "4", "1", "-1"],
          correctIndex: 1,
          explanation: "Indices start at 0, so 5 items occupy indices 0, 1, 2, 3, and 4.",
        },
        miniProject: "Implement an In-Memory To-Do List supporting addTask, removeTask, and listPending.",
      },
      {
        id: "s1-strings",
        title: "Strings & Text Manipulation",
        estimatedMinutes: 25,
        explanation:
          "Strings represent text. Web apps constantly clean emails, format usernames, search keywords, and parse inputs.",
        concepts: [
          "trim(), toLowerCase(), includes(), split(), join()",
          "Template literals: `Hello ${name}`",
          "Character indexing and frequency counting",
        ],
        exampleLanguage: "javascript",
        exampleCode: `const rawEmail = "  Akshara@College.Edu ";
const clean = rawEmail.trim().toLowerCase();
console.log(clean.endsWith(".edu")); // true`,
        resources: [{ title: "Mastering String Methods", kind: "Docs", note: "Essential text processing patterns" }],
        exercise: {
          prompt: "Count how many vowels appear in any input string.",
          hint: "Lowercase the string and check if 'aeiou'.includes(ch).",
          sampleAnswer: `const countVowels = (s) => [...s.toLowerCase()].filter(c => "aeiou".includes(c)).length;`,
        },
        quiz: {
          question: "Which method removes leading and trailing spaces from a string?",
          options: ["strip()", "clean()", "trim()", "slice()"],
          correctIndex: 2,
          explanation: "String.prototype.trim() strips whitespace from both ends without changing internal spaces.",
        },
        miniProject: "Create a Resume Keyword Highlighter that checks which required skills appear in a bio string.",
      },
      {
        id: "s1-problemsolving",
        title: "Basic Problem Solving",
        estimatedMinutes: 35,
        explanation:
          "Problem solving is the skill of turning unfamiliar coding questions into working patterns like counting frequencies, two-pointers, and dry-running on paper.",
        concepts: [
          "Dry-running code row by row with sample inputs",
          "Frequency map (Object / Map) for counting duplicates",
          "Reading error tracebacks calmly",
        ],
        exampleLanguage: "javascript",
        exampleCode: `// Two-Sum logic using a lookup object
function hasPairSum(nums, target) {
  const seen = new Set();
  for (const n of nums) {
    if (seen.has(target - n)) return true;
    seen.add(n);
  }
  return false;
}`,
        resources: [{ title: "Dry-Run Method for Beginners", kind: "Guide", note: "How to trace loops without a debugger" }],
        exercise: {
          prompt: "Given an array of numbers, return true if any number appears at least twice.",
          hint: "Insert elements into a Set and check if size < array.length.",
          sampleAnswer: `const hasDuplicate = (nums) => new Set(nums).size !== nums.length;`,
        },
        quiz: {
          question: "Why is a Set or Hash Map useful for duplicate-checking?",
          options: [
            "It sorts the array automatically",
            "It allows near-instant O(1) lookup instead of nested loops",
            "It removes strings",
            "It runs only in Python",
          ],
          correctIndex: 1,
          explanation: "Hash-based lookup avoids scanning the entire array repeatedly.",
        },
        miniProject: "Solve 3 beginner problems in the Coding Arena using Arrays and Strings.",
      },
    ],
  },
  {
    id: "stage-2",
    stageNumber: 2,
    title: "Web Fundamentals",
    subtitle: "Learn how browsers render pages, style layouts, and respond to clicks.",
    topics: [
      {
        id: "s2-html",
        title: "Semantic HTML5",
        estimatedMinutes: 25,
        explanation:
          "HTML provides the skeleton of every web page. Using semantic tags like <header>, <main>, <nav>, and <button> makes pages accessible to screen readers and search engines.",
        concepts: [
          "Document structure: <!doctype html>, <head>, <body>",
          "Semantic elements: header, nav, main, section, article, footer",
          "Forms, labels, and accessible attributes (alt, aria-label)",
        ],
        exampleLanguage: "html",
        exampleCode: `<article>
  <h2>Student Portfolio</h2>
  <p>Built with semantic HTML5 and accessible landmarks.</p>
  <button type="button">Inspect Project</button>
</article>`,
        resources: [{ title: "MDN HTML Elements Reference", kind: "Docs", note: "Semantic structure & forms" }],
        exercise: {
          prompt: "Create a semantic contact form with Name, Email, Message textarea, and Submit button.",
          hint: "Link each <label for='...'> to its matching input id.",
          sampleAnswer: `<form><label for="email">Email</label><input id="email" type="email" required /><button type="submit">Send</button></form>`,
        },
        quiz: {
          question: "Which tag should you use for an interactive action like opening a menu?",
          options: ["<div>", "<span>", "<button>", "<p>"],
          correctIndex: 2,
          explanation: "<button> comes with built-in keyboard Enter/Space support and screen-reader semantics.",
        },
        miniProject: "Author a clean 1-page Personal Bio HTML sheet with semantic landmarks.",
      },
      {
        id: "s2-css",
        title: "Modern CSS & Box Model",
        estimatedMinutes: 30,
        explanation:
          "CSS controls colors, spacing, typography, and positioning. Understanding the Box Model (content, padding, border, margin) solves almost every layout mystery.",
        concepts: [
          "Box model: padding (inside) vs margin (outside)",
          "box-sizing: border-box",
          "Flexbox for 1D rows/columns and CSS Grid for 2D layouts",
        ],
        exampleLanguage: "css",
        exampleCode: `.card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border: 1px solid #d8d3c6;
  border-radius: 8px;
}`,
        resources: [{ title: "Flexbox & Grid Interactive Guide", kind: "Reference", note: "Visualizing alignment axes" }],
        exercise: {
          prompt: "Center a 3-card row with 16px gaps using CSS Grid or Flexbox.",
          hint: "Use display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;",
          sampleAnswer: `.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }`,
        },
        quiz: {
          question: "Which CSS property adds space INSIDE a card's border?",
          options: ["margin", "padding", "gap", "outline"],
          correctIndex: 1,
          explanation: "Padding creates breathing room between the element's content and its border.",
        },
        miniProject: "Style your Bio sheet into an architectural 2-column profile card.",
      },
      {
        id: "s2-responsive",
        title: "Responsive Web Design",
        estimatedMinutes: 25,
        explanation:
          "Responsive design ensures your app looks crisp on phones, tablets, and 1440px laptops without horizontal scrolling.",
        concepts: [
          "Mobile-first media queries (@media (min-width: 768px))",
          "Fluid widths (max-w-6xl, w-full, %, rem)",
          "Viewport meta tag & touch-friendly 44px tap targets",
        ],
        exampleLanguage: "css",
        exampleCode: `.layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}
@media (min-width: 768px) {
  .layout { grid-template-columns: 260px 1fr; }
}`,
        resources: [{ title: "Responsive Layouts Principles", kind: "Guide", note: "Breakpoints and fluid typography" }],
        exercise: {
          prompt: "Convert a 3-column desktop grid so it stacks into 1 column on screens narrower than 640px.",
          hint: "Start with grid-cols-1 and apply md:grid-cols-3.",
          sampleAnswer: `<div class="grid grid-cols-1 md:grid-cols-3 gap-4">...</div>`,
        },
        quiz: {
          question: "What happens if `<meta name='viewport' content='width=device-width, initial-scale=1.0'>` is missing?",
          options: [
            "JavaScript stops running",
            "Mobile browsers zoom out to simulate a wide desktop screen",
            "CSS colors turn grayscale",
            "Images disappear",
          ],
          correctIndex: 1,
          explanation: "Without the viewport tag, mobile devices render at ~980px width and shrink text tiny.",
        },
        miniProject: "Build a responsive 3-project grid that collapses cleanly on mobile.",
      },
      {
        id: "s2-js",
        title: "JavaScript Fundamentals",
        estimatedMinutes: 35,
        explanation:
          "JavaScript brings web pages to life—handling events, validating inputs, calculating data, and talking to servers.",
        concepts: [
          "Objects & destructuring ({ name, role })",
          "Callbacks and higher-order array helpers (.map, .filter, .reduce)",
          "Asynchronous basics: Promises & async/await",
        ],
        exampleLanguage: "javascript",
        exampleCode: `const tasks = [
  { title: "Arrays Quiz", done: true },
  { title: "DOM Lab", done: false },
];
const openTitles = tasks.filter(t => !t.done).map(t => t.title);
console.log(openTitles); // ["DOM Lab"]`,
        resources: [{ title: "JavaScript.info Fundamentals", kind: "Docs", note: "Clear examples from variables to async" }],
        exercise: {
          prompt: "Use .reduce() to compute total study minutes from [{mins: 20}, {mins: 35}, {mins: 15}].",
          hint: "arr.reduce((sum, item) => sum + item.mins, 0)",
          sampleAnswer: `const total = list.reduce((acc, x) => acc + x.mins, 0);`,
        },
        quiz: {
          question: "What does `Array.prototype.map()` return?",
          options: [
            "Nothing (undefined)",
            "A single summed number",
            "A new array of the same length with transformed items",
            "Only items matching true",
          ],
          correctIndex: 2,
          explanation: ".map() transforms every item 1-to-1 into a brand-new array.",
        },
        miniProject: "Create a Study Session Filter script that sorts sessions by duration.",
      },
      {
        id: "s2-dom",
        title: "DOM Manipulation & Events",
        estimatedMinutes: 30,
        explanation:
          "The DOM (Document Object Model) is the live tree of HTML elements in browser memory that JavaScript can read, update, and listen to.",
        concepts: [
          "document.querySelector & textContent (safe text updates)",
          "addEventListener('click' | 'submit', handler)",
          "preventDefault() on forms & dynamic element creation",
        ],
        exampleLanguage: "javascript",
        exampleCode: `const btn = document.querySelector("#complete-btn");
btn.addEventListener("click", () => {
  btn.textContent = "Completed";
  btn.disabled = true;
});`,
        resources: [{ title: "DOM Events Explained", kind: "Guide", note: "Click, input, submit, and bubbling" }],
        exercise: {
          prompt: "Attach a submit listener to a form that reads an input value without reloading the page.",
          hint: "Call e.preventDefault() inside the submit event callback.",
          sampleAnswer: `form.addEventListener("submit", (e) => { e.preventDefault(); console.log(input.value); });`,
        },
        quiz: {
          question: "Why should you prefer `element.textContent` over `element.innerHTML` for user text?",
          options: [
            "textContent is slower",
            "textContent prevents accidental HTML/script injection (XSS)",
            "innerHTML only works on tables",
            "textContent adds bold styling",
          ],
          correctIndex: 1,
          explanation: "textContent safely renders literal strings without executing untrusted HTML tags.",
        },
        miniProject: "Build a live Interactive Flashcard Flipper using vanilla HTML, CSS, and DOM events.",
      },
    ],
  },
  {
    id: "stage-3",
    stageNumber: 3,
    title: "Frontend Development",
    subtitle: "Build modular, stateful React user interfaces connected to live APIs.",
    topics: [
      {
        id: "s3-advjs",
        title: "Advanced JS & Async Patterns",
        estimatedMinutes: 30,
        explanation:
          "Modern frontend code relies on ES modules, immutability, spread syntax, and clean async/await error handling.",
        concepts: [
          "Spread operator ({ ...user, level: 'Intermediate' })",
          "Optional chaining (?.) & nullish coalescing (??)",
          "async / await with try / catch / finally",
        ],
        exampleLanguage: "javascript",
        exampleCode: `async function fetchProfile() {
  try {
    const res = await fetch("/api/state");
    if (!res.ok) throw new Error("Request failed");
    return await res.json();
  } catch (err) {
    console.error(err.message);
  }
}`,
        resources: [{ title: "Async JavaScript Patterns", kind: "Docs", note: "Fetch API and error handling" }],
        exercise: {
          prompt: "Immutably update a user's city inside a state object without mutating the original object.",
          hint: "Return { ...user, city: 'Bengaluru' }.",
          sampleAnswer: `const nextUser = { ...user, city: "Bengaluru" };`,
        },
        quiz: {
          question: "What does `profile?.github ?? 'Not added'` return if `profile.github` is `undefined`?",
          options: ["undefined", "null", "'Not added'", "Throws TypeError"],
          correctIndex: 2,
          explanation: "Nullish coalescing (??) falls back to the right side when the left is null or undefined.",
        },
        miniProject: "Write an async fetch helper that displays loading, data, and error states cleanly.",
      },
      {
        id: "s3-react-comp",
        title: "React & Reusable Components",
        estimatedMinutes: 35,
        explanation:
          "React breaks complex interfaces into small, predictable building blocks called Components that accept inputs (props) and return JSX UI.",
        concepts: [
          "JSX syntax & expressions inside {}",
          "Props for passing data & callback handlers down",
          "Rendering lists cleanly with unique `key` props",
        ],
        exampleLanguage: "tsx",
        exampleCode: `function CourseCard({ title, stage }: { title: string; stage: number }) {
  return (
    <div className="p-4 border rounded-lg">
      <span>Stage {stage}</span>
      <h3>{title}</h3>
    </div>
  );
}`,
        resources: [{ title: "React Official Quick Start", kind: "Docs", note: "Thinking in React components" }],
        exercise: {
          prompt: "Create a BadgeRow component that accepts an array of skill names and renders each with a unique key.",
          hint: "Use skills.map(skill => <span key={skill}>{skill}</span>).",
          sampleAnswer: `const BadgeRow = ({ skills }: { skills: string[] }) => <div>{skills.map(s => <span key={s}>{s}</span>)}</div>;`,
        },
        quiz: {
          question: "Why does React require a unique `key` prop when rendering a list?",
          options: [
            "To style items in CSS",
            "To track which items changed, added, or moved efficiently",
            "To sort items alphabetically",
            "To encrypt component state",
          ],
          correctIndex: 1,
          explanation: "Stable keys let React reconcile list updates accurately without re-creating DOM nodes.",
        },
        miniProject: "Build a modular TopicChecklist component with progress count.",
      },
      {
        id: "s3-state",
        title: "State Management & Hooks",
        estimatedMinutes: 35,
        explanation:
          "State is data that changes over time—like typed input, active tabs, or completed tasks. React re-renders UI automatically when state updates.",
        concepts: [
          "useState for local interactive values",
          "useEffect for syncing with external APIs or localStorage",
          "Lifting state up so sibling components stay synchronized",
        ],
        exampleLanguage: "tsx",
        exampleCode: `const [count, setCount] = useState(0);
return (
  <button onClick={() => setCount(c => c + 1)}>
    Completed Topics: {count}
  </button>
);`,
        resources: [{ title: "React State & Lifecycle", kind: "Docs", note: "When and how to use hooks" }],
        exercise: {
          prompt: "Create a controlled search input state that filters a list of languages live as the user types.",
          hint: "Filter items with item.toLowerCase().includes(query.toLowerCase()).",
          sampleAnswer: `const filtered = items.filter(x => x.toLowerCase().includes(query.toLowerCase()));`,
        },
        quiz: {
          question: "Why shouldn't you mutate a React state array directly using `arr.push()`?",
          options: [
            "push() is deprecated in JS",
            "React compares references; mutating in place won't trigger a re-render",
            "Arrays cannot hold objects in React",
            "push() deletes existing elements",
          ],
          correctIndex: 1,
          explanation: "Always pass a new array reference like `setArr([...arr, newItem])` so React detects the change.",
        },
        miniProject: "Build an Interactive Pomodoro Study Timer using useState and useEffect.",
      },
      {
        id: "s3-routing-api",
        title: "Navigation & API Integration",
        estimatedMinutes: 30,
        explanation:
          "Real apps connect views cleanly and communicate with backend REST endpoints via GET and POST requests.",
        concepts: [
          "View routing & preserving selected tab/URL state",
          "Handling Loading, Empty, and Error UI states gracefully",
          "Sending JSON payloads with Content-Type: application/json",
        ],
        exampleLanguage: "tsx",
        exampleCode: `await fetch("/api/learning/complete", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ topicId: "s3-routing-api" }),
});`,
        resources: [{ title: "REST Client Patterns in React", kind: "Guide", note: "Optimistic updates vs server truth" }],
        exercise: {
          prompt: "Disable a Submit button while an API request is in flight and re-enable it in a finally block.",
          hint: "Track `const [saving, setSaving] = useState(false)`.",
          sampleAnswer: `setSaving(true); try { await save(); } finally { setSaving(false); }`,
        },
        quiz: {
          question: "Where should you reset a `loading` spinner flag so it ALWAYS runs even if the fetch fails?",
          options: ["Only inside `try`", "Inside `finally`", "Before `fetch`", "Inside `setTimeout`"],
          correctIndex: 1,
          explanation: "A `finally` block guarantees cleanup runs on both success and failure.",
        },
        miniProject: "Connect a frontend form to a live Express `/api` endpoint with toast/alert feedback.",
      },
    ],
  },
  {
    id: "stage-4",
    stageNumber: 4,
    title: "Backend Development",
    subtitle: "Design secure servers, API routes, validation, and user authentication.",
    topics: [
      {
        id: "s4-node-express",
        title: "Node.js & Express.js Servers",
        estimatedMinutes: 30,
        explanation:
          "Node.js lets you run JavaScript on the server. Express is a clean framework for listening on a port, parsing JSON, and routing HTTP requests.",
        concepts: [
          "Request (req) and Response (res) lifecycle",
          "Middleware functions (express.json(), auth checks, logging)",
          "HTTP status codes: 200 OK, 201 Created, 400 Bad Request, 404, 500",
        ],
        exampleLanguage: "typescript",
        exampleCode: `app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: Date.now() });
});`,
        resources: [{ title: "Express Routing Guide", kind: "Docs", note: "Middleware & JSON responses" }],
        exercise: {
          prompt: "Write an Express POST route `/api/greet` that returns 400 if `name` is missing, or 200 with a greeting.",
          hint: "Check `if (!req.body?.name) return res.status(400).json({ error: ... })`.",
          sampleAnswer: `app.post("/api/greet", (req, res) => { if (!req.body?.name) return res.status(400).json({ error: "Name required" }); res.json({ message: "Hi " + req.body.name }); });`,
        },
        quiz: {
          question: "Which HTTP status code properly indicates invalid input sent by the client?",
          options: ["200", "301", "400", "500"],
          correctIndex: 2,
          explanation: "400 Bad Request tells the client to fix missing or malformed input.",
        },
        miniProject: "Create a 3-route Express Notes API supporting list, create, and delete in memory.",
      },
      {
        id: "s4-rest-auth",
        title: "REST APIs & Authentication",
        estimatedMinutes: 35,
        explanation:
          "REST organizes backend endpoints around resources (/api/projects, /api/tasks). Authentication verifies identity and protects secrets on the server.",
        concepts: [
          "REST verbs: GET (read), POST (create), PATCH/PUT (update), DELETE",
          "Password hashing (bcrypt/scrypt) — never store plain-text passwords",
          "Keeping API keys & tokens strictly in server environment variables",
        ],
        exampleLanguage: "typescript",
        exampleCode: `// Server-side API proxy keeps secrets off the browser
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) return res.status(400).json({ error: "Missing key" });`,
        resources: [{ title: "OWASP API Security Basics", kind: "Guide", note: "Auth, validation, and secret isolation" }],
        exercise: {
          prompt: "Design 4 REST endpoints for a student Project Tracker resource.",
          hint: "Map GET /api/projects, POST /api/projects, PATCH /api/projects/:id, DELETE /api/projects/:id.",
          sampleAnswer: "GET /api/projects | POST /api/projects | PATCH /api/projects/:id | DELETE /api/projects/:id",
        },
        quiz: {
          question: "Why should third-party AI API keys stay in server routes rather than React components?",
          options: [
            "Browsers cannot send JSON",
            "Browser code is publicly visible to anyone inspecting DevTools",
            "Server routes run slower",
            "React blocks HTTPS",
          ],
          correctIndex: 1,
          explanation: "Anything bundled into client JS can be inspected by users; secrets belong strictly server-side.",
        },
        miniProject: "Design input validation & structured error responses for a student registration endpoint.",
      },
    ],
  },
  {
    id: "stage-5",
    stageNumber: 5,
    title: "Database Management",
    subtitle: "Model structured data cleanly with SQL, PostgreSQL/MySQL, and NoSQL.",
    topics: [
      {
        id: "s5-sql",
        title: "SQL, PostgreSQL & CRUD Operations",
        estimatedMinutes: 35,
        explanation:
          "Relational databases organize data into tables with strict columns and foreign keys so records never drift out of sync.",
        concepts: [
          "Primary keys (id) & Foreign keys (student_id)",
          "SELECT, INSERT, UPDATE, DELETE (CRUD)",
          "WHERE filtering, ORDER BY sorting, JOINing tables, GROUP BY aggregation",
        ],
        exampleLanguage: "sql",
        exampleCode: `SELECT name, track, score
FROM assessments
WHERE score >= 80
ORDER BY score DESC;`,
        resources: [{ title: "PostgreSQL Interactive SQL Tutorial", kind: "Practice", note: "Joins, aggregations, and indexes" }],
        exercise: {
          prompt: "Write a SQL query selecting all students in 'CSE' ordered by CGPA highest first.",
          hint: "Use WHERE branch = 'CSE' ORDER BY cgpa DESC.",
          sampleAnswer: `SELECT * FROM students WHERE branch = 'CSE' ORDER BY cgpa DESC;`,
        },
        quiz: {
          question: "Which SQL clause filters rows BEFORE grouping/aggregating?",
          options: ["ORDER BY", "WHERE", "LIMIT", "JOIN"],
          correctIndex: 1,
          explanation: "WHERE filters individual rows first; HAVING filters groups after GROUP BY.",
        },
        miniProject: "Schema design for a Campus Internship Board (Students, Companies, Applications).",
      },
      {
        id: "s5-nosql-design",
        title: "MongoDB & Database Design",
        estimatedMinutes: 30,
        explanation:
          "NoSQL document stores like MongoDB save flexible JSON-like documents, making them great when schemas evolve quickly.",
        concepts: [
          "Collections & JSON Documents vs SQL Tables & Rows",
          "Choosing SQL (structured relations) vs MongoDB (nested/flexible docs)",
          "Indexing frequently queried fields for fast lookups",
        ],
        exampleLanguage: "javascript",
        exampleCode: `// Sample MongoDB-style document
{
  studentId: "stu_101",
  name: "Akshara",
  skills: ["TypeScript", "React", "SQL"],
  projectsCount: 3
}`,
        resources: [{ title: "SQL vs NoSQL Architecture Decision Guide", kind: "Article", note: "Real tradeoffs for student apps" }],
        exercise: {
          prompt: "Model a Blog Post with embedded comments as a JSON document.",
          hint: "Store comments as an array inside the post object.",
          sampleAnswer: `{ title: "My First API", author: "Akshara", comments: [{ user: "Riya", text: "Helpful!" }] }`,
        },
        quiz: {
          question: "Why do engineers add database indexes on columns like `email` or `user_id`?",
          options: [
            "To encrypt passwords",
            "To speed up lookups without scanning every row",
            "To shrink column names",
            "To disable backups",
          ],
          correctIndex: 1,
          explanation: "Indexes act like a book's index, jumping directly to matching records.",
        },
        miniProject: "Compare SQL vs Document schema for a Student Task Manager.",
      },
    ],
  },
  {
    id: "stage-6",
    stageNumber: 6,
    title: "Development Tools",
    subtitle: "Master the daily toolkit used by professional software engineers.",
    topics: [
      {
        id: "s6-git-cli",
        title: "Git, GitHub & Command Line",
        estimatedMinutes: 30,
        explanation:
          "Git tracks every change to your code so you can experiment freely, collaborate in teams, and never lose working versions.",
        concepts: [
          "git init, status, add, commit -m, push, pull",
          "Branching & Pull Requests (git checkout -b feature/login)",
          "CLI essentials: ls, cd, mkdir, grep, npm run dev",
        ],
        exampleLanguage: "bash",
        exampleCode: `git checkout -b feat/coding-arena
git add src/components/ModuleCodingArena.tsx
git commit -m "Add interactive JS test runner"
git push -u origin feat/coding-arena`,
        resources: [{ title: "Learn Git Branching Visual Sandbox", kind: "Interactive", note: "Master branches and merges visually" }],
        exercise: {
          prompt: "Write the 3 Git commands to stage all modified files, commit with a clear message, and push to main.",
          hint: "git add . -> git commit -m '...' -> git push origin main",
          sampleAnswer: `git add .\ngit commit -m "Implement dashboard progress overview"\ngit push origin main`,
        },
        quiz: {
          question: "Why do teams create feature branches instead of committing unfinished code straight to `main`?",
          options: [
            "Git requires at least 5 branches",
            "It keeps `main` working and lets teammates review changes via Pull Requests",
            "Branches run JavaScript faster",
            "It deletes old commits",
          ],
          correctIndex: 1,
          explanation: "Feature branches isolate work in progress so production/main remains clean and deployable.",
        },
        miniProject: "Push a clean repository with a structured README.md and screenshots to GitHub.",
      },
      {
        id: "s6-debug-deploy",
        title: "VS Code, Debugging & Deployment",
        estimatedMinutes: 25,
        explanation:
          "Great engineers diagnose bugs systematically using browser DevTools, TypeScript type checks, and production build checks before deploying.",
        concepts: [
          "Browser Network & Console tabs for API debugging",
          "TypeScript (`tsc --noEmit`) catching typos before runtime",
          "Environment variables & production build (`npm run build`)",
        ],
        exampleLanguage: "bash",
        exampleCode: `npm run lint      # Verify TypeScript types
npm run build     # Bundle optimized production assets`,
        resources: [{ title: "Chrome DevTools Debugging Basics", kind: "Guide", note: "Inspecting network requests and breakpoints" }],
        exercise: {
          prompt: "List 3 checks to perform when an API call from React shows a 500 error in DevTools.",
          hint: "Check Request Payload, Server Console logs, and missing env variables.",
          sampleAnswer: "1. Inspect Network payload & URL\n2. Read server terminal stack trace\n3. Verify required fields & env vars",
        },
        quiz: {
          question: "Which DevTools tab shows HTTP status codes and JSON payloads sent to `/api/*`?",
          options: ["Elements", "Network", "Performance", "Memory"],
          correctIndex: 1,
          explanation: "The Network panel logs every HTTP request, headers, status code, and JSON response.",
        },
        miniProject: "Run `tsc --noEmit` and deploy a static or full-stack project with live URL.",
      },
    ],
  },
  {
    id: "stage-7",
    stageNumber: 7,
    title: "Full-Stack Integration",
    subtitle: "Connect frontend, backend, database, security, and cloud hosting end to end.",
    topics: [
      {
        id: "s7-integration",
        title: "End-to-End Integration & Security",
        estimatedMinutes: 35,
        explanation:
          "Full-stack integration ensures data flows reliably from React forms -> Express validation -> Database persistence -> React state refresh, protected against common attacks.",
        concepts: [
          "Shared TypeScript interfaces between client and server",
          "Parameterizing SQL queries & escaping untrusted inputs",
          "CORS, HTTPS, rate limiting, and graceful error recovery",
        ],
        exampleLanguage: "typescript",
        exampleCode: `// Shared contract prevents client/server field mismatch
export interface DailyTask {
  id: string;
  title: string;
  completed: boolean;
}`,
        resources: [{ title: "Full-Stack Security Checklist", kind: "Checklist", note: "Validation, auth checks, and env safety" }],
        exercise: {
          prompt: "Trace how clicking 'Complete Lesson' updates both browser UI and server persistence.",
          hint: "Button click -> POST /api/learning/toggle -> server updates store -> returns fresh state -> React setState.",
          sampleAnswer: "Click -> fetch POST -> server validates & saves JSON/DB -> returns updated state -> React re-renders progress bar.",
        },
        quiz: {
          question: "What is the purpose of parameterized SQL queries instead of string concatenation?",
          options: [
            "They make queries uppercase",
            "They prevent SQL injection attacks",
            "They remove database tables",
            "They bypass indexes",
          ],
          correctIndex: 1,
          explanation: "Parameterized queries separate code from user data so injected SQL cannot execute.",
        },
        miniProject: "Audit an API route for missing field validation and add shared TypeScript types.",
      },
    ],
  },
  {
    id: "stage-8",
    stageNumber: 8,
    title: "Real-World Projects",
    subtitle: "Ship portfolio-grade full-stack applications that prove readiness to recruiters.",
    topics: [
      {
        id: "s8-capstone",
        title: "Portfolio Capstone Blueprints",
        estimatedMinutes: 45,
        explanation:
          "Recruiters look for deployed, well-documented real-world apps: a Personal Portfolio, Task Manager, Student Management System, E-Commerce store, or Full-Stack AI Capstone.",
        concepts: [
          "Writing a crisp README with problem, architecture, and live link",
          "Turning shipped engineering features into measurable STAR resume bullets",
          "Preparing a 2-minute architecture walkthrough for interviews",
        ],
        exampleLanguage: "markdown",
        exampleCode: `## Project Checklist
- [x] Responsive UI with Loading & Error states
- [x] REST API + Persistent Storage
- [x] Clean README + Architecture Diagram
- [x] Deployed Live Demo URL`,
        resources: [{ title: "Open Project Lab Templates", kind: "Workspace", note: "Launch any of the 5 Stage-8 apps inside CareerOS Project Lab" }],
        exercise: {
          prompt: "Pick one Stage 8 capstone project in Project Lab and complete its first 3 checklist steps.",
          hint: "Head to Module 04 (Project Lab) and initialize Personal Portfolio, Task Manager, or Student Management System.",
          sampleAnswer: "Opened Project Lab -> selected Student Management System -> completed schema, API routes, and dashboard table.",
        },
        quiz: {
          question: "What makes a student GitHub project stand out most to internship reviewers?",
          options: [
            "1,000 lines of commented-out code",
            "A clear problem statement, clean README, working live demo, and verified test/architecture notes",
            "No README file",
            "Copying a tutorial without customization",
          ],
          correctIndex: 1,
          explanation: "Working demos paired with clear architecture notes demonstrate real ownership.",
        },
        miniProject: "Publish your Capstone project to My Portfolio and generate a STAR highlight for Resume Studio.",
      },
    ],
  },
];

export const ALL_LEARNING_TOPICS = FULL_STACK_STAGES.flatMap((stage) =>
  stage.topics.map((topic) => ({ ...topic, stageNumber: stage.stageNumber, stageTitle: stage.title }))
);
