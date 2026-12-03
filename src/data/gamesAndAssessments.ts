export interface GameChallenge {
  id: string;
  type: "Debugging" | "Output Puzzle" | "SQL Challenge" | "Algorithm Match" | "Timed Quiz";
  title: string;
  points: number;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  badgeReward?: string;
}

export const TECH_GAME_CHALLENGES: GameChallenge[] = [
  {
    id: "game-debug-loop",
    type: "Debugging",
    title: "Spot the Off-By-One Bug",
    points: 40,
    badgeReward: "First Bug Squashed",
    prompt: "This function intends to sum every element in `arr`, but returns `NaN`. Why?",
    codeSnippet: `function sumArray(arr) {\n  let total = 0;\n  for (let i = 0; i <= arr.length; i++) {\n    total += arr[i];\n  }\n  return total;\n}`,
    options: [
      "`total` should start at 1",
      "`i <= arr.length` reads one element past the end (`undefined`), making `total + undefined = NaN`",
      "`let i = 0` is invalid syntax",
      "Arrays cannot be summed with `for`",
    ],
    correctIndex: 1,
    explanation: "Valid indices go from 0 to arr.length - 1, so the condition must be `i < arr.length`.",
  },
  {
    id: "game-logic-scope",
    type: "Output Puzzle",
    title: "Predict the Output",
    points: 45,
    prompt: "What does this JavaScript snippet print to the console?",
    codeSnippet: `const nums = [1, 2, 3];\nconst doubled = nums.map(n => n * 2).filter(n => n > 2);\nconsole.log(doubled.length);`,
    options: ["1", "2", "3", "6"],
    correctIndex: 1,
    explanation: "map produces [2, 4, 6]; filter(n > 2) keeps [4, 6], whose length is 2.",
  },
  {
    id: "game-sql-having",
    type: "SQL Challenge",
    title: "Filter Grouped Counts",
    points: 50,
    badgeReward: "SQL Detective",
    prompt: "Which query finds branches that have MORE than 10 students?",
    options: [
      "SELECT branch, COUNT(*) FROM students WHERE COUNT(*) > 10 GROUP BY branch;",
      "SELECT branch, COUNT(*) FROM students GROUP BY branch HAVING COUNT(*) > 10;",
      "SELECT branch FROM students ORDER BY COUNT(*) > 10;",
      "SELECT * FROM students LIMIT 10;",
    ],
    correctIndex: 1,
    explanation: "Aggregate filters on grouped results must use `HAVING`, not `WHERE`.",
  },
  {
    id: "game-algo-bigo",
    type: "Algorithm Match",
    title: "Pick the Optimal Structure",
    points: 50,
    badgeReward: "Algorithm Thinker",
    prompt: "You need FIFO order (first student to join support line gets helped first). Which data structure fits best?",
    options: ["Stack", "Queue", "Binary Search Tree", "Adjacency Matrix"],
    correctIndex: 1,
    explanation: "A Queue guarantees First-In, First-Out (FIFO) ordering with O(1) enqueue/dequeue.",
  },
  {
    id: "game-timed-http",
    type: "Timed Quiz",
    title: "HTTP & React Speed Round",
    points: 60,
    badgeReward: "Speed Solver",
    prompt: "Which HTTP status code means a brand-new resource was successfully created by a POST request?",
    options: ["200 OK", "201 Created", "204 No Content", "401 Unauthorized"],
    correctIndex: 1,
    explanation: "201 Created signals successful creation of a new resource.",
  },
  {
    id: "game-debug-async",
    type: "Debugging",
    title: "Fix the Missing Await",
    points: 55,
    prompt: "Why does `console.log(data)` print `Promise { <pending> }` here?",
    codeSnippet: `async function load() {\n  const res = fetch("/api/state");\n  console.log(res);\n}`,
    options: [
      "fetch() only works with XML",
      "`await` is missing before `fetch('/api/state')`",
      "console.log cannot print objects",
      "async functions cannot call fetch",
    ],
    correctIndex: 1,
    explanation: "fetch() returns a Promise; you must `await fetch(...)` and `await res.json()` inside an async function.",
  },
];

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  conceptTag: string;
}

export interface AssessmentDomain {
  id: string;
  name: string;
  description: string;
  recommendedTopicIds: string[];
  recommendedProblemIds: string[];
  questions: AssessmentQuestion[];
}

