import en from "../../../messages/en.json";
import ptBr from "../../../messages/pt-br.json";
import { PROJECTS } from "@/components/projects/project-data";
import { MILESTONES } from "@/components/experience/experience-data";
import { DOMAINS, SOURCES, orderedSources, type Domain } from "@/components/skills/skills-data";
import { getProjectMedia } from "@/lib/content/project-notes";
import type { ChatLocale, ChatProjectId } from "./chat-limits";

/*
 * Data behind the generative UI cards. The model only picks ids from fixed
 * lists; every text, link and image comes from the site's own content, so a
 * card can never show something the portfolio does not say.
 */

const MESSAGES = { en, "pt-br": ptBr } as const;

export const SKILL_DOMAINS = ["ai", "agentic", "frontend", "backend", "auth", "data", "infra", "quality"] as const satisfies readonly Domain["id"][];
export const EXPERIENCE_IDS = MILESTONES.map((m) => m.id) as [Milestone, ...Milestone[]];
type Milestone = (typeof MILESTONES)[number]["id"];

/** skillicons.dev tiles in /public/icons, keyed by tech name */
const SKILLICONS: Record<string, string> = {
  React: "react",
  "React Native": "react",
  "Next.js": "nextjs",
  TypeScript: "ts",
  "Tailwind CSS": "tailwind",
  Vite: "vite",
  Angular: "angular",
  "Node.js": "nodejs",
  NestJS: "nestjs",
  "Spring Boot": "spring",
  PostgreSQL: "postgres",
  "Prisma ORM": "prisma",
  MongoDB: "mongodb",
  Firebase: "firebase",
  Docker: "docker",
  AWS: "aws",
  Vercel: "vercel",
  "GitHub Actions": "githubactions",
  "CI/CD (GitHub Actions)": "githubactions",
  Cloudflare: "cloudflare",
  pnpm: "pnpm",
  Sentry: "sentry",
  Vitest: "vitest",
  Jest: "jest",
  Cypress: "cypress",
  Python: "py",
};

/**
 * Prefers the skillicons tile; falls back to the tech-stack-icons logo
 * (dark and light artwork) the Skills section already ships.
 */
export type ChatIcon = { tile: string } | { dark: string; light: string };

function iconFor(name: string, stackIcon?: string): ChatIcon | undefined {
  const tile = SKILLICONS[name];
  if (tile) return { tile: `/icons/${tile}.svg` };
  if (stackIcon) return { dark: `/icons/stack/${stackIcon}-dark.svg`, light: `/icons/stack/${stackIcon}-light.svg` };
  return undefined;
}

// ---------- Project ----------

export type ProjectCardData = {
  id: ChatProjectId;
  name: string;
  kind: string;
  summary: string;
  role: string;
  stack: { name: string; icon?: ChatIcon }[];
  /** curated media from the project note first, then the portfolio screenshots */
  shots: { src: string; alt: string; caption?: string }[];
  deployUrl?: string;
  repoUrl?: string;
};

const MAX_SHOTS = 6;

export async function getProjectCard(id: ChatProjectId, locale: ChatLocale): Promise<ProjectCardData> {
  const t = MESSAGES[locale].Projects;
  const item = t.items[id];
  const project = PROJECTS.find((p) => p.id === id)!;
  const shots = t.shots as Record<string, string>;
  const media = await getProjectMedia(id);

  return {
    id,
    name: item.name,
    kind: item.kind,
    summary: item.context,
    role: item.role,
    stack: project.stack.map((s) => ({ name: s.name, icon: iconFor(s.name) })),
    shots: [
      ...media.map((m) => ({ src: m.src, alt: m.alt, caption: m.caption })),
      ...project.shots.map((s) => ({ src: s.src, alt: shots[s.key] ?? item.name })),
    ].slice(0, MAX_SHOTS),
    deployUrl: project.deployUrl,
    repoUrl: project.repoUrl,
  };
}

// ---------- Skills ----------

// "KPIT" next to "KPIT · Component library" says the same thing twice
const dedupe = (names: string[]) =>
  names.filter((name) => !names.some((other) => other !== name && other.startsWith(`${name} ·`)));

export type SkillsCardData = {
  groups: {
    id: Domain["id"];
    title: string;
    techs: { name: string; icon?: ChatIcon; usedIn: string[] }[];
  }[];
};

export function getSkillsCard(ids: readonly Domain["id"][], locale: ChatLocale): SkillsCardData {
  const t = MESSAGES[locale].Skills;
  const sourceNames = t.sources as Record<string, string>;

  return {
    groups: DOMAINS.filter((d) => ids.includes(d.id)).map((domain) => ({
      id: domain.id,
      title: t.domains[domain.id],
      techs: domain.techs.map((tech) => ({
        name: tech.name,
        icon: iconFor(tech.name, tech.icon),
        usedIn: dedupe(
          orderedSources(tech).map((s) => {
            const source = SOURCES[s];
            return "name" in source ? source.name : (sourceNames[s] ?? s);
          }),
        ).slice(0, 3),
      })),
    })),
  };
}

// ---------- Experience ----------

export type ExperienceCardData = {
  nowLabel: string;
  items: {
    id: Milestone;
    year: string;
    kind: "education" | "work";
    kindLabel: string;
    title: string;
    org: string;
    period: string;
    type: string;
    current: boolean;
    highlights: { title: string; metric?: string }[];
  }[];
};

type ExperienceItem = {
  type: string;
  title: string;
  org: string;
  period: string;
  branches: Record<string, { title: string; detail?: string; metric?: string }>;
};

export function getExperienceCard(
  filter: { kind: "all" | "work" | "education"; ids?: readonly Milestone[] },
  locale: ChatLocale,
): ExperienceCardData {
  const t = MESSAGES[locale].Experience;
  const items = t.items as Record<Milestone, ExperienceItem>;

  return {
    nowLabel: t.now,
    // Newest first: the timeline in a chat reads from the present backwards
    items: MILESTONES.filter((m) => (filter.ids?.length ? filter.ids.includes(m.id) : true))
      .filter((m) => filter.kind === "all" || m.kind === filter.kind)
      .toReversed()
      .map((m) => {
        const item = items[m.id];
        return {
          id: m.id,
          year: m.year,
          kind: m.kind,
          kindLabel: t.kinds[m.kind],
          title: item.title,
          org: item.org,
          period: item.period,
          type: item.type,
          current: Boolean(m.current),
          highlights: m.branches.slice(0, 3).map((b) => ({
            title: item.branches[b.id]?.title ?? b.id,
            metric: item.branches[b.id]?.metric,
          })),
        };
      }),
  };
}

// ---------- Contact ----------

export const CONTACT_EMAIL = "pedro.oliveira@monteirodev.com";

export type ContactCardData = {
  channels: { id: "email" | "linkedin" | "github"; label: string; handle: string; href: string; icon: string }[];
  resumeUrl: string;
};

export function getContactCard(locale: ChatLocale): ContactCardData {
  const t = MESSAGES[locale].Contact.channels;

  return {
    channels: [
      { id: "email", label: t.email, handle: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}`, icon: "/icons/gmail.svg" },
      { id: "linkedin", label: t.linkedin, handle: "in/opedro-monteiro", href: "https://www.linkedin.com/in/opedro-monteiro", icon: "/icons/linkedin.svg" },
      { id: "github", label: t.github, handle: "@opedro-monteiro", href: "https://github.com/opedro-monteiro", icon: "/icons/github.svg" },
    ],
    resumeUrl: "/AI-Applied-resume.pdf",
  };
}
