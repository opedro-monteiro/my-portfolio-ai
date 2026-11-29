import { tool } from "ai";
import { z } from "zod";
import { CHAT_PROJECTS, MAX_QUESTION_LENGTH, type ChatContext } from "./chat-limits";
import {
  EXPERIENCE_IDS,
  SKILL_DOMAINS,
  getContactCard,
  getExperienceCard,
  getProjectCard,
  getSkillsCard,
} from "./chat-ui-data";
import { findRelevantContent } from "./embedding";

// The visitor sees the card; the model only needs to know what it shows
const shown = (what: string, facts: unknown) => ({
  type: "text" as const,
  value: `A ${what} card is now visible to the visitor. Do not repeat its contents; add at most two sentences of context. Facts in the card: ${JSON.stringify(facts)}`,
});

export function createChatTools({ locale }: ChatContext) {
  return {
    getInformation: tool({
      description:
        "Search Pedro's resume, LinkedIn profile and project notes. Returns the most relevant passages.",
      inputSchema: z.object({
        question: z
          .string()
          .max(MAX_QUESTION_LENGTH)
          .describe("A search query about Pedro, rewritten to be self-contained"),
      }),
      // A database failure becomes a normal tool result, so the model can
      // still answer "I don't know" instead of the stream breaking
      execute: async ({ question }) =>
        findRelevantContent(question).catch((error: unknown) => {
          console.error("[chat] knowledge base search failed", error);
          return { error: "The knowledge base is unavailable right now." };
        }),
    }),

    showProject: tool({
      description:
        "Show a visual card of one of Pedro's portfolio projects, with screenshots, stack and links. Use when the visitor asks about a specific project or wants to see his work.",
      inputSchema: z.object({ projectId: z.enum(CHAT_PROJECTS) }),
      execute: async ({ projectId }) => getProjectCard(projectId, locale),
      toModelOutput: ({ output }) =>
        shown("project", {
          name: output.name,
          kind: output.kind,
          summary: output.summary,
          role: output.role,
          stack: output.stack.map((s) => s.name),
          images: output.shots.filter((s) => s.caption).map((s) => `${s.alt}: ${s.caption}`),
          live: output.deployUrl,
          code: output.repoUrl,
        }),
    }),

    showSkills: tool({
      description:
        "Show Pedro's technologies grouped by area, each with where he used it. Use for questions about skills, stack or tools.",
      inputSchema: z.object({
        domains: z
          .array(z.enum(SKILL_DOMAINS))
          .min(1)
          .max(3)
          .describe("ai: applied AI, agentic: AI coding agents, frontend, backend, auth: auth and payments, data: databases, infra: cloud and observability, quality: testing"),
      }),
      execute: async ({ domains }) => getSkillsCard(domains, locale),
      toModelOutput: ({ output }) =>
        shown("skills", output.groups.map((g) => ({ area: g.title, techs: g.techs.map((t) => `${t.name} (${t.usedIn.join(", ")})`) }))),
    }),

    showExperience: tool({
      description:
        "Show a timeline of Pedro's jobs and education. Use for questions about his career, current job, past roles or studies.",
      inputSchema: z.object({
        kind: z.enum(["all", "work", "education"]).default("all"),
        ids: z
          .array(z.enum(EXPERIENCE_IDS))
          .max(4)
          .optional()
          .describe("Only these entries. kpit: current job, sinka, memora, cnpq: Lion X research, sefaz: Secretaria da Economia, freelance, postgrad: AI engineering postgrad, puc: bachelor's degree, efg: technical school"),
      }),
      execute: async (filter) => getExperienceCard(filter, locale),
      toModelOutput: ({ output }) =>
        shown("experience", output.items.map((i) => `${i.title} · ${i.org} · ${i.period}`)),
    }),

    showContact: tool({
      description:
        "Show Pedro's contact channels (email, LinkedIn, GitHub) and resume download. Use when the visitor wants to hire, contact or work with Pedro, or asks about availability or pricing.",
      inputSchema: z.object({}),
      execute: async () => getContactCard(locale),
      toModelOutput: () => shown("contact", "email, LinkedIn, GitHub and resume download"),
    }),
  };
}

export type ChatTools = ReturnType<typeof createChatTools>;
