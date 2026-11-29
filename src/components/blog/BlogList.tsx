import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { POSTS, type Post } from "./blog-data";
import { ArrowUpRightIcon, FOCUS, LABEL, StatusBadge, pad } from "./shared";

function PostRow({ post, index }: { post: Post; index: number }) {
  const t = useTranslations("Blog");
  const titleId = `post-${post.slug}`;

  return (
    <li className="border-b border-border last:border-b-0">
      <article aria-labelledby={titleId}>
        <Link
          href={`/blog/${post.slug}`}
          className={`group grid gap-x-10 gap-y-4 px-[18px] py-9 transition-colors hover:bg-foreground/[0.025] sm:px-11 md:grid-cols-[88px_minmax(0,1fr)_auto] md:py-12 ${FOCUS} focus-visible:-outline-offset-2`}
        >
          <span
            aria-hidden
            className="font-sans text-[2.5rem] font-bold leading-none tracking-[-0.05em] text-foreground/15 transition-colors group-hover:text-primary-text md:text-[3.25rem]"
          >
            {pad(index + 1)}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={post.status} label={t(`status.${post.status}`)} />
              <p className={LABEL}>{post.tags.join(" · ")}</p>
            </div>
            <h2
              id={titleId}
              className="mt-4 max-w-[28ch] font-sans text-[1.7rem] font-bold leading-[1.1] tracking-[-0.03em] text-balance sm:text-[2.1rem]"
            >
              {t(`posts.${post.slug}.title`)}
            </h2>
            <p className="mt-3 max-w-[62ch] text-[15.5px] leading-[1.55] text-pretty text-body">
              {t(`posts.${post.slug}.summary`)}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 self-end text-[13.5px] font-medium text-muted-foreground transition-colors group-hover:text-foreground md:self-start md:pt-1">
            {t("read")}
            <ArrowUpRightIcon />
          </span>
        </Link>
      </article>
    </li>
  );
}

export function BlogList() {
  const t = useTranslations("Blog");

  return (
    <>
      <section
        aria-labelledby="blog-title"
        className="border-b border-border px-[18px] pb-12 pt-16 sm:px-11 md:pb-16 md:pt-24"
      >
        <p className={`${LABEL} mb-3 text-foreground/65`}>{t("eyebrow")}</p>
        <h1
          id="blog-title"
          className="max-w-[18ch] font-sans text-[2.6rem] font-bold leading-[1.02] tracking-[-0.04em] text-balance sm:text-[3.4rem] md:text-[4.2rem]"
        >
          {t("title")}
        </h1>
        <p className="mt-5 max-w-[56ch] text-[16px] leading-[1.55] text-pretty text-body">
          {t("intro")}
        </p>
      </section>

      <section aria-label={t("listLabel")}>
        <ol>
          {POSTS.map((post, i) => (
            <PostRow key={post.slug} post={post} index={i} />
          ))}
        </ol>
      </section>
    </>
  );
}