export const ASSESSMENT_DOMAINS: AssessmentDomain[] = [
  {
    id: "programming",
    name: "Programming Fundamentals",
    description: "Variables, conditionals, loops, functions, arrays, and basic logic.",
    recommendedTopicIds: ["s1-logic", "s1-loops", "s1-arrays"],
    recommendedProblemIds: ["prob-js-sum-even", "prob-py-freq"],
    questions: [
      {
        id: "pf-1",
        question: "Which loop is ideal when you want to iterate exactly 10 times?",
        options: ["for loop", "switch statement", "if-else", "try-catch"],
        correctIndex: 0,
        conceptTag: "Loops",
      },
      {
        id: "pf-2",
        question: "What is `arr[0]` in `[15, 30, 45]`?",
        options: ["30", "15", "45", "undefined"],
        correctIndex: 1,
        conceptTag: "Arrays",
      },
      {
        id: "pf-3",
        question: "What does `17 % 5` evaluate to?",
        options: ["3", "2", "5", "12"],
        correctIndex: 1,
        conceptTag: "Operators",
      },
      {
        id: "pf-4",
        question: "Why do we split code into small functions?",
        options: [
          "To slow down execution",
          "For reusability, readability, and easier testing",
          "To avoid using variables",
          "Only required in C++",
        ],
        correctIndex: 1,
        conceptTag: "Functions",
      },
    ],
  },
  {
    id: "web",
    name: "Web Development",
    description: "HTML semantics, CSS layouts, DOM events, React components, and REST APIs.",
    recommendedTopicIds: ["s2-html", "s2-css", "s3-react-comp", "s3-state"],
    recommendedProblemIds: ["prob-js-sum-even"],
    questions: [
      {
        id: "wd-1",
        question: "Which CSS layout model excels at 2-dimensional rows and columns simultaneously?",
        options: ["float", "CSS Grid", "inline-block", "z-index"],
        correctIndex: 1,
        conceptTag: "CSS Grid",
      },
      {
        id: "wd-2",
        question: "In React, how does a parent component pass read-only data to a child?",
        options: ["Cookies", "Props", "localStorage", "CSS classes"],
        correctIndex: 1,
        conceptTag: "React Props",
      },
      {
        id: "wd-3",
        question: "Which HTTP verb is standard for fetching existing data without modifying server state?",
        options: ["GET", "POST", "DELETE", "PATCH"],
        correctIndex: 0,
        conceptTag: "REST APIs",
      },
    ],
  },
  {
    id: "dsa",
    name: "Data Structures",
    description: "Arrays, stacks, queues, hash maps, trees, and complexity tradeoffs.",
    recommendedTopicIds: ["s1-arrays", "s1-problemsolving"],
    recommendedProblemIds: ["prob-ds-valid-parens", "prob-algo-two-sum"],
    questions: [
      {
        id: "ds-1",
        question: "What is the average time complexity for looking up a key in a Hash Map?",
        options: ["O(1)", "O(n)", "O(n log n)", "O(n^2)"],
        correctIndex: 0,
        conceptTag: "Hash Maps",
      },
      {
        id: "ds-2",
        question: "Which traversal order uses a Stack (or call stack) to go deep before backtracking?",
        options: ["Breadth-First Search (BFS)", "Depth-First Search (DFS)", "Binary Search", "Counting Sort"],
        correctIndex: 1,
        conceptTag: "Stacks & DFS",
      },
      {
        id: "ds-3",
        question: "Binary Search requires the input array to be:",
        options: ["Even length", "Sorted", "All positive", "Stored in a Queue"],
        correctIndex: 1,
        conceptTag: "Binary Search",
      },
    ],
  },
  {
    id: "database",
    name: "Database Management",
    description: "Relational schemas, SQL CRUD, joins, indexes, and NoSQL choices.",
    recommendedTopicIds: ["s5-sql", "s5-nosql-design"],
    recommendedProblemIds: ["prob-sql-top-students"],
    questions: [
      {
        id: "db-1",
        question: "Which key uniquely identifies every row in a SQL table?",
        options: ["Foreign Key", "Primary Key", "Composite Index", "Check Constraint"],
        correctIndex: 1,
        conceptTag: "Primary Keys",
      },
      {
        id: "db-2",
        question: "Which SQL keyword combines rows from two tables based on a related column?",
        options: ["MERGE", "JOIN", "GROUP BY", "ALTER"],
        correctIndex: 1,
        conceptTag: "SQL Joins",
      },
      {
        id: "db-3",
        question: "Which command removes specific rows matching a condition without deleting the table?",
        options: ["DROP TABLE", "DELETE FROM ... WHERE", "TRUNCATE", "SELECT"],
        correctIndex: 1,
        conceptTag: "SQL CRUD",
      },
    ],
  },
  {
    id: "problem-solving",
    name: "Problem Solving",
    description: "Pattern recognition, edge-case testing, and optimizing brute-force code.",
    recommendedTopicIds: ["s1-logic", "s1-problemsolving"],
    recommendedProblemIds: ["prob-algo-two-sum", "prob-ps-max-subarray"],
    questions: [
      {
        id: "ps-1",
        question: "Which approach improves nested O(n^2) pair search in Two Sum to O(n)?",
        options: ["Bubble sort first", "Store seen complements in a Hash Map", "Use three loops", "Convert ints to strings"],
        correctIndex: 1,
        conceptTag: "Hash Complement Pattern",
      },
      {
        id: "ps-2",
        question: "Which edge case should you ALWAYS test for array functions?",
        options: ["Empty array [] or single element", "Only 10-element arrays", "Arrays in uppercase", "Comments"],
        correctIndex: 0,
        conceptTag: "Edge Cases",
      },
    ],
  },
  {
    id: "technical",
    name: "Technical Knowledge",
    description: "Git workflows, OS/networking basics, security, and deployment.",
    recommendedTopicIds: ["s6-git-cli", "s6-debug-deploy", "s7-integration"],
    recommendedProblemIds: ["prob-java-binary-search"],
    questions: [
      {
        id: "tk-1",
        question: "Which Git command creates AND switches to a new branch named `feat-auth`?",
        options: ["git commit feat-auth", "git checkout -b feat-auth", "git push feat-auth", "git log feat-auth"],
        correctIndex: 1,
        conceptTag: "Git Branching",
      },
      {
        id: "tk-2",
        question: "Why should API secrets never live in `VITE_` client environment variables?",
        options: [
          "Vite does not load them",
          "Anything prefixed `VITE_` is embedded into public browser JS",
          "They expire in 1 second",
          "They break CSS",
        ],
        correctIndex: 1,
        conceptTag: "Security & Env Vars",
      },
    ],
  },
];

