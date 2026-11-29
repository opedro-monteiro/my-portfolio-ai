import { access, readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import { CHAT_PROJECTS, type ChatProjectId } from "../ai/chat-limits";

/*
 * Project notes live in content/projects/<id>.md: YAML frontmatter with the
 * project's properties and media, then one "## <Project> — <topic>" section
 * per topic. The seed turns them into chunks; the chat cards read the media.
 */

export const NOTES_DIR = path.join(process.cwd(), "content/projects");

const filled = (value: unknown) =>
  typeof value === "string" && value.trim() !== "" && !/^TODO\b/.test(value.trim());

/** "TODO" and empty values count as not filled in */
const optionalText = z
  .unknown()
  .transform((v) => (filled(v) ? String(v).trim() : undefined))
  .optional();

// Local files only: they are served from public/ and pass through next/image
const mediaSchema = z.object({
  src: z
    .string()
    .regex(/^\/[\w\-./]+\.(png|jpe?g|webp|avif|gif|svg)$/i, "use a path under public/, like /projects/x/diagram.png")
    .refine((src) => !src.includes(".."), "must not leave public/"),
  alt: z.string().trim().min(1),
  caption: optionalText,
});

const frontmatterSchema = z.object({
  project: z.enum(CHAT_PROJECTS),
  name: z.string().trim().min(1),
  kind: optionalText,
  status: optionalText,
  period: optionalText,
  role: optionalText,
  team: optionalText,
  url: optionalText,
  repo: optionalText,
  stack: z
    .array(z.unknown())
    .optional()
    .transform((list) => list?.filter(filled).map(String) ?? []),
  confidential: z.boolean().default(false),
  media: z.array(mediaSchema).default([]),
});

export type ProjectMedia = z.infer<typeof mediaSchema>;
export type ProjectFacts = z.infer<typeof frontmatterSchema>;
export type ProjectNote = ProjectFacts & { sections: { title: string; text: string }[] };

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

// Questions are HTML comments, unanswered fields say TODO. Neither is a fact
function clean(body: string): string {
  return body
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^\*\*[^\n]+\*\*\s*\n+\s*TODO\s*$/gm, "") // FAQ question left unanswered
    .replace(/^\s*TODO\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function parseProjectNote(raw: string, file = "note"): ProjectNote {
  const match = raw.match(FRONTMATTER);
  if (!match) throw new Error(`${file}: missing YAML frontmatter`);

  let data: unknown;
  try {
    data = parse(match[1]);
  } catch (error) {
    throw new Error(`${file}: invalid YAML frontmatter. ${(error as Error).message.split("\n")[0]}`);
  }

  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success)
    throw new Error(`${file}: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);

  const sections = clean(raw.slice(match[0].length))
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const [title, ...rest] = block.split("\n");
      return { title: title.trim(), text: rest.join("\n").trim() };
    })
    .filter((s) => s.text);

  return { ...parsed.data, sections };
}

export async function loadProjectNotes(dir = NOTES_DIR): Promise<ProjectNote[]> {
  const files = (await readdir(dir)).filter((f) => f.endsWith(".md")).sort();
  return Promise.all(
    files.map(async (f) => parseProjectNote(await readFile(path.join(dir, f), "utf8"), f)),
  );
}

let cache: Promise<Map<ChatProjectId, ProjectMedia[]>> | undefined;

/** Media for the project card. A missing or broken note just means no extra images */
export async function getProjectMedia(id: ChatProjectId): Promise<ProjectMedia[]> {
  // Re-read on every call in development so edits show up without a restart
  if (!cache || process.env.NODE_ENV === "development")
    cache = loadProjectNotes()
      .then((notes) => new Map(notes.map((n) => [n.project, n.media])))
      .catch((error: unknown) => {
        console.error("[chat] could not read project notes", error);
        cache = undefined;
        return new Map();
      });

  return keepExisting((await cache).get(id) ?? []);
}

const PUBLIC_DIR = path.join(process.cwd(), "public");

// Locally a typo in src would show a broken image, so it is dropped here. On
// Vercel public/ is served by the CDN and is not on the function's disk, so
// the check is skipped there (the seed already warned about missing files)
async function keepExisting(media: ProjectMedia[]): Promise<ProjectMedia[]> {
  const hasPublic = await access(PUBLIC_DIR).then(() => true, () => false);
  if (!hasPublic) return media;

  const found = await Promise.all(
    media.map((m) => access(path.join(PUBLIC_DIR, m.src)).then(() => true, () => false)),
  );
  return media.filter((_, i) => found[i]);
}
