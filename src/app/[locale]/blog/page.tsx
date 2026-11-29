import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BlogFrame } from "@/components/blog/BlogFrame";
import { BlogList } from "@/components/blog/BlogList";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Blog");
  return { title: `${t("title")} · MonteiroDev`, description: t("intro") };
}

export default function BlogPage() {
  return (
    <BlogFrame>
      <BlogList />
    </BlogFrame>
  );
}
