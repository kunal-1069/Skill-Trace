export type Page =
  | "Overview"
  | "Analyze Repository"
  | "Job Requirements"
  | "Skill Gaps"
  | "Repository Evidence"
  | "Webhook Events"
  | "Analysis History"
  | "Profile";

export type Filter = "All" | "Required" | "Preferred";
export type DialogKind = "evidence" | "profile" | "settings" | "preferences" | "help" | "signout" | null;
export type RequirementStatus = "Demonstrated" | "Partial" | "Not Demonstrated";

export type Requirement = {
  name: string;
  level: "Mandatory" | "Preferred";
  status: RequirementStatus;
  file?: string;
  code?: string;
  explanation: string;
  jobCount?: number;
  gapAdvice?: string;
  authorshipVerified?: boolean;
  authorshipStatus?: string;
};

export type UserProfile = {
  name: string;
  username: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  provider: "github" | "google" | "email";
};

export type OAuthConfig = {
  githubClientId: string;
  googleClientId: string;
  hasGithubSecret?: boolean;
  hasGoogleClientId?: boolean;
};

export type WebhookLog = {
  time: string;
  text: string;
  tone: string;
};

export const defaultUser: UserProfile = {
  name: "Kunal Chavan",
  username: "kunalchavan",
  email: "kunal.chavan@example.com",
  bio: "Full Stack Engineer & AI Developer",
  avatarUrl: "https://github.com/kunalchavan.png",
  provider: "github",
};

export function getInitials(name: string): string {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const pageMeta: Record<Page, { title: string; subtitle: string }> = {
  Overview: { title: "Career Intelligence", subtitle: "Compare real repository code against live market requirements." },
  "Analyze Repository": { title: "Analyze Repository", subtitle: "Configure and execute an evidence-backed GitHub audit." },
  "Job Requirements": { title: "Job Requirements", subtitle: "Capabilities extracted from live remote job market postings." },
  "Skill Gaps": { title: "Skill Gaps", subtitle: "Prioritize missing capabilities to maximize role readiness." },
  "Repository Evidence": { title: "Repository Evidence", subtitle: "Inspect discrete line-level code proof behind every skill score." },
  "Webhook Events": { title: "Webhook Events", subtitle: "Watch repository commits trigger instant, zero-cost re-audits." },
  "Analysis History": { title: "Analysis History", subtitle: "Review and load prior repository scans and PDF reports." },
  Profile: { title: "Developer Profile", subtitle: "Manage your identity, connected GitHub portfolio, career target, and exports." },
};

export const initialLogs: WebhookLog[] = [
  { time: "10:42:01", text: "Webhook listener ready on /github-push", tone: "muted" },
  { time: "10:42:02", text: "Waiting for repository push event…", tone: "muted" },
];

export const baseRequirements: Requirement[] = [
  {
    name: "PostgreSQL",
    level: "Mandatory",
    status: "Demonstrated",
    file: "src/db/schema.sql (L12)",
    code: "CREATE TABLE projects (\n  id UUID PRIMARY KEY,\n  owner_id UUID NOT NULL,\n  created_at TIMESTAMPTZ DEFAULT NOW()\n);",
    explanation: "The schema defines relational tables, constraints, UUID identifiers, and PostgreSQL timestamp types.",
    jobCount: 7,
  },
  {
    name: "Docker",
    level: "Preferred",
    status: "Not Demonstrated",
    explanation: "No Dockerfile or docker-compose found in current scope.",
    jobCount: 4,
    gapAdvice: "Add a minimal multi-stage Dockerfile (FROM node:20-alpine) at the repository root.",
  },
  {
    name: "REST APIs",
    level: "Mandatory",
    status: "Demonstrated",
    file: "src/routes/projects.ts (L45)",
    code: 'router.get("/projects/:id", async (req, res) => {\n  const project = await projects.find(req.params.id);\n  res.json(project);\n});',
    explanation: "Resource-oriented routes use standard HTTP methods and return structured JSON responses.",
    jobCount: 8,
  },
  {
    name: "CI/CD",
    level: "Preferred",
    status: "Partial",
    file: ".github/workflows/checks.yml (L8)",
    code: "jobs:\n  test:\n    steps:\n      - run: pnpm test\n      - run: pnpm lint",
    explanation: "Automated test checks exist, but no deployment or release pipeline was configured.",
    jobCount: 3,
    gapAdvice: "Add a deploy or artifact build job triggered on git tag push.",
  },
];

export const TARGET_ROLES: string[] = [
  "Software Engineer",
  "Software Engineer Intern",
  "Junior Software Engineer",
  "Senior Software Engineer",
  "Staff Software Engineer",
  "Backend Developer",
  "Backend Engineer",
  "Frontend Developer",
  "Frontend Engineer",
  "Full Stack Engineer",
  "Full Stack Developer",
  "Web Developer",
  "API Engineer",
  "AI Engineer",
  "AI Engineer Intern",
  "Machine Learning Engineer",
  "Generative AI / LLM Engineer",
  "Deep Learning Engineer",
  "Computer Vision Engineer",
  "NLP Engineer",
  "Data Scientist",
  "Data Science Intern",
  "Data Engineer",
  "Data Analyst",
  "Business Intelligence (BI) Analyst",
  "MLOps Engineer",
  "AI Research Scientist",
  "DevOps Engineer",
  "Cloud Engineer",
  "Cloud Architect",
  "Site Reliability Engineer (SRE)",
  "Platform Engineer",
  "Infrastructure Engineer",
  "Kubernetes Administrator",
  "Database Administrator (DBA)",
  "Systems Administrator",
  "Mobile App Developer",
  "iOS Developer",
  "Android Developer",
  "React Native Developer",
  "Flutter Developer",
  "Systems Software Engineer",
  "Embedded Systems Engineer",
  "Firmware Engineer",
  "IoT Developer",
  "Rust Systems Developer",
  "C / C++ Developer",
  "Cybersecurity Engineer",
  "Information Security Analyst",
  "Application Security Engineer (AppSec)",
  "DevSecOps Engineer",
  "Penetration Tester / Ethical Hacker",
  "Security Operations (SOC) Analyst",
  "Cryptography Engineer",
  "QA Automation Engineer",
  "SDET (Software Development Engineer in Test)",
  "QA Test Engineer",
  "Performance & Load Test Engineer",
  "Game Developer",
  "Unity Developer",
  "Unreal Engine Developer",
  "3D Graphics Programmer",
  "Blockchain Developer",
  "Smart Contract Engineer",
  "Web3 Full Stack Developer",
  "Solutions Architect",
  "Enterprise Architect",
  "Technical Product Manager",
  "Engineering Manager",
  "Developer Relations / DevRel",
];
