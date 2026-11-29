import Image from "next/image";
import type { ReactNode } from "react";
import type { ChatIcon } from "@/lib/ai/chat-ui-data";

export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
export const LABEL =
  "font-mono text-[10.5px] font-medium uppercase leading-[1.4] tracking-[0.14em] text-muted-foreground";
export const CARD = "chat-in overflow-hidden rounded-[14px] border border-border bg-secondary/40";
export const LINK_BUTTON = `inline-flex h-9 items-center gap-1.5 rounded-[9px] px-3 text-[13px] font-medium transition ${FOCUS}`;

/** Children rise in one after the other */
export const stagger = (i: number) => ({ animationDelay: `${60 + i * 45}ms` });

export function ArrowUpRightIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/** skillicons tile, or the tech-stack-icons logo swapped by theme */
export function TechIcon({ icon, size = 20 }: { icon?: ChatIcon; size?: number }) {
  if (!icon) return null;

  if ("tile" in icon)
    return <Image src={icon.tile} alt="" width={size} height={size} className="shrink-0 rounded-[5px]" />;

  return (
    <span aria-hidden className="relative shrink-0" style={{ width: size, height: size }}>
      <Image src={icon.dark} alt="" fill sizes={`${size}px`} className="object-contain [:root[data-theme=light]_&]:hidden" />
      <Image src={icon.light} alt="" fill sizes={`${size}px`} className="hidden object-contain [:root[data-theme=light]_&]:block" />
    </span>
  );
}

export function CardSkeleton({ label }: { label: string }) {
  return (
    <div className={`${CARD} p-4`} aria-busy>
      <p className={`${LABEL} flex items-center gap-2`}>
        <span aria-hidden className="chat-dot size-1.5 rounded-full bg-muted-foreground" />
        {label}
      </p>
      <div aria-hidden className="mt-3 space-y-2">
        <div className="chat-shimmer h-24 rounded-[10px]" />
        <div className="chat-shimmer h-3 w-2/3 rounded" />
        <div className="chat-shimmer h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}

export function CardHeader({ eyebrow, children }: { eyebrow: string; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
      <p className={LABEL}>{eyebrow}</p>
      {children}
    </div>
  );
}
