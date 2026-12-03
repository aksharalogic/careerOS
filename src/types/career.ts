export type ModuleId =
  | "dashboard"
  | "learning"
  | "arena"
  | "projects"
  | "agent"
  | "explorer"
  | "assessment"
  | "games"
  | "resume"
  | "interviews"
  | "opportunities"
  | "portfolio"
  | "analytics"
  | "settings";

export type LearningLevel =
  | "Absolute Beginner"
  | "Beginner"
  | "Intermediate"
  | "Project Builder";

export type SkillLevel = "verified" | "developing" | "missing";

export type OpportunityCategory =
  | "Internship"
  | "Entry-Level Job"
  | "Hackathon"
  | "Coding Competition"
  | "Scholarship"
  | "Technical Event"
  | "Learning Opportunity";

export type OpportunityApplicationStatus =
  | "Not Applied"
  | "Saved"
  | "Applied"
  | "Interviewing"
  | "Offer";

export interface StudentProfile {
  name: string;
  email: string;
  phone: string;
  location: string;
  university: string;
  major: string;
  graduationYear: string;
  learningLevel: LearningLevel;
  targetRole: string;
  careerGoalId: string;
  dailyGoalMinutes: number;
  progressiveUnlock: boolean;
  theme: "light" | "dark";
  githubUrl: string;
  linkedinUrl: string;
  portfolioHeadline: string;
  interests: string;
  constraints: string;
  courseworkAndExperience: string;
}

export interface DailyTask {
  id: string;
  title: string;
  category: "Learning" | "Coding" | "Project" | "Placement";
  estimatedMinutes: number;
  targetModule: ModuleId;
  completed: boolean;
}

export interface LearningProgress {
  completedTopicIds: string[];
  currentTopicId: string;
  lastCompletedTopicId: string | null;
  quizScores: Record<string, number>;
  streakDays: number;
  lastActiveDate: string;
  weeklyActivityHours: Array<{ day: string; minutes: number }>;
}

export interface CodingSubmission {
  id: string;
  problemId: string;
  problemTitle: string;
  language: string;
  passed: boolean;
  passedCount: number;
  totalCount: number;
  executionMode: "live-js" | "live-sql" | "guided-demo";
  timestamp: string;
}

export interface ArenaProgress {
  solvedProblemIds: string[];
  attemptedProblemIds: string[];
  submissions: CodingSubmission[];
  codingStreak: number;
}

export interface AssessmentResultRecord {
  id: string;
  domainId: string;
  domainName: string;
  scorePct: number;
  correctCount: number;
  totalQuestions: number;
  strengths: string[];
  improvements: string[];
  recommendedTopicIds: string[];
  recommendedProblemIds: string[];
  takenAt: string;
}

export interface GameProgress {
  points: number;
  level: number;
  completedChallengeIds: string[];
  earnedBadges: string[];
}

export interface DiscoveryTrack {
  id: string;
  roleTitle: string;
  fitScore: number;
  summary: string;
  whyItFits: string;
  dayInTheLife: string;
  coreSkills: string[];
  entryRoles: string[];
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  status: SkillLevel;
  evidence: string;
  targetImportance: "critical" | "recommended" | "bonus";
}

export interface RoadmapMilestone {
  id: string;
  week: number;
  title: string;
  description: string;
  linkedSkill: string;
  estimatedHours: number;
  deliverable: string;
  completed: boolean;
}

export interface StarBullet {
  id: string;
  projectId: string;
  projectTitle: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  resumeBullet: string;
}

export interface ProjectChecklistStep {
  id: string;
  label: string;
  done: boolean;
}

export interface PortfolioProject {
  id: string;
  title: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  track: "Frontend" | "Backend" | "Full-Stack";
  targetSkill: string;
  technologies: string[];
  scopeSummary: string;
  architectureNotes: string;
  features: string[];
  learningObjectives: string[];
  checklist: ProjectChecklistStep[];
  githubUrl: string;
  liveDemoUrl?: string;
  status: "planned" | "in_progress" | "completed" | "reviewed";
  aiFeedback: string;
  starBullets: StarBullet[];
}

export interface ResumeEducation {
  institution: string;
  degree: string;
  period: string;
  cgpa: string;
}

export interface ResumeExperience {
  id: string;
  role: string;
  organization: string;
  period: string;
  highlights: string[];
}

export interface ResumeVersion {
  id: string;
  template: "classic" | "modern" | "ats";
  targetCompanyRole: string;
  tailoredSummary: string;
  education: ResumeEducation[];
  technicalSkills: string[];
  certifications: string[];
  achievements: string[];
  experiences: ResumeExperience[];
  selectedBullets: Array<{
    bullet: string;
    groundedSource: string;
  }>;
  atsKeywordsMatched: string[];
  atsKeywordsMissing: string[];
  truthfulnessCheck: string;
  updatedAt: string;
}

export interface OpportunityItem {
  id: string;
  company: string;
  role: string;
  category: OpportunityCategory;
  sourceType: "Sample Listing" | "User Added";
  location: string;
  type: string;
  deadline: string;
  description: string;
  requiredSkills: string[];
  saved: boolean;
  applicationStatus: OpportunityApplicationStatus;
  matchScore: number | null;
  matchRationale: string;
  missingPrerequisites: string[];
}

export interface InterviewTurn {
  role: "interviewer" | "candidate";
  content: string;
  timestamp: string;
}

export interface InterviewEvaluation {
  clarityScore: number;
  technicalDepthScore: number;
  starStructureScore: number;
  overallSummary: string;
  strengths: string[];
  improvements: string[];
  recommendedDrill: string;
}

export interface InterviewSession {
  id: string;
  focusArea: string;
  interviewType: "behavioral" | "technical" | "system_design";
  targetCompany: string;
  turns: InterviewTurn[];
  evaluation: InterviewEvaluation | null;
  createdAt: string;
}

export interface AgentToolAction {
  module: string;
  action_name: string;
  parameters_json: string;
  requires_user_confirmation: boolean;
  executed?: boolean;
  executionNote?: string;
}

export interface AgentUiCard {
  title: string;
  cta_label: string;
  deep_link_route: ModuleId | string;
  priority: "high" | "medium" | "low";
}

export interface AgentMessage {
  id: string;
  role: "user" | "agent";
  text: string;
  intent?: string;
  reasoningSummary?: string;
  toolActions?: AgentToolAction[];
  nextUiCards?: AgentUiCard[];
  graphUpdates?: Array<{
    entity_type: string;
    value: string;
    confidence: number;
  }>;
  timestamp: string;
}

export interface ContextEvent {
  id: string;
  sourceModule: ModuleId | string;
  eventType: string;
  summary: string;
  timestamp: string;
}

export interface CareerGraphState {
  profile: StudentProfile;
  dailyTasks: DailyTask[];
  learningProgress: LearningProgress;
  arenaProgress: ArenaProgress;
  assessmentResults: AssessmentResultRecord[];
  gameProgress: GameProgress;
  discoveryTracks: DiscoveryTrack[];
  skills: SkillItem[];
  roadmap: RoadmapMilestone[];
  projects: PortfolioProject[];
  resume: ResumeVersion;
  opportunities: OpportunityItem[];
  interviews: InterviewSession[];
  agentMessages: AgentMessage[];
  contextEvents: ContextEvent[];
}
