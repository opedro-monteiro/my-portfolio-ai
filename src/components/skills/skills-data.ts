import type { IconName } from "tech-stack-icons";

/**
 * Where each technology was actually used. Only sources with evidence
 * (a job, a live product or a repo) are listed.
 */
export type SourceKind = "routine" | "experience" | "product" | "repo" | "challenge";

export type Source = {
  /** proper name; when absent the name comes from `Skills.sources.<id>` */
  name?: string;
  kind: SourceKind;
  href?: string;
  /** closed-source: shown with a "private" badge */
  private?: boolean;
};

const GITHUB = "https://github.com/opedro-monteiro";

export const SOURCES = {
  kpit: { name: "KPIT", kind: "experience" },
  kpitDs: { kind: "experience" },
  sinka: { name: "Sinka", kind: "experience" },
  memora: { name: "Memora", kind: "experience" },
  lionx: { name: "Lion X Pro · CNPq", kind: "experience", href: `${GITHUB}/backend-lion` },
  economia: { name: "Secretaria da Economia", kind: "experience", href: `${GITHUB}/Economia-app-py` },
  smartvidros: { name: "SmartVidros", kind: "product", href: "https://smartvidros.framer.ai", private: true },
  imgringo: { name: "imgringo.dev", kind: "product", href: "https://imgringo.dev", private: true },
  donlipe: {
    name: "Cardápio Don Lipe · Freelance",
    kind: "product",
    href: "https://donlipepizzaria.vercel.app",
    private: true,
  },
  myrag: { name: "My RAG Profile", kind: "repo", href: `${GITHUB}/my-profile-rag` },
  artmidia: { name: "Artmidia AI", kind: "repo", href: `${GITHUB}/artmidia-web-ai` },
  archbim: { name: "Arch.BIM", kind: "repo", href: `${GITHUB}/arch.bim` },
  myskills: { name: "my-skills", kind: "repo", href: `${GITHUB}/my-skills` },
  puxatime: { name: "Puxa Time · App", kind: "repo", href: `${GITHUB}/puxa-time` },
  codeleap: { name: "CodeLeap · Blog com IA", kind: "challenge", href: `${GITHUB}/codeleap-challenge` },
  nexly: { name: "Nexly · Campanhas", kind: "challenge", href: `${GITHUB}/nexly-project` },
  biox: { name: "BIOX · API DDD", kind: "challenge", href: `${GITHUB}/biox-api` },
  portfolio: { kind: "repo", href: `${GITHUB}/my-portfolio-ai` },
  routine: { kind: "routine" },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof SOURCES;

export type Tech = {
  name: string;
  /** tech-stack-icons name; absent = text chip */
  icon?: IconName;
  sources: readonly SourceId[];
};

export type Domain = {
  /** key under `Skills.domains` */
  id: "ai" | "agentic" | "frontend" | "backend" | "auth" | "data" | "infra" | "quality";
  techs: readonly Tech[];
};

export const DOMAINS: readonly Domain[] = [
  {
    id: "ai",
    techs: [
      { name: "LangGraph", icon: "langgraph", sources: ["kpit", "myrag"] },
      { name: "LangChain", icon: "langchain", sources: ["kpit", "myrag"] },
      { name: "Vercel AI SDK", icon: "vercel", sources: ["artmidia", "codeleap"] },
      { name: "RAG", sources: ["myrag", "artmidia"] },
      { name: "Tool calling", sources: ["kpit", "myrag", "artmidia"] },
      { name: "MCP", sources: ["artmidia"] },
      { name: "OpenAI API", icon: "openai", sources: ["lionx", "myrag"] },
      { name: "OpenRouter", sources: ["myrag", "artmidia"] },
      { name: "Gemini", icon: "gemini", sources: ["artmidia"] },
      { name: "Ollama", icon: "ollama", sources: ["myrag"] },
      { name: "Python", icon: "python", sources: ["kpit", "economia"] },
    ],
  },
  {
    id: "agentic",
    techs: [
      { name: "Claude Code", icon: "claude", sources: ["routine", "smartvidros", "imgringo", "donlipe", "myrag", "artmidia"] },
      { name: "Codex", icon: "openai", sources: ["routine", "imgringo"] },
      { name: "Cursor", icon: "cursor", sources: ["routine", "smartvidros", "artmidia"] },
      { name: "Copilot CLI", icon: "copilotgithub", sources: ["routine"] },
      { name: "My Agent Skills", sources: ["myskills", "imgringo", "donlipe", "portfolio"] },
    ],
  },
  {
    id: "frontend",
    techs: [
      { name: "React", icon: "react", sources: ["kpit", "kpitDs", "sinka", "memora", "smartvidros", "imgringo", "myrag"] },
      { name: "Next.js", icon: "nextjs2", sources: ["sinka", "smartvidros", "imgringo", "donlipe", "artmidia", "nexly"] },
      { name: "TypeScript", icon: "typescript", sources: ["kpit", "sinka", "memora", "smartvidros", "imgringo", "myrag"] },
      { name: "Vite", icon: "vitejs", sources: ["kpit", "myrag"] },
      { name: "TanStack Query", icon: "reactquery", sources: ["kpit", "sinka", "smartvidros", "imgringo", "donlipe", "artmidia"] },
      { name: "Zustand", icon: "zustand", sources: ["kpit", "smartvidros", "imgringo", "donlipe"] },
      { name: "Base UI", icon: "baseui", sources: ["kpitDs", "imgringo", "donlipe", "artmidia", "codeleap"] },
      { name: "Design System", sources: ["kpitDs"] },
      { name: "Tailwind CSS", icon: "tailwindcss", sources: ["sinka", "smartvidros", "imgringo", "donlipe", "artmidia", "myrag"] },
      { name: "React Native", icon: "reactnative", sources: ["memora", "puxatime"] },
      { name: "Angular", icon: "angular", sources: ["memora"] },
    ],
  },
  {
    id: "backend",
    techs: [
      { name: "Node.js", icon: "nodejs", sources: ["lionx", "smartvidros", "imgringo", "donlipe", "myrag", "nexly"] },
      { name: "NestJS", icon: "nestjs", sources: ["lionx", "archbim", "biox"] },
      { name: "Fastify", icon: "fastify", sources: ["myrag", "nexly"] },
      { name: "Spring Boot", icon: "spring", sources: ["memora"] },
      { name: "REST APIs", sources: ["kpit", "sinka", "memora", "lionx", "smartvidros", "biox"] },
    ],
  },
  {
    id: "auth",
    techs: [
      { name: "Better Auth", sources: ["imgringo", "donlipe"] },
      { name: "NextAuth", sources: ["smartvidros"] },
      { name: "Mercado Pago", sources: ["donlipe"] },
      { name: "AbacatePay", sources: ["smartvidros"] },
      { name: "Stripe", icon: "stripe", sources: ["smartvidros"] },
    ],
  },
  {
    id: "data",
    techs: [
      { name: "PostgreSQL", icon: "postgresql", sources: ["smartvidros", "imgringo", "donlipe", "nexly"] },
      { name: "Prisma ORM", icon: "prisma", sources: ["smartvidros", "imgringo", "donlipe", "nexly"] },
      { name: "MongoDB", icon: "mongodb", sources: ["lionx"] },
      { name: "Neo4j", icon: "neo4j", sources: ["myrag"] },
      { name: "Firebase", icon: "firebase", sources: ["artmidia", "codeleap"] },
    ],
  },
  {
    id: "infra",
    techs: [
      { name: "Docker", icon: "docker", sources: ["lionx", "smartvidros", "imgringo", "donlipe", "myrag", "nexly"] },
      { name: "AWS", icon: "aws", sources: ["archbim"] },
      { name: "Vercel", icon: "vercel", sources: ["smartvidros", "imgringo", "donlipe"] },
      { name: "GitHub Actions", icon: "github", sources: ["smartvidros", "imgringo", "donlipe", "biox"] },
      { name: "Sentry", icon: "sentry", sources: ["smartvidros", "imgringo", "donlipe"] },
      { name: "PostHog", icon: "posthog", sources: ["imgringo"] },
    ],
  },
  {
    id: "quality",
    techs: [
      { name: "Vitest", icon: "vitest", sources: ["kpit", "smartvidros", "imgringo", "donlipe"] },
      { name: "Playwright", icon: "playwright", sources: ["kpit", "imgringo", "donlipe"] },
      { name: "Jest", icon: "jest", sources: ["lionx", "biox"] },
      { name: "Cypress", icon: "cypress", sources: ["smartvidros"] },
      { name: "Storybook", icon: "storybook", sources: ["kpitDs"] },
    ],
  },
];

const KIND_ORDER: Record<SourceKind, number> = { routine: 0, experience: 1, product: 2, repo: 3, challenge: 4 };
export const MAX_SOURCES = 6;

/** Daily use first, then roles, live products, public repos and technical challenges. */
export const orderedSources = (tech: Tech): SourceId[] =>
  [...tech.sources]
    .sort((a, b) => KIND_ORDER[SOURCES[a].kind] - KIND_ORDER[SOURCES[b].kind])
    .slice(0, MAX_SOURCES);
