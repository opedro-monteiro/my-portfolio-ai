"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SOURCES, orderedSources, type SourceId, type Tech } from "./skills-data";

gsap.registerPlugin(useGSAP);

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const OPEN_DELAY = 120;
const CLOSE_DELAY = 150;
const POPOVER_W = 288;
const GUTTER = 18;

function ArrowUpRightIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

function SourceItem({ id }: { id: SourceId }) {
  const t = useTranslations("Skills");
  const source = SOURCES[id];
  const name = "name" in source ? source.name : t(`sources.${id}`);
  const badgeKey = "private" in source && source.private ? "private" : source.kind;
  const content = (
    <>
      <span className="min-w-0 flex-1 text-pretty text-[14px] leading-[1.3] text-foreground">{name}</span>
      <span className="shrink-0 rounded-[5px] border border-border px-1.5 py-0.5 font-mono text-[10px] uppercase leading-none tracking-[0.1em] text-muted-foreground">
        {t(`kinds.${badgeKey}`)}
      </span>
      {"href" in source && <ArrowUpRightIcon />}
    </>
  );

  if (!("href" in source))
    return <li className="flex items-center gap-2 px-3 py-2.5">{content}</li>;

  return (
    <li>
      <a
        href={source.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`group/src flex items-center gap-2 rounded-lg px-3 py-2.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-primary-text ${FOCUS}`}
      >
        {content}
      </a>
    </li>
  );
}

export function TechChip({
  tech,
  open,
  onOpenChange,
}: {
  tech: Tech;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const t = useTranslations("Skills");
  const id = useId();
  const wrap = useRef<HTMLLIElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pointer = useRef<string>("mouse");
  const [shift, setShift] = useState(0);
  const sources = orderedSources(tech);

  const schedule = (next: boolean, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onOpenChange(next), delay);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  // Keep the popover (even while hidden) inside the viewport, so it never widens the page.
  useEffect(() => {
    const measure = () => {
      if (!wrap.current) return;
      const vw = document.documentElement.clientWidth;
      const width = Math.min(POPOVER_W, vw - GUTTER * 2);
      const { left } = wrap.current.getBoundingClientRect();
      setShift(Math.min(0, vw - GUTTER - (left + width)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open]);

  // On touch, bring a popover that opened below the fold into view.
  useEffect(() => {
    if (!open || pointer.current === "mouse") return;
    const id = setTimeout(() => {
      const rect = popover.current?.getBoundingClientRect();
      if (rect && rect.bottom > window.innerHeight - GUTTER)
        window.scrollBy({ top: rect.bottom - window.innerHeight + GUTTER * 2, behavior: "smooth" });
    }, 60);
    return () => clearTimeout(id);
  }, [open]);

  // Close on outside press and on Escape (focus returns to the chip).
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) onOpenChange(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      onOpenChange(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  useGSAP(
    () => {
      const el = popover.current;
      if (!el) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (open) {
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 6, scale: 0.96 },
          { autoAlpha: 1, y: 0, scale: 1, duration: reduce ? 0 : 0.32, ease: "back.out(1.7)", overwrite: true },
        );
        gsap.from(el.querySelectorAll("li"), {
          autoAlpha: 0,
          x: -6,
          duration: reduce ? 0 : 0.28,
          ease: "power3.out",
          stagger: 0.04,
          delay: reduce ? 0 : 0.05,
        });
        return;
      }
      gsap.to(el, { autoAlpha: 0, y: 4, scale: 0.98, duration: reduce ? 0 : 0.16, ease: "power2.in", overwrite: true });
    },
    { dependencies: [open], scope: wrap },
  );

  return (
    <li
      ref={wrap}
      data-skills="chip"
      className={`relative ${open ? "z-40" : ""}`}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") schedule(true, OPEN_DELAY);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") schedule(false, CLOSE_DELAY);
      }}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node)) onOpenChange(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={t("chipLabel", { name: tech.name, count: sources.length })}
        onPointerDown={(e) => {
          pointer.current = e.pointerType;
        }}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) onOpenChange(true);
        }}
        onClick={() => {
          clearTimeout(timer.current);
          // Touch has no hover: a tap toggles. A mouse click only confirms the hover.
          onOpenChange(pointer.current === "mouse" ? true : !open);
        }}
        className={`group/chip relative inline-flex h-10 items-center gap-2 rounded-[10px] border pl-2 pr-2.5 text-[14px] font-medium transition-[border-color,background-color,transform] duration-200 motion-safe:hover:-translate-y-0.5 ${FOCUS} ${
          open
            ? "border-primary/60 bg-secondary text-foreground"
            : "border-border bg-secondary/60 text-foreground/90 hover:border-foreground/25"
        } ${tech.icon ? "" : "pl-3"}`}
      >
        {tech.icon && (
          <span aria-hidden className="relative size-5 shrink-0">
            {/* Dark artwork by default; the light one swaps in with the light theme. */}
            <Image
              src={`/icons/stack/${tech.icon}-dark.svg`}
              alt=""
              fill
              className="object-contain [:root[data-theme=light]_&]:hidden"
            />
            <Image
              src={`/icons/stack/${tech.icon}-light.svg`}
              alt=""
              fill
              className="hidden object-contain [:root[data-theme=light]_&]:block"
            />
          </span>
        )}
        <span className="relative">
          {tech.name}
          <span
            aria-hidden
            className={`absolute -bottom-0.5 left-0 h-px w-full origin-left bg-primary transition-transform duration-300 ease-out ${
              open ? "scale-x-100" : "scale-x-0 group-hover/chip:scale-x-100"
            }`}
          />
        </span>
        <span
          aria-hidden
          className={`flex size-5 items-center justify-center rounded-full font-mono text-[10px] leading-none transition-colors ${
            open ? "bg-primary text-primary-foreground" : "bg-foreground/10 text-muted-foreground"
          }`}
        >
          {sources.length}
        </span>
      </button>

      <div
        ref={popover}
        id={id}
        role="region"
        aria-label={t("popoverLabel", { name: tech.name })}
        style={{ left: shift }}
        className="invisible absolute top-full z-30 mt-2 w-[288px] max-w-[calc(100vw-36px)] origin-top-left opacity-0"
      >
        {/* Hover bridge: keeps the pointer "inside" while crossing the gap. */}
        <span aria-hidden className="absolute -top-2 left-0 h-2 w-full" />
        <div className="overflow-hidden rounded-xl border border-border bg-background shadow-[0_18px_50px_-12px_rgb(0_0_0/0.55)]">
          <p className="border-b border-border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {t("usedIn")}
          </p>
          <ul className="p-1">
            {sources.map((s) => (
              <SourceItem key={s} id={s} />
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}
