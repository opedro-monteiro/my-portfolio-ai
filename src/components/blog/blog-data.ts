/*
 * Blog posts. Copy (title, summary, tags) lives in messages under
 * Blog.posts.<slug>; this file only holds the structure and order.
 * A post without a body renders the "in progress" state.
 */

export const POST_SLUGS = ["how-i-use-ai", "archbim-architecture", "personal-rag", "llm-temperature-logits-softmax-sampling"] as const;

export type PostSlug = (typeof POST_SLUGS)[number];

export type PostStatus = "published" | "draft";

export type Post = {
  slug: PostSlug;
  status: PostStatus;
  /** ISO date, only once published */
  publishedAt?: string;
  tags: readonly string[];
};

export const POSTS: readonly Post[] = [
  { slug: "how-i-use-ai", status: "published", tags: ["AI workflow", "Agents", "Claude Code"] },
  { slug: "archbim-architecture", status: "published", tags: ["Architecture", "BIM", "Autodesk APS", "AI"] },
  { slug: "personal-rag", status: "published", tags: ["RAG", "LangChain", "Neo4j", "Local LLM"] },
  {
    slug: "llm-temperature-logits-softmax-sampling",
    status: "published",
    publishedAt: "2026-12-14",
    tags: ["LLM", "Generative AI", "AI Engineering", "Machine Learning", "NLP"],
  },
];

export const isPostSlug = (value: string): value is PostSlug =>
  (POST_SLUGS as readonly string[]).includes(value);

export const getPost = (slug: PostSlug) => POSTS.find((p) => p.slug === slug);
