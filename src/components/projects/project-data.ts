export type ProjectShot = {
  /** key under `Projects.shots` (alt text) */
  key: string;
  src: string;
};

export type StackItem = {
  name: string;
  /** skillicons tile in /public/icons; absent = text tile */
  icon?: string;
};

export type Project = {
  /** key under `Projects.items` */
  id: "smartvidros" | "lionx" | "rag" | "imgringo";
  stack: readonly StackItem[];
  /** empty = on-brand placeholder visual */
  shots: readonly ProjectShot[];
  /** when present, the card can open it in an iframe modal */
  deployUrl?: string;
  /** public source repo; shown when there is no live deploy */
  repoUrl?: string;
};

const react = { name: "React", icon: "/icons/react.svg" };
const next = { name: "Next.js", icon: "/icons/nextjs.svg" };
const node = { name: "Node.js", icon: "/icons/nodejs.svg" };
const nest = { name: "NestJS", icon: "/icons/nestjs.svg" };
const ts = { name: "TypeScript", icon: "/icons/ts.svg" };
const tailwind = { name: "Tailwind CSS", icon: "/icons/tailwind.svg" };
const prisma = { name: "Prisma ORM", icon: "/icons/prisma.svg" };
const postgres = { name: "PostgreSQL", icon: "/icons/postgres.svg" };
const docker = { name: "Docker", icon: "/icons/docker.svg" };
const actions = { name: "CI/CD (GitHub Actions)", icon: "/icons/githubactions.svg" };
const vercel = { name: "Vercel", icon: "/icons/vercel.svg" };
const aws = { name: "AWS", icon: "/icons/aws.svg" };
const cloudflare = { name: "Cloudflare", icon: "/icons/cloudflare.svg" };
const pnpm = { name: "pnpm", icon: "/icons/pnpm.svg" };
const mongo = { name: "MongoDB", icon: "/icons/mongodb.svg" };
const langchain = { name: "LangChain", icon: "/icons/langchain.svg" };
const ollama = { name: "Ollama", icon: "/icons/ollama.svg" };
const neo4j = { name: "Neo4j", icon: "/icons/neo4j.svg" };
// Mark from simple-icons (CC0); tech-stack-icons has none
const openrouter = { name: "OpenRouter", icon: "/icons/openrouter.svg" };

const sv = (key: string): ProjectShot => ({
  key,
  src: `/projects/smartvidros/${key}.webp`,
});

const lx = (key: string, file: string): ProjectShot => ({
  key,
  src: `/projects/lionxpro/${file}.png`,
});

const rag = (key: string, file: string): ProjectShot => ({
  key,
  src: `/projects/myrag/${file}.png`,
});

const ig = (key: string, file: string): ProjectShot => ({
  key,
  src: `/projects/imgringo/${file}.webp`,
});

export const PROJECTS: readonly Project[] = [
  {
    id: "smartvidros",
    stack: [
      next,
      react,
      ts,
      tailwind,
      node,
      prisma,
      postgres,
      docker,
      actions,
      vercel,
    ],
    shots: [
      sv("landing"),
      sv("dashboard"),
      sv("quote"),
      sv("quotes"),
      sv("products"),
      sv("sales"),
      sv("login"),
    ],
    deployUrl: "https://smartvidros.framer.ai",
  },
  {
    id: "lionx",
    stack: [next, react, nest, ts, mongo, prisma, docker, aws],
    shots: [
      lx("lxLogin", "login-page"),
      lx("lxDashboard", "dashboard"),
      lx("lxEmptyDashboard", "empty-dashboard"),
      lx("lxProjectManager", "project-manager"),
      lx("lxEnterprise", "view-enterprise"),
      lx("lxRender3d", "render-3d-model"),
      lx("lxAi", "IA-analyze"),
      lx("lxMetadata", "automation-for-read-3d-metadata"),
      lx("lxInfra", "infra"),
      lx("lxBackFolders", "back-end-folders-organization"),
      lx("lxFrontFolders", "front-end-folders-organization"),
    ],
    repoUrl: "https://github.com/opedro-monteiro/backend-lion",
  },
  {
    id: "rag",
    stack: [ts, node, react, langchain, ollama, openrouter, neo4j, cloudflare, pnpm],
    shots: [
      rag("ragHome", "home"),
      rag("ragChat", "chat"),
      rag("ragGithub", "github-profile"),
      rag("ragTools", "tools"),
      rag("ragDashboard", "dashboard"),
    ],
    repoUrl: "https://github.com/opedro-monteiro/my-profile-rag",
  },
  {
    id: "imgringo",
    stack: [next, react, ts, tailwind, prisma, postgres, vercel, { name: "PWA" }],
    shots: [
      ig("igLanding", "landing"),
      ig("igOnboarding", "onboarding"),
      ig("igPath", "path"),
      ig("igLesson", "lesson"),
      ig("igFeedback", "feedback"),
    ],
    deployUrl: "https://imgringo.dev",
  },
];