export interface InterviewQuestionItem {
  id: string;
  category: "Technical" | "HR" | "Programming" | "DSA" | "Full-Stack";
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  question: string;
  modelAnswer: string;
  talkingPoints: string[];
}

export const INTERVIEW_QUESTION_BANK: InterviewQuestionItem[] = [
  {
    id: "iq-1",
    category: "HR",
    difficulty: "Beginner",
    question: "Tell me about yourself as a B.Tech CSE student and what you enjoy building.",
    modelAnswer:
      "Lead with your current degree and focus area, highlight 1–2 concrete projects you built (such as CareerOS or a campus portal), state the measurable result, and connect directly to why this team's engineering work excites you.",
    talkingPoints: ["Present focus & stack", "One shipped project + impact", "Why this role"],
  },
  {
    id: "iq-2",
    category: "Full-Stack",
    difficulty: "Intermediate",
    question: "What happens step-by-step when a user submits a form in React to an Express + SQL backend?",
    modelAnswer:
      "React captures `onSubmit` with `e.preventDefault()`, validates fields and disables the button, calls `fetch` with JSON over HTTPS, Express parses the body, validates inputs, runs a parameterized SQL write, returns HTTP 201 + JSON, and React updates state.",
    talkingPoints: ["Form preventDefault & loading UI", "Server validation", "Parameterized DB write & HTTP status"],
  },
  {
    id: "iq-3",
    category: "DSA",
    difficulty: "Intermediate",
    question: "When would you choose a Hash Map over a Binary Search Tree or Sorted Array?",
    modelAnswer:
      "Choose a Hash Map when you need O(1) average key lookups, frequency counting, or Two-Sum complement checks without ordering. Choose a BST or sorted array when you need range queries, sorted iteration, or binary search.",
    talkingPoints: ["O(1) lookup vs O(log n) ordered search", "Memory overhead tradeoff"],
  },
  {
    id: "iq-4",
    category: "Technical",
    difficulty: "Beginner",
    question: "Explain the difference between Authentication and Authorization.",
    modelAnswer:
      "Authentication verifies WHO the user is (login credentials, session/JWT). Authorization checks WHAT that verified user is permitted to access or modify (e.g., only editing their own profile or admin permissions).",
    talkingPoints: ["Identity verification (AuthN)", "Permission enforcement (AuthZ)"],
  },
  {
    id: "iq-5",
    category: "Programming",
    difficulty: "Beginner",
    question: "What is the difference between `let`, `const`, and `var` in JavaScript?",
    modelAnswer:
      "`const` and `let` are block-scoped; `const` prevents reassigning the binding while `let` allows reassignment. Legacy `var` is function-scoped and hoisted with `undefined`, which often causes subtle loop bugs.",
    talkingPoints: ["Block vs function scoping", "Reassignment safety with const"],
  },
  {
    id: "iq-6",
    category: "Full-Stack",
    difficulty: "Advanced",
    question: "How do you prevent an AI-powered student app from hallucinating or exposing API keys?",
    modelAnswer:
      "Route all `@google/genai` SDK calls strictly through server-side Express routes using `process.env`, enforce structured JSON `responseSchema`, ground prompts against persisted user records, and surface honest errors rather than fake outputs.",
    talkingPoints: ["Server-side SDK isolation", "Structured JSON schemas", "Grounding against verified records"],
  },
];

