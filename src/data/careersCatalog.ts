export interface TechCareerProfile {
  id: string;
  title: string;
  domain: string;
  roleDescription: string;
  requiredSkills: string[];
  languages: string[];
  technologies: string[];
  learningRoadmap: string[];
  beginnerProjectIdeas: string[];
  portfolioRequirements: string[];
  entryLevelOpportunities: string[];
  interviewTopics: string[];
}

export const TECH_CAREERS_CATALOG: TechCareerProfile[] = [
  {
    id: "fullstack",
    title: "Full-Stack Development",
    domain: "Web & Product Engineering",
    roleDescription:
      "Builds complete web applications from responsive user interfaces to REST/RPC backend APIs, databases, and cloud deployment.",
    requiredSkills: ["HTML/CSS/JS", "React & State", "REST APIs", "SQL & NoSQL", "Auth & Security"],
    languages: ["TypeScript", "JavaScript", "SQL"],
    technologies: ["React", "Node.js", "Express / Next.js", "PostgreSQL", "Docker"],
    learningRoadmap: [
      "Programming & Web Basics",
      "React Components & State",
      "Node.js + Express REST APIs",
      "PostgreSQL & Auth",
      "Full-Stack Deployed Capstone",
    ],
    beginnerProjectIdeas: ["Task Manager with Login", "Student Club Event Portal", "Campus Notes Sharing App"],
    portfolioRequirements: [
      "2 deployed full-stack apps with live URLs",
      "Clean GitHub README with architecture diagram",
      "Documented database schema & API endpoints",
    ],
    entryLevelOpportunities: ["Full-Stack SWE Intern", "Junior Web Developer", "Product Engineer Intern"],
    interviewTopics: ["JS Event Loop", "React Hooks", "REST Status Codes", "SQL Joins", "JWT vs Sessions"],
  },
  {
    id: "frontend",
    title: "Frontend Development",
    domain: "Web & Product Engineering",
    roleDescription:
      "Crafts fast, accessible, interactive user interfaces, design systems, and state-rich browser experiences.",
    requiredSkills: ["Semantic HTML", "CSS Grid/Flexbox", "Accessibility (WCAG)", "React/TypeScript", "Web Performance"],
    languages: ["TypeScript", "JavaScript", "HTML/CSS"],
    technologies: ["React", "Tailwind CSS", "Vite", "Playwright", "Figma"],
    learningRoadmap: [
      "HTML5 & Responsive CSS",
      "DOM & Browser APIs",
      "React + TypeScript Patterns",
      "Accessibility & Performance Tuning",
    ],
    beginnerProjectIdeas: ["Interactive Flashcard Studio", "Weather & Air Quality Dashboard", "Markdown Resume Previewer"],
    portfolioRequirements: [
      "Pixel-sharp responsive UI case studies",
      "Accessible keyboard-navigable demos",
      "Component library or design system showcase",
    ],
    entryLevelOpportunities: ["Frontend Engineer Intern", "UI Engineer", "Junior React Developer"],
    interviewTopics: ["CSS Box Model", "Closure & Scope", "React Reconciliation", "Browser Caching", "ARIA"],
  },
  {
    id: "backend",
    title: "Backend Development",
    domain: "Systems & APIs",
    roleDescription:
      "Architects reliable APIs, business logic, database queries, caching layers, queues, and authentication systems.",
    requiredSkills: ["API Design", "Relational Databases", "Caching", "Concurrency", "Error Handling"],
    languages: ["Node.js (TS)", "Python", "Java", "Go", "SQL"],
    technologies: ["Express / FastAPI / Spring Boot", "PostgreSQL", "Redis", "Docker", "Postman"],
    learningRoadmap: [
      "HTTP & REST Foundations",
      "SQL Schema & Indexing",
      "Authentication & Rate Limiting",
      "Caching & Queue Workers",
    ],
    beginnerProjectIdeas: ["URL Shortener with Analytics", "Campus Hackathon Registration API", "Rate-Limited Book Catalog"],
    portfolioRequirements: [
      "Documented OpenAPI / Postman collection",
      "Database ER diagram & indexed query benchmarks",
      "Automated unit/integration tests",
    ],
    entryLevelOpportunities: ["Backend SWE Intern", "API Engineer", "Platform Intern"],
    interviewTopics: ["ACID Transactions", "SQL Indexing", "Caching Strategies", "Concurrency", "HTTP Security"],
  },
  {
    id: "swe",
    title: "Software Engineering",
    domain: "Core Engineering",
    roleDescription:
      "Designs scalable software systems, writes maintainable code across stacks, collaborates in code reviews, and solves algorithmic bottlenecks.",
    requiredSkills: ["Data Structures & Algorithms", "OOP & Design Patterns", "Testing", "OS & Networks", "Git Workflows"],
    languages: ["Java", "C++", "Python", "TypeScript"],
    technologies: ["Git", "Linux", "PostgreSQL", "CI/CD", "Unit Testing"],
    learningRoadmap: [
      "C/Java/Python & Complexity Analysis",
      "Arrays, Trees, Graphs, DP",
      "OOP & Clean Architecture",
      "Systems Project + Mock Coding Rounds",
    ],
    beginnerProjectIdeas: ["CLI Task Scheduler", "In-Memory Key-Value Store", "Student Course Allocator"],
    portfolioRequirements: [
      "Consistent DSA problem-solving track record",
      "Clean modular codebase with unit tests",
      "Clear engineering tradeoff writeups",
    ],
    entryLevelOpportunities: ["Software Engineer Intern", "SDE-1 (New Grad)", "Associate Software Engineer"],
    interviewTopics: ["Trees & Graphs", "Dynamic Programming", "Time/Space Complexity", "OOP SOLID", "Concurrency"],
  },
  {
    id: "ai",
    title: "Artificial Intelligence",
    domain: "Applied AI & Agents",
    roleDescription:
      "Builds intelligent applications powered by LLMs, RAG retrieval, tool-calling agents, and structured evaluation harnesses.",
    requiredSkills: ["LLM Orchestration", "Embeddings & RAG", "Structured JSON Schemas", "Evaluation Rubrics", "Python/TS"],
    languages: ["Python", "TypeScript"],
    technologies: ["Gemini API", "Vector Databases", "FastAPI", "React", "Eval Suites"],
    learningRoadmap: [
      "Python/TS & API Integration",
      "Prompt & Schema Engineering",
      "Embeddings & RAG Pipelines",
      "Tool-Use Agents & Evaluation",
    ],
    beginnerProjectIdeas: ["Study Notes Q&A Assistant", "Grounded Resume Feedback Tool", "Multi-Step Study Planner Agent"],
    portfolioRequirements: [
      "Live AI prototype without exposed API keys",
      "Documented grounding & hallucination prevention strategy",
      "Evaluation test cases measuring accuracy",
    ],
    entryLevelOpportunities: ["AI Product Engineer Intern", "Applied AI Intern", "LLM Application Developer"],
    interviewTopics: ["Embeddings Cosine Similarity", "RAG Chunking", "Structured Outputs", "Latency & Evals", "Prompt Safety"],
  },
  {
    id: "ml",
    title: "Machine Learning",
    domain: "Data & Modeling",
    roleDescription:
      "Trains, evaluates, and deploys predictive models for classification, recommendation, vision, and tabular forecasting.",
    requiredSkills: ["Linear Algebra & Stats", "Supervised/Unsupervised ML", "Feature Engineering", "Model Evaluation", "Python"],
    languages: ["Python", "SQL"],
    technologies: ["scikit-learn", "PyTorch", "Pandas", "NumPy", "Jupyter"],
    learningRoadmap: [
      "Python, NumPy, Pandas",
      "Probability & Regression/Classification",
      "Tree Ensembles & Neural Nets",
      "Model Deployment via FastAPI",
    ],
    beginnerProjectIdeas: ["Student Placement Predictor", "Spam Classifier Pipeline", "Movie Recommendation Engine"],
    portfolioRequirements: [
      "Clean notebooks with cross-validation metrics",
      "Error analysis explaining false positives/negatives",
      "End-to-end API serving predictions",
    ],
    entryLevelOpportunities: ["ML Engineer Intern", "Junior ML Engineer", "Research Engineering Intern"],
    interviewTopics: ["Bias-Variance Tradeoff", "Precision vs Recall", "Gradient Descent", "Overfitting", "Cross-Validation"],
  },
  {
    id: "datascience",
    title: "Data Science",
    domain: "Data & Modeling",
    roleDescription:
      "Extracts insights from messy real-world datasets using statistics, experimentation (A/B testing), and predictive modeling.",
    requiredSkills: ["Statistics & Hypothesis Testing", "SQL Analytics", "Data Cleaning", "Visualization", "Storytelling"],
    languages: ["Python", "SQL", "R"],
    technologies: ["Pandas", "Matplotlib/Seaborn", "PostgreSQL", "scikit-learn", "Tableau"],
    learningRoadmap: [
      "SQL Aggregations & Joins",
      "Pandas Data Wrangling",
      "A/B Testing & Statistical Significance",
      "Predictive Modeling Capstone",
    ],
    beginnerProjectIdeas: ["Campus Placement Trend Analysis", "E-Commerce Churn Study", "City Transit Delay Report"],
    portfolioRequirements: [
      "Executive-ready analytical reports",
      "Hypothesis-driven A/B test case study",
      "Reproducible SQL + Python pipelines",
    ],
    entryLevelOpportunities: ["Data Science Intern", "Junior Data Scientist", "Product Data Analyst"],
    interviewTopics: ["p-Values & Confidence Intervals", "SQL Window Functions", "Missing Data", "Experiment Design"],
  },
  {
    id: "dataanalytics",
    title: "Data Analytics",
    domain: "Business Intelligence",
    roleDescription:
      "Turns operational data into actionable dashboards, KPI reports, and clear business recommendations.",
    requiredSkills: ["Advanced SQL", "Excel/Sheets", "KPI Modeling", "BI Dashboards", "Stakeholder Communication"],
    languages: ["SQL", "Python (Basics)"],
    technologies: ["PostgreSQL", "Power BI", "Tableau", "Excel", "Looker Studio"],
    learningRoadmap: [
      "Spreadsheet Formulas & Pivot Tables",
      "SQL Joins, CTEs & Window Functions",
      "Dashboard Storytelling",
      "Domain Business Case Studies",
    ],
    beginnerProjectIdeas: ["EdTech Student Retention Dashboard", "Retail Revenue Breakdown", "Hiring Funnel KPI Report"],
    portfolioRequirements: [
      "3 interactive BI dashboards with clear insights",
      "Annotated SQL queries solving business questions",
    ],
    entryLevelOpportunities: ["Data Analyst Intern", "Business Analyst", "Operations Analyst"],
    interviewTopics: ["SQL Joins & Group By", "Cohort Retention", "Metric Definition", "Data Cleaning"],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    domain: "Security & Infrastructure",
    roleDescription:
      "Protects networks, web applications, and cloud infrastructure by identifying vulnerabilities and hardening systems.",
    requiredSkills: ["Networking & TCP/IP", "Linux Internals", "OWASP Top 10", "Threat Modeling", "Cryptography Basics"],
    languages: ["Python", "Bash", "C"],
    technologies: ["Wireshark", "Burp Suite", "Nmap", "Linux", "TLS/PKI"],
    learningRoadmap: [
      "Linux & Networking Fundamentals",
      "Web Security (XSS, CSRF, SQLi)",
      "CTFs & Defensive Hardening",
      "Incident Response & Log Analysis",
    ],
    beginnerProjectIdeas: ["Password Strength & Breach Checker", "HTTP Security Header Scanner", "Firewall Log Analyzer"],
    portfolioRequirements: [
      "Documented CTF writeups",
      "Security audit report on a sample web app",
    ],
    entryLevelOpportunities: ["Security Analyst Intern", "AppSec Intern", "SOC Analyst"],
    interviewTopics: ["HTTPS/TLS Handshake", "XSS vs CSRF", "SQL Injection Prevention", "TCP vs UDP", "IAM"],
  },
  {
    id: "cloud",
    title: "Cloud Computing",
    domain: "Security & Infrastructure",
    roleDescription:
      "Architects scalable, fault-tolerant compute, storage, serverless, and IAM infrastructure in the cloud.",
    requiredSkills: ["Cloud Core Services", "IAM & Permissions", "Networking/VPC", "Serverless", "Cost Optimization"],
    languages: ["Python", "Bash", "YAML/JSON"],
    technologies: ["AWS / GCP / Azure", "Cloud Run", "Docker", "Terraform", "PostgreSQL"],
    learningRoadmap: [
      "Linux & Networking",
      "Compute, Storage & IAM",
      "Containers & Managed Databases",
      "Infrastructure as Code (Terraform)",
    ],
    beginnerProjectIdeas: ["Serverless Image Thumbnailer", "Auto-Scaled Container API", "Static Site + CDN Pipeline"],
    portfolioRequirements: [
      "Cloud architecture diagrams with cost notes",
      "Terraform/IaC repository deploying a live app",
    ],
    entryLevelOpportunities: ["Cloud Engineer Intern", "Solutions Architect Intern", "Cloud Support Associate"],
    interviewTopics: ["Load Balancers", "IAM Least Privilege", "Vertical vs Horizontal Scaling", "S3/Object Storage"],
  },
  {
    id: "devops",
    title: "DevOps",
    domain: "Security & Infrastructure",
    roleDescription:
      "Automates software build, test, containerization, deployment, and monitoring pipelines so teams ship reliably.",
    requiredSkills: ["Linux & Shell Scripting", "CI/CD Pipelines", "Containers", "Observability", "Infrastructure as Code"],
    languages: ["Bash", "Python", "YAML"],
    technologies: ["Docker", "GitHub Actions", "Kubernetes", "Terraform", "Prometheus"],
    learningRoadmap: [
      "Git & Linux Scripting",
      "Dockerizing Full-Stack Apps",
      "CI/CD with GitHub Actions",
      "Kubernetes & Monitoring Logs",
    ],
    beginnerProjectIdeas: ["Zero-Downtime CI/CD Demo", "Multi-Container Docker Compose App", "Uptime Alert Bot"],
    portfolioRequirements: [
      "Working `.github/workflows` CI/CD pipelines",
      "Multi-stage Dockerfile reducing image size",
    ],
    entryLevelOpportunities: ["DevOps Intern", "Site Reliability Intern", "Build & Release Engineer"],
    interviewTopics: ["Docker Layers", "CI/CD Stages", "Blue-Green Deployments", "Linux Processes", "Monitoring Alerts"],
  },
  {
    id: "uiux",
    title: "UI/UX Design",
    domain: "Product & Design",
    roleDescription:
      "Researches user needs, structures intuitive information architecture, prototypes wireframes, and designs cohesive interfaces.",
    requiredSkills: ["User Research", "Wireframing", "Information Architecture", "Design Systems", "Usability Testing"],
    languages: ["HTML/CSS (helpful)", "Design Tokens JSON"],
    technologies: ["Figma", "FigJam", "Contrast Checkers", "Prototyping", "Tailwind"],
    learningRoadmap: [
      "Visual Hierarchy & Typography",
      "User Flows & Wireframes",
      "Interactive Figma Components",
      "Usability Testing & Case Studies",
    ],
    beginnerProjectIdeas: ["Campus Bus Tracker Redesign", "Beginner Coding App Onboarding Flow", "Accessible Design Token Kit"],
    portfolioRequirements: [
      "3 end-to-end UX case studies showing problem -> iterations -> outcome",
      "Interactive clickable Figma prototypes",
    ],
    entryLevelOpportunities: ["Product Design Intern", "UI/UX Designer", "Design Technologist"],
    interviewTopics: ["Design Critique", "WCAG Contrast", "User Research Methods", "Component Variants", "Developer Handoff"],
  },
  {
    id: "mobile",
    title: "Mobile Application Development",
    domain: "Mobile Platforms",
    roleDescription:
      "Builds responsive, offline-capable iOS and Android mobile experiences with smooth gestures and device APIs.",
    requiredSkills: ["Mobile Navigation", "State & Offline Storage", "REST/Push Notifications", "Responsive Screens"],
    languages: ["TypeScript (React Native)", "Kotlin", "Swift", "Dart"],
    technologies: ["React Native / Expo", "Flutter", "Android Studio", "SQLite / Firebase"],
    learningRoadmap: [
      "Programming & UI Layouts",
      "Navigation Stacks & Tabs",
      "API Sync & Offline Persistence",
      "App Store / Play Store Build Prep",
    ],
    beginnerProjectIdeas: ["Offline Habit & Study Tracker", "Campus Event Scanner App", "Expense Splitter Mobile App"],
    portfolioRequirements: [
      "2 working mobile apps with screen recordings",
      "Offline caching & clean state documentation",
    ],
    entryLevelOpportunities: ["Mobile Engineer Intern", "React Native Developer", "Android/iOS Intern"],
    interviewTopics: ["Mobile Lifecycle", "FlatList Optimization", "Offline Sync", "Permissions & Security"],
  },
];
