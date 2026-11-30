import { readFile } from "node:fs/promises";
import path from "node:path";
import { marked } from "marked";
import type { PostSlug } from "@/components/blog/blog-data";

/*
 * Post bodies live in content/blog/<slug>.<locale>.md. Files are written by
 * Pedro and read at build time, so the rendered HTML is trusted.
 */

const BLOG_DIR = path.join(process.cwd(), "content/blog");

/** Rendered HTML, or null when the post has no body in this locale yet. */
export async function getPostHtml(slug: PostSlug, locale: string): Promise<string | null> {
  const file = path.join(BLOG_DIR, `${slug}.${locale}.md`);

  try {
    const source = await readFile(file, "utf8");
    if (source.trim() === "") return null;
    return await marked.parse(source, { gfm: true });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
