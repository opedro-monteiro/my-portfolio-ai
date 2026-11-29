import { Header } from "@/components/header/Header";

/** Same bordered column as the home page, so the blog reads as part of the site. */
export function BlogFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative mx-auto flex w-full max-w-[1456px] flex-1 flex-col px-2">
      <div className="flex flex-1 flex-col border-x border-border bg-background print:border-none">
        <Header />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
