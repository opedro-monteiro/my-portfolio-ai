import type { Metadata } from "next";
import { Header } from "@/components/header/Header";

export const metadata: Metadata = {
  title: "Blog · MonteiroDev",
};

/** Placeholder: intentionally empty until the blog has content. */
export default function BlogPage() {
  return (
    <div className="relative mx-auto flex w-full max-w-[1456px] flex-1 flex-col px-2">
      <div className="flex flex-1 flex-col border-x border-border bg-background print:border-none">
        <Header />
        <main className="flex-1" />
      </div>
    </div>
  );
}
