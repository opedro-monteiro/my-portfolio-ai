"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PROJECTS, type Project } from "./project-data";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const BUTTON = `inline-flex h-11 w-fit items-center gap-2 rounded-[10px] px-4 text-[14px] font-medium transition-colors ${FOCUS}`;
const LABEL =
  "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em] text-muted-foreground";

const pad = (n: number) => String(n).padStart(2, "0");

function ArrowUpRightIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

function SparklesIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.9 4.6 11 8.3a2 2 0 0 0 1.3 1.3l3.7 1.1-3.7 1.1a2 2 0 0 0-1.3 1.3L9.9 17l-1.1-3.9a2 2 0 0 0-1.3-1.3L3.8 10.7l3.7-1.1a2 2 0 0 0 1.3-1.3ZM18 3v4M20 5h-4M18 17v4M20 19h-4" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="currentColor">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.53-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function Placeholder({ index, label }: { index: number; label: string }) {
  return (
    <div
      aria-hidden
      className="absolute inset-0 flex items-end justify-between overflow-hidden bg-background p-5"
    >
      <div className="absolute inset-0 bg-[radial-gradient(70%_80%_at_80%_100%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent_70%)]" />
      <div className="absolute inset-0 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:36px_36px] [mask-image:radial-gradient(80%_80%_at_50%_50%,#000,transparent)]" />
      <span className="relative font-sans text-[clamp(4rem,10vw,8rem)] font-bold leading-none tracking-[-0.05em] text-foreground/10">
        {pad(index + 1)}
      </span>
      <span className={`relative ${LABEL}`}>{label}</span>
    </div>
  );
}

