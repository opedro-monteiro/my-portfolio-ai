import type { PostStatus } from "./blog-data";

export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
export const LABEL =
  "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em] text-muted-foreground";

export const pad = (n: number) => String(n).padStart(2, "0");

export function ArrowUpRightIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function ArrowLeftIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 12H5M11 18l-6-6 6-6" />
    </svg>
  );
}

/** Text label always present: status never relies on the dot colour alone. */
export function StatusBadge({ status, label }: { status: PostStatus; label: string }) {
  const dot = status === "published" ? "bg-emerald-400" : "bg-primary";

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-foreground/80">
      <span aria-hidden className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