export interface ProjectTemplate {
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  track: "Frontend" | "Backend" | "Full-Stack";
  targetSkill: string;
  technologies: string[];
  scopeSummary: string;
  architectureNotes: string;
  features: string[];
  learningObjectives: string[];
  checklistSteps: string[];
}

export const PROJECT_STARTER_TEMPLATES: ProjectTemplate[] = [
  {
    title: "Personal Developer Portfolio",
    level: "Beginner",
    track: "Frontend",
    targetSkill: "HTML, CSS & Responsive React UI",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    scopeSummary: "Responsive portfolio presenting your bio, skills, GitHub links, and project case studies.",
    architectureNotes: "Componentized layout with semantic landmarks, mobile drawer, and clean typography.",
    features: ["Hero introduction", "Filterable project grid", "Downloadable resume link", "Light/Dark theme"],
    learningObjectives: ["Master responsive Flexbox/Grid", "Write accessible semantic HTML"],
    checklistSteps: [
      "Create responsive navbar and hero bio",
      "Add 3 project cards with GitHub & demo links",
      "Test mobile layout at 375px width",
      "Deploy live and link in Resume Studio",
    ],
  },
  {
    title: "Task Management REST API & Board",
    level: "Intermediate",
    track: "Backend",
    targetSkill: "Node.js, Express & REST CRUD",
    technologies: ["Node.js", "Express", "PostgreSQL", "TypeScript"],
    scopeSummary: "Full CRUD task planner with priority filters, due dates, and persistent server storage.",
    architectureNotes: "Layered Express routes with input validation, HTTP status codes, and relational storage.",
    features: ["Create/edit/delete tasks", "Status filter tabs", "Input validation & 400 error handling"],
    learningObjectives: ["Design REST endpoints cleanly", "Persist and validate JSON payloads"],
    checklistSteps: [
      "Define Task TypeScript interface & schema",
      "Implement GET, POST, PATCH, DELETE routes",
      "Connect React board UI to live API",
      "Write clear README with curl examples",
    ],
  },
  {
    title: "Student Management System",
    level: "Intermediate",
    track: "Full-Stack",
    targetSkill: "SQL Schema Design & Full-Stack CRUD",
    technologies: ["React", "TypeScript", "Express", "SQL"],
    scopeSummary: "Manage student enrollments, attendance, course grades, and branch analytics from one portal.",
    architectureNotes: "Relational schema linking Students, Courses, and Enrollments with server-side search.",
    features: ["Student directory search", "Attendance & grade entry", "Branch-wise summary stats"],
    learningObjectives: ["Model 1-to-many SQL tables", "Synchronize table edits with charts"],
    checklistSteps: [
      "Design Students & Courses schema",
      "Build search & filter directory UI",
      "Add grade calculation & CSV export",
      "Review STAR resume bullet in Project Lab",
    ],
  },
  {
    title: "Campus E-Commerce Storefront",
    level: "Advanced",
    track: "Full-Stack",
    targetSkill: "Full-Stack State, Cart & Order Integrity",
    technologies: ["React", "Node.js", "Express", "PostgreSQL"],
    scopeSummary: "Marketplace for student textbooks and lab kits with cart persistence, stock checks, and order history.",
    architectureNotes: "Atomic checkout endpoint verifying inventory server-side before confirming orders.",
    features: ["Product catalog + category search", "Persistent cart drawer", "Order confirmation history"],
    learningObjectives: ["Prevent race conditions on checkout", "Manage complex client-server state"],
    checklistSteps: [
      "Build product catalog & category filters",
      "Implement persistent cart & quantity controls",
      "Create server-validated checkout endpoint",
      "Document architecture & performance tradeoffs",
    ],
  },
];
