import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { BlogFrame } from "@/components/blog/BlogFrame";
import { BlogPost } from "@/components/blog/BlogPost";
import { getPostHtml } from "@/lib/content/blog-posts";
import { POST_SLUGS, getPost, isPostSlug } from "@/components/blog/blog-data";
import { localeAlternates } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return POST_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isPostSlug(slug)) return {};

  const t = await getTranslations("Blog");
  return {
    title: `${t(`posts.${slug}.title`)} · MonteiroDev`,
    description: t(`posts.${slug}.summary`),
    alternates: localeAlternates(locale, `/blog/${slug}`),
  };
}

export default async function BlogPostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  const post = isPostSlug(slug) ? getPost(slug) : undefined;
  if (!post) notFound();

  const html = await getPostHtml(post.slug, locale);

  return (
    <BlogFrame>
      <BlogPost post={post} html={html} />
    </BlogFrame>
  );
}
