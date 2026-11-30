import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Post } from "./blog-data";
import { ArrowLeftIcon, FOCUS, LABEL, StatusBadge } from "./shared";
import { WorkflowDiagram } from "./WorkflowDiagram";

/** Figures that open a post, above its body. */
const POST_FIGURES: Partial<Record<Post["slug"], () => React.ReactNode>> = {
  "how-i-use-ai": WorkflowDiagram,
};

function EmptyBody() {
  const t = useTranslations("Blog");

  return (
    <div className="rounded-2xl border border-dashed border-border px-6 py-14 text-center sm:px-10">
      <p className={LABEL}>{t("empty.eyebrow")}</p>
      <p className="mx-auto mt-3 max-w-[44ch] text-[15.5px] leading-[1.55] text-pretty text-body">
        {t("empty.text")}
      </p>
      <Link
        href="/blog"
        className={`mt-6 inline-flex h-10 items-center gap-2 rounded-[10px] border border-foreground/20 px-4 text-[13.5px] font-medium transition-colors hover:border-foreground/40 hover:bg-secondary ${FOCUS}`}
      >
        <ArrowLeftIcon />
        {t("back")}
      </Link>
    </div>
  );
}

export function BlogPost({ post, html }: { post: Post; html: string | null }) {
  const t = useTranslations("Blog");
  const Figure = POST_FIGURES[post.slug];

  return (
    <article aria-labelledby="post-title">
      <header className="border-b border-border px-[18px] pb-12 pt-10 sm:px-11 md:pb-16 md:pt-14">
        <Link
          href="/blog"
          className={`inline-flex items-center gap-1.5 rounded-[6px] text-[13px] text-muted-foreground transition-colors hover:text-foreground ${FOCUS}`}
        >
          <ArrowLeftIcon />
          {t("back")}
        </Link>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <StatusBadge status={post.status} label={t(`status.${post.status}`)} />
          <p className={LABEL}>{post.tags.join(" · ")}</p>
        </div>
        <h1
          id="post-title"
          className="mt-5 max-w-[22ch] font-sans text-[2.4rem] font-bold leading-[1.04] tracking-[-0.04em] text-balance sm:text-[3.2rem] md:text-[3.8rem]"
        >
          {t(`posts.${post.slug}.title`)}
        </h1>
        <p className="mt-5 max-w-[60ch] text-[17px] leading-[1.55] text-pretty text-body">
          {t(`posts.${post.slug}.summary`)}
        </p>
      </header>

      <div className="mx-auto w-full max-w-[760px] px-[18px] py-14 sm:px-11 md:py-20">
        {html && Figure && <Figure />}
        {html ? (
          // Trusted: rendered at build time from content/blog, written by Pedro
          <div className="blog-prose" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <EmptyBody />
        )}
      </div>
    </article>
  );
}
