import fs from "fs";
import path from "path";
import type { CareerGraphState, ContextEvent, ModuleId } from "../src/types/career.ts";

const DATA_FILE = path.resolve(process.cwd(), ".careeros-state.json");

export function createInitialCareerState(): CareerGraphState {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  return {
    profile: {
      name: "Akshara",
      email: "akshara.cse@campus.edu",
      phone: "+91 98765 43210",
      location: "Bengaluru, India",
      university: "B.Tech Computer Science & Engineering",
      major: "B.Tech CSE — AI & Full-Stack Engineering",
      graduationYear: "2027",
      learningLevel: "Intermediate",
      targetRole: "Full-Stack Development",
      careerGoalId: "fullstack",
      dailyGoalMinutes: 45,
      progressiveUnlock: true,
      theme: "light",
      githubUrl: "https://github.com/akshara-cse",
      linkedinUrl: "https://linkedin.com/in/akshara-cse",
      portfolioHeadline:
        "B.Tech CSE builder crafting reliable full-stack web apps, REST APIs, and applied AI tools.",
      interests:
        "Full-stack React & TypeScript architecture, Node.js REST APIs, SQL databases, and applied Gemini AI workflows.",
      constraints:
        "Pre-final year B.Tech CSE student · Building internship-ready projects & DSA fluency for Summer 2027 placements.",
      courseworkAndExperience:
        "Completed Data Structures & Algorithms, DBMS, Operating Systems, and Web Technologies. Built CareerOS (an AI career ecosystem with live Gemini orchestration), a 320-user Campus Hackathon Registration Portal, and a Task Management REST API.",
    },
    dailyTasks: [
      {
        id: "task-1",
        title: "Complete React & Reusable Components lesson + quiz",
        category: "Learning",
        estimatedMinutes: 25,
        targetModule: "learning",
        completed: false,
      },
      {
        id: "task-2",
        title: "Solve 'Valid Brackets Stack Check' in Coding Arena",
        category: "Coding",
        estimatedMinutes: 20,
        targetModule: "arena",
        completed: false,
      },
      {
        id: "task-3",
        title: "Check off REST API routes in Student Management System",
        category: "Project",
        estimatedMinutes: 30,
        targetModule: "projects",
        completed: false,
      },
      {
        id: "task-4",
        title: "Take the Data Structures skill assessment",
        category: "Placement",
        estimatedMinutes: 10,
        targetModule: "assessment",
        completed: false,
      },
    ],
    learningProgress: {
      completedTopicIds: [
        "s1-logic",
        "s1-variables",
        "s1-conditionals",
        "s1-loops",
        "s1-functions",
        "s1-arrays",
        "s1-strings",
        "s1-problemsolving",
        "s2-html",
        "s2-css",
        "s2-responsive",
        "s2-js",
        "s2-dom",
        "s3-advjs",
      ],
      currentTopicId: "s3-react-comp",
      lastCompletedTopicId: "s3-advjs",
      quizScores: {
        "s1-logic": 100,
        "s2-js": 100,
        "s3-advjs": 100,
      },
      streakDays: 5,
      lastActiveDate: today,
      weeklyActivityHours: [
        { day: "Mon", minutes: 45 },
        { day: "Tue", minutes: 60 },
        { day: "Wed", minutes: 35 },
        { day: "Thu", minutes: 55 },
        { day: "Fri", minutes: 50 },
        { day: "Sat", minutes: 40 },
        { day: "Sun", minutes: 30 },
      ],
    },
    arenaProgress: {
      solvedProblemIds: ["prob-js-sum-even", "prob-sql-top-students"],
      attemptedProblemIds: ["prob-js-sum-even", "prob-sql-top-students"],
      submissions: [
        {
          id: "sub-init-1",
          problemId: "prob-js-sum-even",
          problemTitle: "Sum of Even Numbers",
          language: "javascript",
          passed: true,
          passedCount: 3,
          totalCount: 3,
          executionMode: "live-js",
          timestamp: now,
        },
      ],
      codingStreak: 3,
    },
    assessmentResults: [
      {
        id: "assess-init-1",
        domainId: "programming",
        domainName: "Programming Fundamentals",
        scorePct: 100,
        correctCount: 4,
        totalQuestions: 4,
        strengths: ["Loops", "Arrays", "Operators", "Functions"],
        improvements: [],
        recommendedTopicIds: ["s3-react-comp"],
        recommendedProblemIds: ["prob-ds-valid-parens"],
        takenAt: now,
      },
    ],
    gameProgress: {
      points: 90,
      level: 2,
      completedChallengeIds: ["game-debug-loop", "game-sql-having"],
      earnedBadges: ["First Bug Squashed", "SQL Detective"],
    },
    discoveryTracks: [
      {
        id: "track-fullstack",
        roleTitle: "Full-Stack Development",
        fitScore: 95,
        summary:
          "Designs responsive React/TypeScript products wired to Express REST APIs, relational SQL schemas, and cloud deployments.",
        whyItFits:
          "Aligns with your completed Web Fundamentals, React prototype builds, and B.Tech DBMS coursework.",
        dayInTheLife:
          "Building React components, writing validated REST endpoints, optimizing SQL queries, and reviewing PRs.",
        coreSkills: ["TypeScript", "React", "Node.js & Express", "PostgreSQL", "Git"],
        entryRoles: ["Full-Stack SWE Intern", "Junior Web Developer", "Product Engineer Intern"],
      },
      {
        id: "track-ai",
        roleTitle: "Artificial Intelligence",
        fitScore: 91,
        summary:
          "Architects server-side LLM orchestration, semantic embeddings, and structured evaluation pipelines.",
        whyItFits:
          "Backed by your CareerOS Gemini API architecture and semantic matching work.",
        dayInTheLife:
          "Tuning JSON response schemas, measuring embedding recall, and improving latency & safety.",
        coreSkills: ["Gemini API", "Structured JSON", "Embeddings & RAG", "TypeScript & Python"],
        entryRoles: ["AI Product Engineer Intern", "Applied AI Intern", "LLM Developer"],
      },
      {
        id: "track-backend",
        roleTitle: "Backend Development",
        fitScore: 87,
        summary:
          "Builds scalable APIs, relational data models, caching layers, and observable server systems.",
        whyItFits:
          "Supported by your DBMS/OS fundamentals and multi-user hackathon registration API.",
        dayInTheLife:
          "Designing REST contracts, indexing PostgreSQL tables, writing automated endpoint tests.",
        coreSkills: ["Node.js / Python", "PostgreSQL", "REST APIs", "Auth & Security"],
        entryRoles: ["Backend SWE Intern", "API Engineer", "Platform SWE Intern"],
      },
    ],
    skills: [
      {
        id: "sk-1",
        name: "Programming Fundamentals & Logic",
        category: "Core CS",
        status: "verified",
        evidence: "Completed all 8 Stage 1 topics and scored 100% on Programming Assessment",
        targetImportance: "critical",
      },
      {
        id: "sk-2",
        name: "HTML, CSS & Responsive Web Design",
        category: "Frontend",
        status: "verified",
        evidence: "Completed Stage 2 Web Fundamentals & Portfolio layout",
        targetImportance: "critical",
      },
      {
        id: "sk-3",
        name: "React 19, TypeScript & State",
        category: "Frontend",
        status: "developing",
        evidence: "Building CareerOS modules; completing Stage 3 React State & Routing",
        targetImportance: "critical",
      },
      {
        id: "sk-4",
        name: "Node.js, Express & REST APIs",
        category: "Backend",
        status: "verified",
        evidence: "Built Express REST APIs for CareerOS and 320-user hackathon portal",
        targetImportance: "critical",
      },
      {
        id: "sk-5",
        name: "SQL & Relational Database Design",
        category: "Databases",
        status: "developing",
        evidence: "Passed SQL Arena challenge; building Student Management System joins",
        targetImportance: "recommended",
      },
      {
        id: "sk-6",
        name: "Data Structures & Algorithms",
        category: "Problem Solving",
        status: "missing",
        evidence: "Needs consistent Coding Arena practice on Stacks, Two-Pointers & Trees",
        targetImportance: "critical",
      },
    ],
    roadmap: [
      {
        id: "rm-1",
        week: 1,
        title: "Master React Components, State & API Integration",
        description:
          "Finish Stage 3 topics in My Learning Path and wire a loading + error-safe fetch flow.",
        linkedSkill: "React 19, TypeScript & State",
        estimatedHours: 5,
        deliverable: "All Stage 3 quizzes passed + working stateful component",
        completed: false,
      },
      {
        id: "rm-2",
        week: 2,
        title: "Solve 6 Data Structures & Algorithm Drills",
        description:
          "Practice Stacks, Hash Maps, Two Sum, and Binary Search inside Coding Arena.",
        linkedSkill: "Data Structures & Algorithms",
        estimatedHours: 6,
        deliverable: "6 Coding Arena submissions marked solved",
        completed: false,
      },
      {
        id: "rm-3",
        week: 3,
        title: "Ship Student Management System Full-Stack CRUD",
        description:
          "Build relational SQL queries, search filters, and documented REST routes in Project Lab.",
        linkedSkill: "SQL & Relational Database Design",
        estimatedHours: 7,
        deliverable: "GitHub repository + extracted STAR bullet in Resume Studio",
        completed: false,
      },
      {
        id: "rm-4",
        week: 4,
        title: "Run 2 Technical & HR Mock Interviews",
        description:
          "Practice explaining REST architecture, SQL indexing, and project tradeoffs aloud.",
        linkedSkill: "Node.js, Express & REST APIs",
        estimatedHours: 3,
        deliverable: "Interview Prep rubric average >= 4.2/5",
        completed: false,
      },
    ],
    projects: [
      {
        id: "proj-careeros",
        title: "CareerOS — Student Career & Learning Ecosystem",
        level: "Advanced",
        track: "Full-Stack",
        targetSkill: "React, TypeScript, Express & Gemini AI",
        technologies: ["React 19", "TypeScript", "Node.js", "Express", "Tailwind CSS", "Gemini API"],
        scopeSummary:
          "Full-stack student platform combining 8-stage full-stack learning, live JS/SQL coding arena, project workspace, skill assessments, resume studio, and AI Career Coach.",
        architectureNotes:
          "Unified Career Graph persisted on Express server; all Gemini SDK calls isolated server-side with structured JSON response schemas.",
        features: [
          "Interactive 8-stage CSE learning path with quizzes",
          "Sandboxed JS & SQL code runner",
          "AI Career Coach & ATS Resume Studio",
        ],
        learningObjectives: [
          "Structure multi-module React + Express full-stack apps",
          "Build safe server-side AI orchestration",
        ],
        checklist: [
          { id: "c1", label: "Implement persistent Express Career Graph API", done: true },
          { id: "c2", label: "Build interactive JS & SQL Coding Arena", done: true },
          { id: "c3", label: "Add printable ATS Resume Studio with Gemini audit", done: true },
          { id: "c4", label: "Publish live demo link & walkthrough notes", done: false },
        ],
        githubUrl: "https://github.com/akshara-cse/careeros",
        liveDemoUrl: "https://careeros-demo.example.com",
        status: "reviewed",
        aiFeedback: `### Project Review
- **Strength**: Full-stack React + Express ownership with server-isolated Gemini JSON schemas.
- **Next Fix**: Publish live demo walkthrough and automated API endpoint tests.

| Area | Status | Action |
| --- | --- | --- |
| Persistence | Ready | File-backed Express store |
| Live Demo | Pending | Add walkthrough notes |`,
        starBullets: [
          {
            id: "star-1",
            projectId: "proj-careeros",
            projectTitle: "CareerOS — Student Career & Learning Ecosystem",
            situation:
              "Beginner CSE students lacked a unified platform connecting fundamentals, coding practice, projects, and placement prep.",
            task: "Architect a persistent full-stack React + Express application with structured curriculum and AI coaching.",
            action:
              "Engineered 14 synchronized modules with a sandboxed JS/SQL runner, persistent JSON store, and server-side Gemini JSON orchestration.",
            result:
              "Delivered a complete student career platform uniting structured learning, coding drills, and ATS resume tailoring.",
            resumeBullet:
              "Built CareerOS, a full-stack React 19, TypeScript, and Express student learning & career platform with a sandboxed JS/SQL runner and server-side Gemini AI coaching.",
          },
        ],
      },
      {
        id: "proj-hack-portal",
        title: "Campus Hackathon Registration & Team Portal",
        level: "Intermediate",
        track: "Full-Stack",
        targetSkill: "REST APIs & Relational Queries",
        technologies: ["React", "Node.js", "Express", "PostgreSQL"],
        scopeSummary:
          "Full-stack web portal supporting team formation, track selection, and mentor slot booking for 320+ B.Tech participants.",
        architectureNotes:
          "Express REST endpoints backed by normalized SQL tables and indexed skill-tag filtering.",
        features: ["Team creation & invites", "Track capacity counters", "Mentor booking schedule"],
        learningObjectives: ["Prevent duplicate team joins", "Write indexed SQL search queries"],
        checklist: [
          { id: "h1", label: "Design team & participant SQL tables", done: true },
          { id: "h2", label: "Build registration API with validation", done: true },
          { id: "h3", label: "Deploy portal for 320+ student builders", done: true },
        ],
        githubUrl: "https://github.com/akshara-cse/campus-hack-portal",
        status: "completed",
        aiFeedback: `### Project Review
- **Traction**: Verified production usage across \`320+\` participants and \`75+\` teams.
- **Interview Tip**: Highlight indexed SQL skill-tag matching and duplicate-join guards.`,
        starBullets: [
          {
            id: "star-2",
            projectId: "proj-hack-portal",
            projectTitle: "Campus Hackathon Registration & Team Portal",
            situation:
              "Campus hackathons relied on error-prone spreadsheets for 300+ student registrations.",
            task: "Build a reliable web portal to automate team formation and mentor slot booking.",
            action:
              "Developed a React + Node.js REST platform with validated forms and indexed SQL skill-matching queries.",
            result:
              "Served 320+ participants across 75+ balanced teams with zero registration downtime.",
            resumeBullet:
              "Developed a full-stack React and Node.js hackathon portal serving 320+ B.Tech participants across 75+ teams with indexed SQL team matching.",
          },
        ],
      },
    ],
    resume: {
      id: "res-1",
      template: "classic",
      targetCompanyRole: "Full-Stack Software Engineer Intern",
      tailoredSummary:
        "B.Tech Computer Science & Engineering student (Class of 2027) specializing in full-stack TypeScript/React web applications, Express REST APIs, and SQL databases. Shipped multi-module applications serving 320+ campus users.",
      education: [
        {
          institution: "B.Tech Computer Science & Engineering",
          degree: "Bachelor of Technology (CSE — AI & Full-Stack)",
          period: "2023 – 2027",
          cgpa: "9.1 / 10.0",
        },
      ],
      technicalSkills: [
        "TypeScript",
        "JavaScript",
        "Python",
        "Java",
        "React 19",
        "Node.js & Express",
        "PostgreSQL & SQL",
        "HTML5 / CSS3 / Tailwind",
        "Git & GitHub",
        "REST APIs",
      ],
      certifications: [
        "Full-Stack Web Foundations (Stage 1 & 2 Completed)",
        "SQL & Relational Modeling Workshop",
      ],
      achievements: [
        "Built and deployed campus hackathon portal used by 320+ student participants",
        "Scored 100% on CareerOS Programming Fundamentals Assessment",
      ],
      experiences: [
        {
          id: "exp-1",
          role: "Student Web Lead",
          organization: "Campus Developer Society",
          period: "2025 – Present",
          highlights: [
            "Mentored 40+ first-year students on HTML, CSS, Git, and JavaScript debugging.",
            "Maintained event registration portal supporting 320+ annual hackathon participants.",
          ],
        },
      ],
      selectedBullets: [
        {
          bullet:
            "Built CareerOS, a full-stack React 19, TypeScript, and Express student learning & career platform with a sandboxed JS/SQL runner and server-side Gemini AI coaching.",
          groundedSource: "Project Lab: CareerOS (STAR-1)",
        },
        {
          bullet:
            "Developed a full-stack React and Node.js hackathon portal serving 320+ B.Tech participants across 75+ teams with indexed SQL team matching.",
          groundedSource: "Project Lab: Campus Hackathon Portal (STAR-2)",
        },
        {
          bullet:
            "Mentored 40+ beginner CSE students in weekly Git, HTML/CSS, and JavaScript workshops through the Campus Developer Society.",
          groundedSource: "Experience: Campus Developer Society",
        },
      ],
      atsKeywordsMatched: ["TypeScript", "React", "Node.js", "Express", "SQL", "REST APIs", "Git"],
      atsKeywordsMissing: ["Unit Testing (Jest/Vitest)", "Docker CI"],
      truthfulnessCheck: `- **Verified**: All \`3\` bullets map directly to Project Lab builds and Campus Dev Society work.
- **Next Gain**: Add automated tests (\`Vitest\` / \`node:test\`) to cover missing JD keywords.`,
      updatedAt: now,
    },
    opportunities: [
      {
        id: "opp-1",
        company: "Vercel (Sample)",
        role: "Full-Stack & AI SDK Software Engineer Intern",
        category: "Internship",
        sourceType: "Sample Listing",
        location: "Remote / Bengaluru",
        type: "Summer Internship",
        deadline: "2027-01-20",
        description:
          "Build React/TypeScript developer workflows, REST APIs, and responsive full-stack interfaces.",
        requiredSkills: ["TypeScript", "React", "Node.js", "REST APIs"],
        saved: true,
        applicationStatus: "Saved",
        matchScore: 92,
        matchRationale: "Strong match with your React + TypeScript full-stack projects.",
        missingPrerequisites: ["Automated Unit Testing"],
      },
      {
        id: "opp-2",
        company: "Atlassian (Sample)",
        role: "Junior Software Engineer — New Grad",
        category: "Entry-Level Job",
        sourceType: "Sample Listing",
        location: "Bengaluru, India",
        type: "Full-Time Entry",
        deadline: "2027-02-15",
        description:
          "Develop collaborative web tools using React, TypeScript, Java/Node services, and relational SQL.",
        requiredSkills: ["React", "Java / Node.js", "SQL", "Data Structures"],
        saved: false,
        applicationStatus: "Not Applied",
        matchScore: 86,
        matchRationale: "Good alignment with web stack; strengthen DSA stack/tree drills.",
        missingPrerequisites: ["Data Structures & Algorithms"],
      },
      {
        id: "opp-3",
        company: "Smart India & Campus AI Hack (Sample)",
        role: "National Student AI & Full-Stack Hackathon",
        category: "Hackathon",
        sourceType: "Sample Listing",
        location: "Hybrid / National",
        type: "48-Hour Buildathon",
        deadline: "2026-12-28",
        description:
          "Ship a working AI-powered student productivity or civic-tech full-stack prototype with live demo.",
        requiredSkills: ["React", "Express", "Gemini API", "Pitch Demo"],
        saved: true,
        applicationStatus: "Applied",
        matchScore: 95,
        matchRationale: "Ideal showcase for your live CareerOS platform.",
        missingPrerequisites: [],
      },
      {
        id: "opp-4",
        company: "ICPC / CodeChef Starter Cup (Sample)",
        role: "Collegiate Algorithmic Programming Contest",
        category: "Coding Competition",
        sourceType: "Sample Listing",
        location: "Online",
        type: "Rated Contest",
        deadline: "2026-12-18",
        description: "90-minute algorithmic problem solving on arrays, stacks, sorting, and trees.",
        requiredSkills: ["C / Python / Java", "Algorithms", "Problem Solving"],
        saved: false,
        applicationStatus: "Not Applied",
        matchScore: 78,
        matchRationale: "Great practice ground for Stage 1 & DSA speed.",
        missingPrerequisites: ["Data Structures & Algorithms"],
      },
      {
        id: "opp-5",
        company: "Women in Engineering STEM Grant (Sample)",
        role: "Undergraduate B.Tech CSE Merit Scholarship",
        category: "Scholarship",
        sourceType: "Sample Listing",
        location: "India",
        type: "Academic Scholarship",
        deadline: "2027-01-31",
        description:
          "Tuition & conference travel grant for high-performing B.Tech CS students building open-source tools.",
        requiredSkills: ["CGPA >= 8.5", "Open-Source Project", "Statement of Purpose"],
        saved: false,
        applicationStatus: "Not Applied",
        matchScore: 91,
        matchRationale: "Your 9.1 CGPA and community workshops fit eligibility well.",
        missingPrerequisites: [],
      },
      {
        id: "opp-6",
        company: "React & Cloud Dev Summit (Sample)",
        role: "Student Builder Technical Workshop & Meetup",
        category: "Technical Event",
        sourceType: "Sample Listing",
        location: "Bengaluru / Livestream",
        type: "1-Day Tech Conference",
        deadline: "2026-12-22",
        description: "Live sessions on TypeScript performance, PostgreSQL indexing, and CI/CD.",
        requiredSkills: ["React", "SQL", "Git"],
        saved: false,
        applicationStatus: "Not Applied",
        matchScore: 89,
        matchRationale: "Directly reinforces Stage 3 React & Stage 5 SQL topics.",
        missingPrerequisites: [],
      },
      {
        id: "opp-7",
        company: "Open Source Winter Fellowship (Sample)",
        role: "Guided Mentorship Cohort for First-Time Contributors",
        category: "Learning Opportunity",
        sourceType: "Sample Listing",
        location: "Remote",
        type: "6-Week Mentorship",
        deadline: "2027-01-10",
        description: "Learn Git PR reviews, TypeScript testing, and open-source maintenance with mentors.",
        requiredSkills: ["Git & GitHub", "JavaScript / Python", "Issue Triage"],
        saved: false,
        applicationStatus: "Not Applied",
        matchScore: 90,
        matchRationale: "Great bridge from beginner projects to collaborative engineering.",
        missingPrerequisites: [],
      },
    ],
    interviews: [
      {
        id: "int-1",
        focusArea: "React State, Express REST APIs & Key Security",
        interviewType: "technical",
        targetCompany: "Full-Stack Mock Round",
        createdAt: now,
        turns: [
          {
            role: "interviewer",
            content:
              "How do you safely handle form submissions in React and ensure sensitive API keys never leak to the browser?",
            timestamp: now,
          },
          {
            role: "candidate",
            content:
              "I prevent default reload, validate state, send JSON to an Express route, and store all third-party API keys strictly in server environment variables.",
            timestamp: now,
          },
        ],
        evaluation: {
          clarityScore: 4.3,
          technicalDepthScore: 4.1,
          starStructureScore: 4.0,
          overallSummary:
            "Clear client-server boundary and key isolation. Tighten with HTTP status codes (`400` vs `500`) and loading-state guards.",
          strengths: [
            "Clear separation of React controlled forms and Express proxy",
            "Accurate server-side environment variable key protection",
          ],
          improvements: [
            "Specify 400 validation vs 500 error handling",
            "Mention parameterized SQL queries and schema validation",
          ],
          recommendedDrill: "Full-Stack Integration & SQL CRUD Question Bank Drill",
        },
      },
    ],
    agentMessages: [
      {
        id: "msg-welcome",
        role: "agent",
        intent: "study_guidance",
        text: `### Current Status: Stage 3 — Full-Stack Track

- **Completed**: Stages 1–2 (\`14\` topics), \`2\` Coding Arena drills, \`100%\` Fundamentals score.
- **Next Target**: Finish \`React & Reusable Components\` and solve \`Valid Brackets Stack Check\`.

| Priority | Module | Action |
| --- | --- | --- |
| 1 | Learning Path | Complete Stage 3 React Components + quiz |
| 2 | Coding Arena | Pass \`Valid Brackets Stack Check\` |
| 3 | Project Lab | Check off Student System REST routes |`,
        reasoningSummary:
          "Checked learningProgress (14 completed topics), targetRole (Full-Stack Development), and open tasks.",
        nextUiCards: [
          {
            title: "Continue Stage 3: React & Components",
            cta_label: "Open My Learning Path",
            deep_link_route: "learning",
            priority: "high",
          },
          {
            title: "Practice Stack Check in Coding Arena",
            cta_label: "Open Coding Arena",
            deep_link_route: "arena",
            priority: "high",
          },
          {
            title: "Explore Alternative Tech Careers",
            cta_label: "Open Career Explorer",
            deep_link_route: "explorer",
            priority: "medium",
          },
        ],
        timestamp: now,
      },
    ],
    contextEvents: [
      {
        id: "evt-1",
        sourceModule: "learning",
        eventType: "LessonCompleted",
        summary: "Completed Stage 3 · Advanced JS & Async Patterns (100% quiz)",
        timestamp: now,
      },
      {
        id: "evt-2",
        sourceModule: "arena",
        eventType: "ProblemSolved",
        summary: "Passed all 3 live test cases for Sum of Even Numbers (JS)",
        timestamp: now,
      },
      {
        id: "evt-3",
        sourceModule: "assessment",
        eventType: "AssessmentGraded",
        summary: "Scored 100% on Programming Fundamentals assessment",
        timestamp: now,
      },
    ],
  };
}