function ProjectCard({
  project,
  index,
  onOpenDemo,
}: {
  project: Project;
  index: number;
  onOpenDemo: (p: Project) => void;
}) {
  const t = useTranslations("Projects");
  const [active, setActive] = useState(0);
  const shot = project.shots[active];
  const name = t(`items.${project.id}.name`);
  const hasDemo = Boolean(project.deployUrl);

  return (
    <li
      data-proj="card"
      className="w-[86vw] shrink-0 snap-center md:w-[min(90vw,1480px)] md:snap-align-none md:motion-reduce:w-full md:motion-reduce:h-auto"
    >
      <article
        aria-labelledby={`project-${project.id}`}
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-secondary md:flex-row"
      >
        {/* Info */}
        <div data-lenis-prevent className="no-scrollbar flex flex-col justify-between gap-6 p-5 sm:p-7 md:w-[36%] md:shrink-0 md:min-h-0 md:gap-[1.6svh] md:overflow-y-auto md:p-[min(1.75rem,3svh)]">
          <div>
            <p className={LABEL}>{pad(index + 1)} · {t(`items.${project.id}.kind`)}</p>
            <h3
              id={`project-${project.id}`}
              className="mt-2 font-sans text-[1.75rem] font-bold leading-[1.1] tracking-[-0.03em] md:text-[length:min(2.25rem,4.2svh)]"
            >
              {name}
            </h3>
            <dl className="mt-4 space-y-3 text-[14px] leading-[1.5] text-body md:mt-[1.4svh] md:space-y-[1svh] md:text-[length:min(14px,1.9svh)]">
              {(["context", "role", "approach"] as const).map((k) => (
                <div key={k}>
                  <dt className={LABEL}>{t(`${k}Label`)}</dt>
                  <dd className="mt-1 text-pretty">{t(`items.${project.id}.${k}`)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div>
            <p className={`${LABEL} mb-2`}>{t("stackLabel")}</p>
            <ul className="flex flex-wrap gap-1.5 md:gap-[min(0.5rem,1svh)]">
              {project.stack.map((s) => (
                <li
                  key={s.name}
                  tabIndex={0}
                  className={`group/tip relative rounded-[10px] ${FOCUS}`}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1.5 font-mono text-[11px] font-medium text-background opacity-0 shadow-lg transition-opacity duration-150 group-hover/tip:opacity-100 group-focus-visible/tip:opacity-100"
                  >
                    {s.name}
                  </span>
                  {s.icon ? (
                    <Image
                      src={s.icon}
                      alt={s.name}
                      width={40}
                      height={40}
                      className="size-10 rounded-[10px] md:size-[min(2.5rem,4.6svh)]"
                    />
                  ) : (
                    <span className="flex size-10 items-center justify-center rounded-[10px] bg-[#242938] font-mono text-[9px] font-bold tracking-[0.02em] text-primary md:size-[min(2.5rem,4.6svh)]">
                      {s.name}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-3 md:mt-[1.6svh]">
              {hasDemo && (
                <button
                  type="button"
                  onClick={() => onOpenDemo(project)}
                  className={`${BUTTON} bg-primary font-bold text-primary-foreground hover:brightness-110`}
                >
                  {t("openDemo")}
                  <ArrowUpRightIcon />
                </button>
              )}
              {!hasDemo && project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${BUTTON} bg-primary font-bold text-primary-foreground hover:brightness-110`}
                >
                  <GithubIcon />
                  {t("viewCode")}
                  <ArrowUpRightIcon />
                </a>
              )}
              {/* AI chat is wired up later; kept visible as a disabled affordance */}
              <button
                type="button"
                disabled
                aria-disabled
                className={`${BUTTON} border border-foreground/20 opacity-60 disabled:cursor-not-allowed`}
              >
                <SparklesIcon />
                {t("askAi")}
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  {t("askAiSoon")}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Visual */}
        <div className="order-first flex min-w-0 flex-col gap-3 border-b border-border p-3 md:order-none md:flex-1 md:justify-start md:border-b-0 md:border-l md:p-[min(1rem,2svh)]">
          <div className="group relative aspect-[37/20] w-full overflow-hidden rounded-xl">
            {shot ? (
              <>
                <Image
                  key={shot.src}
                  src={shot.src}
                  alt={t(`shots.${shot.key}`)}
                  fill
                  sizes="(min-width: 768px) 960px, 86vw"
                  className="object-contain"
                  priority={false}
                />
                {hasDemo && (
                  <button
                    type="button"
                    onClick={() => onOpenDemo(project)}
                    aria-label={t("demoTitle", { name })}
                    className={`absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/45 via-transparent to-transparent p-3 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 ${FOCUS}`}
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-2.5 py-1.5 font-mono text-[11px] font-medium text-background">
                      {t("openDemo")}
                      <ArrowUpRightIcon />
                    </span>
                  </button>
                )}
              </>
            ) : (
              <Placeholder index={index} label={t("placeholder")} />
            )}
          </div>

          {project.shots.length > 1 && (
            <ul aria-label={t("gallery")} className="no-scrollbar flex shrink-0 gap-2 overflow-x-auto">
              {project.shots.map((s, i) => (
                <li key={s.key} className="w-[110px] shrink-0 md:w-[min(152px,12vw)]">
                  <button
                    type="button"
                    aria-label={t(`shots.${s.key}`)}
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                    className={`relative block aspect-[16/10] w-full overflow-hidden rounded-md border transition-opacity ${FOCUS} ${
                      i === active
                        ? "border-primary"
                        : "border-border opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={s.src} alt="" fill sizes="152px" className="object-contain bg-background" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
    </li>
  );
}

export function Projects() {
  const t = useTranslations("Projects");
  const root = useRef<HTMLElement>(null);
  const [demo, setDemo] = useState<Project | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (demo && !el.open) el.showModal();
    if (!demo && el.open) el.close();
  }, [demo]);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const sticky = q("[data-proj=sticky]")[0];
      const viewport = q("[data-proj=viewport]")[0];
      const track = q("[data-proj=track]")[0];
      const fill = q("[data-proj=fill]")[0];
      const count = q("[data-proj=count]")[0];
      const rootEl = root.current;
      if (!sticky || !viewport || !track || !rootEl) return;

      const mm = gsap.matchMedia();
      const n = PROJECTS.length;

      // Header reveal: plays on enter, reverses on scroll back.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(q("[data-proj=head]"), {
          autoAlpha: 0,
          y: 14,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: rootEl, start: "top 75%", toggleActions: "play none none reverse" },
        });
      });

      // Horizontal travel driven by native vertical scroll (sticky container, no pin).
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const navH =
          parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-height")) || 62;
        const dist = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        // Rest before and after the horizontal travel, so entering the section
        // lets the first card settle instead of sliding away right away.
        const hold = () => Math.round(window.innerHeight * 0.3);
        const setHeight = () => {
          rootEl.style.height = `${sticky.offsetHeight + dist() + hold() * 2}px`;
        };
        setHeight();
        ScrollTrigger.addEventListener("refreshInit", setHeight);

        const tween = gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: rootEl,
            start: () => `top+=${hold()} top+=${navH}`,
            end: () => `+=${dist()}`,
            scrub: 1.2,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              gsap.set(fill, { scaleX: self.progress });
              if (count) count.textContent = `${pad(Math.round(self.progress * (n - 1)) + 1)} / ${pad(n)}`;
            },
          },
        });

        // Keyboard focus on an off-screen card: scroll the page, not the clipped viewport.
        const onFocusIn = (e: Event) => {
          const card = (e.target as HTMLElement).closest("[data-proj=card]");
          const st = tween.scrollTrigger;
          if (!card || !st) return;
          viewport.scrollLeft = 0;
          const i = Array.from(track.children).indexOf(card);
          window.scrollTo({ top: st.start + (i / Math.max(1, n - 1)) * (st.end - st.start) });
        };
        track.addEventListener("focusin", onFocusIn);

        return () => {
          track.removeEventListener("focusin", onFocusIn);
          ScrollTrigger.removeEventListener("refreshInit", setHeight);
          rootEl.style.height = "";
        };
      });

      return () => mm.revert();
    },
    { scope: root, revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="projects"
      aria-labelledby="projects-title"
      className="relative border-b border-border"
    >
      <div
        data-proj="sticky"
        className="flex flex-col gap-6 py-12 md:motion-safe:sticky md:motion-safe:top-(--nav-height) md:motion-safe:h-[calc(100svh-var(--nav-height))] md:motion-safe:overflow-hidden md:gap-[2.4svh] md:py-[4svh]"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 px-[18px] sm:px-11">
          <div>
            <p data-proj="head" className={`${LABEL} mb-3 text-foreground/65 md:mb-[1.2svh]`}>
              {t("eyebrow")}
            </p>
            <h2
              id="projects-title"
              data-proj="head"
              className="font-sans text-[2.1rem] font-bold leading-[1.04] tracking-[-0.035em] text-balance sm:text-[2.6rem] md:text-[length:min(3rem,5svh)]"
            >
              {t("title")}
            </h2>
          </div>
          <div data-proj="head" aria-hidden className="hidden items-center gap-4 md:flex md:motion-reduce:hidden">
            <span data-proj="count" className={LABEL}>
              {pad(1)} / {pad(PROJECTS.length)}
            </span>
            <span className="relative h-px w-40 bg-border">
              <span data-proj="fill" className="absolute inset-0 origin-left scale-x-0 bg-primary" />
            </span>
            <span className={LABEL}>{t("scrollHint")}</span>
          </div>
        </div>

        <div
          data-proj="viewport"
          role="region"
          aria-label={t("title")}
          tabIndex={0}
          className={`no-scrollbar min-h-0 snap-x snap-mandatory overflow-x-auto md:flex-1 md:snap-none md:motion-safe:overflow-hidden md:motion-reduce:overflow-visible ${FOCUS}`}
        >
          <ul
            data-proj="track"
            className="flex h-full w-max gap-4 md:h-auto md:max-h-full md:items-stretch px-[18px] sm:px-11 md:gap-6 md:motion-reduce:w-full md:motion-reduce:flex-col"
          >
            {PROJECTS.map((p, i) => (
              <ProjectCard key={p.id} project={p} index={i} onOpenDemo={setDemo} />
            ))}
          </ul>
        </div>
      </div>

      <dialog
        ref={dialog}
        data-lenis-prevent
        aria-label={demo ? t("demoTitle", { name: t(`items.${demo.id}.name`) }) : undefined}
        onClose={() => setDemo(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setDemo(null);
        }}
        className="m-auto h-[min(820px,90svh)] w-[min(1280px,94vw)] overflow-hidden rounded-2xl border border-border bg-background p-0 text-foreground backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        {demo?.deployUrl && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
              <p className={LABEL}>{t(`items.${demo.id}.name`)}</p>
              <div className="flex items-center gap-2">
                <a
                  href={demo.deployUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-[13px] hover:bg-secondary ${FOCUS}`}
                >
                  {t("openNewTab")}
                  <ArrowUpRightIcon />
                </a>
                <button
                  type="button"
                  onClick={() => setDemo(null)}
                  aria-label={t("close")}
                  className={`inline-flex size-9 items-center justify-center rounded-md hover:bg-secondary ${FOCUS}`}
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
            <iframe
              src={demo.deployUrl}
              title={t("demoTitle", { name: t(`items.${demo.id}.name`) })}
              loading="lazy"
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              className="min-h-0 w-full flex-1 border-0 bg-white"
            />
          </div>
        )}
      </dialog>
    </section>
  );
}
