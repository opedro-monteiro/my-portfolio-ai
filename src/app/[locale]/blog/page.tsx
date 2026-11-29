import type { Metadata } from "next";
import * as rootParams from "next/root-params";
import { getTranslations } from "next-intl/server";
import { BlogFrame } from "@/components/blog/BlogFrame";
import { BlogList } from "@/components/blog/BlogList";
import { localeAlternates } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Blog");
  return {
    title: `${t("title")} · MonteiroDev`,
    description: t("intro"),
    alternates: localeAlternates(await rootParams.locale(), "/blog"),
  };
}

export default function BlogPage() {
  return (
    <BlogFrame>
      <BlogList />
    </BlogFrame>
  );
}