function hydrateWithDefaults(parsed: Partial<CareerGraphState>): CareerGraphState {
  const fresh = createInitialCareerState();
  const parsedLp = parsed.learningProgress;
  const parsedAp = parsed.arenaProgress;
  const parsedGp = parsed.gameProgress;
  const parsedResume = parsed.resume;

  return {
    ...fresh,
    ...parsed,
    profile: { ...fresh.profile, ...(parsed.profile ?? {}) },
    learningProgress: {
      ...fresh.learningProgress,
      ...(parsedLp ?? {}),
      completedTopicIds: Array.isArray(parsedLp?.completedTopicIds)
        ? parsedLp.completedTopicIds
        : fresh.learningProgress.completedTopicIds,
      quizScores:
        parsedLp?.quizScores && typeof parsedLp.quizScores === "object"
          ? parsedLp.quizScores
          : fresh.learningProgress.quizScores,
      weeklyActivityHours: Array.isArray(parsedLp?.weeklyActivityHours)
        ? parsedLp.weeklyActivityHours
        : fresh.learningProgress.weeklyActivityHours,
    },
    arenaProgress: {
      ...fresh.arenaProgress,
      ...(parsedAp ?? {}),
      solvedProblemIds: Array.isArray(parsedAp?.solvedProblemIds)
        ? parsedAp.solvedProblemIds
        : fresh.arenaProgress.solvedProblemIds,
      attemptedProblemIds: Array.isArray(parsedAp?.attemptedProblemIds)
        ? parsedAp.attemptedProblemIds
        : fresh.arenaProgress.attemptedProblemIds,
      submissions: Array.isArray(parsedAp?.submissions)
        ? parsedAp.submissions
        : fresh.arenaProgress.submissions,
    },
    gameProgress: {
      ...fresh.gameProgress,
      ...(parsedGp ?? {}),
      completedChallengeIds: Array.isArray(parsedGp?.completedChallengeIds)
        ? parsedGp.completedChallengeIds
        : fresh.gameProgress.completedChallengeIds,
      earnedBadges: Array.isArray(parsedGp?.earnedBadges)
        ? parsedGp.earnedBadges
        : fresh.gameProgress.earnedBadges,
    },
    resume: {
      ...fresh.resume,
      ...(parsedResume ?? {}),
      education: Array.isArray(parsedResume?.education)
        ? parsedResume.education
        : fresh.resume.education,
      technicalSkills: Array.isArray(parsedResume?.technicalSkills)
        ? parsedResume.technicalSkills
        : fresh.resume.technicalSkills,
      certifications: Array.isArray(parsedResume?.certifications)
        ? parsedResume.certifications
        : fresh.resume.certifications,
      achievements: Array.isArray(parsedResume?.achievements)
        ? parsedResume.achievements
        : fresh.resume.achievements,
      experiences: Array.isArray(parsedResume?.experiences)
        ? parsedResume.experiences
        : fresh.resume.experiences,
      selectedBullets: Array.isArray(parsedResume?.selectedBullets)
        ? parsedResume.selectedBullets
        : fresh.resume.selectedBullets,
      atsKeywordsMatched: Array.isArray(parsedResume?.atsKeywordsMatched)
        ? parsedResume.atsKeywordsMatched
        : fresh.resume.atsKeywordsMatched,
      atsKeywordsMissing: Array.isArray(parsedResume?.atsKeywordsMissing)
        ? parsedResume.atsKeywordsMissing
        : fresh.resume.atsKeywordsMissing,
    },
    dailyTasks: Array.isArray(parsed.dailyTasks) ? parsed.dailyTasks : fresh.dailyTasks,
    assessmentResults: Array.isArray(parsed.assessmentResults)
      ? parsed.assessmentResults
      : fresh.assessmentResults,
    discoveryTracks: Array.isArray(parsed.discoveryTracks)
      ? parsed.discoveryTracks
      : fresh.discoveryTracks,
    skills: Array.isArray(parsed.skills) ? parsed.skills : fresh.skills,
    roadmap: Array.isArray(parsed.roadmap) ? parsed.roadmap : fresh.roadmap,
    interviews: Array.isArray(parsed.interviews) ? parsed.interviews : fresh.interviews,
    agentMessages: Array.isArray(parsed.agentMessages)
      ? parsed.agentMessages
      : fresh.agentMessages,
    contextEvents: Array.isArray(parsed.contextEvents)
      ? parsed.contextEvents
      : fresh.contextEvents,
    projects: Array.isArray(parsed.projects)
      ? parsed.projects.map((p, idx) => ({
          ...p,
          id: p.id || `proj-migrated-${idx}`,
          level: p.level ?? ("Intermediate" as const),
          track: p.track ?? ("Full-Stack" as const),
          technologies: Array.isArray(p.technologies)
            ? p.technologies
            : ["React", "TypeScript", "Node.js"],
          features: Array.isArray(p.features) ? p.features : [],
          learningObjectives: Array.isArray(p.learningObjectives) ? p.learningObjectives : [],
          checklist: Array.isArray(p.checklist) ? p.checklist : [],
          starBullets: Array.isArray(p.starBullets) ? p.starBullets : [],
          githubUrl: p.githubUrl ?? "",
        }))
      : fresh.projects,
    opportunities: Array.isArray(parsed.opportunities)
      ? parsed.opportunities.map((o) => ({
          ...o,
          category: o.category ?? ("Internship" as const),
          sourceType: o.sourceType ?? ("Sample Listing" as const),
          requiredSkills: Array.isArray(o.requiredSkills) ? o.requiredSkills : [],
          missingPrerequisites: Array.isArray(o.missingPrerequisites) ? o.missingPrerequisites : [],
          saved: o.saved ?? false,
          applicationStatus: o.applicationStatus ?? ("Not Applied" as const),
        }))
      : fresh.opportunities,
  };
}

export class CareerStore {
  private state: CareerGraphState;
  private readonly dataFile: string;

  constructor(dataFilePath: string = DATA_FILE) {
    this.dataFile = dataFilePath;
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): CareerGraphState {
    try {
      if (fs.existsSync(this.dataFile)) {
        const raw = fs.readFileSync(this.dataFile, "utf-8");
        const parsed = JSON.parse(raw) as Partial<CareerGraphState>;
        if (parsed && parsed.profile) {
          const hydrated = hydrateWithDefaults(parsed);
          if (!parsed.learningProgress || !parsed.arenaProgress || !parsed.profile.learningLevel) {
            this.saveToDisk(hydrated);
          }
          return hydrated;
        }
      }
    } catch (err) {
      console.warn("Could not read saved CareerOS state, initializing defaults:", err);
    }
    const initial = createInitialCareerState();
    this.saveToDisk(initial);
    return initial;
  }

  private saveToDisk(state: CareerGraphState) {
    try {
      fs.writeFileSync(this.dataFile, JSON.stringify(state, null, 2), "utf-8");
    } catch (err) {
      console.warn("Could not persist CareerOS state to disk:", err);
    }
  }

  getState(): CareerGraphState {
    return this.state;
  }

  updateState(updater: (prev: CareerGraphState) => CareerGraphState): CareerGraphState {
    this.state = updater(this.state);
    this.saveToDisk(this.state);
    return this.state;
  }

  addEvent(sourceModule: ModuleId | string, eventType: string, summary: string) {
    const evt: ContextEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sourceModule,
      eventType,
      summary,
      timestamp: new Date().toISOString(),
    };
    this.updateState((prev) => ({
      ...prev,
      contextEvents: [evt, ...prev.contextEvents].slice(0, 30),
    }));
  }

  resetSample(): CareerGraphState {
    this.state = createInitialCareerState();
    this.saveToDisk(this.state);
    return this.state;
  }
}

export function createCareerStore(dataFilePath?: string): CareerStore {
  return new CareerStore(dataFilePath);
}

export const careerStore = createCareerStore();
