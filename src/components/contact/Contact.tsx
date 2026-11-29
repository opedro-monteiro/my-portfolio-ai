"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ContactForm } from "./ContactForm";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const EMAIL = "pedro.oliveira@monteirodev.com";

const CHANNELS = [
  { id: "email", href: `mailto:${EMAIL}`, handle: EMAIL, external: false },
  { id: "linkedin", href: "https://www.linkedin.com/in/opedro-monteiro", handle: "in/opedro-monteiro", external: true },
  { id: "github", href: "https://github.com/opedro-monteiro", handle: "@opedro-monteiro", external: true },
] as const;

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const LABEL =
  "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.16em] text-muted-foreground";

function ArrowUpRightIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export function Contact() {
  const t = useTranslations("Contact");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = { trigger: root.current, start: "top 70%", toggleActions: "play none none reverse" };

        SplitText.create(q("[data-contact=line]"), {
          type: "lines",
          mask: "lines",
          linesClass: "hero-line",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.08, scrollTrigger: trigger }),
        });

        gsap.from(q("[data-contact=fade]"), {
          autoAlpha: 0,
          y: 14,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: trigger,
        });

        // Channels: each rule draws in, then its row slides up.
        const tl = gsap.timeline({ scrollTrigger: { ...trigger, trigger: q("[data-contact=channels]")[0], start: "top 85%" } });
        tl.from(q("[data-contact=rule]"), { scaleX: 0, duration: 0.8, ease: "power3.inOut", stagger: 0.1 }).from(
          q("[data-contact=channel]"),
          { autoAlpha: 0, y: 12, duration: 0.5, ease: "power3.out", stagger: 0.1 },
          "-=0.6",
        );

        // Form card rises, then its fields cascade.
        const card = q("[data-contact=card]")[0];
        gsap
          .timeline({ scrollTrigger: { ...trigger, trigger: card, start: "top 80%" } })
          .from(card, { autoAlpha: 0, y: 28, duration: 0.8, ease: "power3.out" })
          .from(q("[data-contact=field]"), { autoAlpha: 0, y: 12, duration: 0.5, ease: "power3.out", stagger: 0.06 }, "-=0.45");
      });

      return () => mm.revert();
    },
    { scope: root, revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="contact"
      aria-labelledby="contact-title"
      className="relative grid w-full grid-cols-1 gap-12 overflow-clip border-b border-border px-[18px] py-20 sm:px-11 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-16 md:py-28"
    >
      {/* Soft accent glow behind the form, matching the hero's warm light. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 bottom-0 size-[520px] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_14%,transparent),transparent)]"
      />

      <div className="relative md:sticky md:top-[calc(var(--chrome-height)+2rem)] md:self-start">
        <p data-contact="fade" className={`${LABEL} mb-4 text-foreground/65`}>
          {t("eyebrow")}
        </p>
        <h2
          id="contact-title"
          className="max-w-[16ch] font-sans text-[2.1rem] font-bold leading-[1.04] tracking-[-0.035em] text-balance sm:text-[2.6rem] md:text-[clamp(2.4rem,3.6vw,3.5rem)]"
        >
          <span data-contact="line" className="block">
            {t("title")}
          </span>
        </h2>
        <p data-contact="fade" className="mt-6 max-w-[44ch] text-[16px] leading-[1.55] text-pretty text-body sm:text-[17px]">
          {t("intro")}
        </p>

        <ul data-contact="channels" className="mt-10 list-none p-0">
          {CHANNELS.map((c) => (
            <li key={c.id} className="relative">
              <span aria-hidden data-contact="rule" className="absolute inset-x-0 top-0 h-px origin-left bg-border" />
              <a
                data-contact="channel"
                href={c.href}
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`group/ch flex items-center justify-between gap-4 py-5 ${FOCUS}`}
              >
                <span className="min-w-0">
                  <span className={`${LABEL} block`}>{t(`channels.${c.id}`)}</span>
                  <span className="mt-1.5 block truncate text-[17px] font-medium text-foreground transition-colors duration-200 group-hover/ch:text-primary-text sm:text-[19px]">
                    {c.handle}
                  </span>
                </span>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-[transform,background-color,color,border-color] duration-300 ease-out group-hover/ch:rotate-45 group-hover/ch:border-primary group-hover/ch:bg-primary group-hover/ch:text-primary-foreground">
                  <ArrowUpRightIcon />
                </span>
              </a>
            </li>
          ))}
          <li aria-hidden className="h-px bg-border" />
        </ul>
      </div>

      <div data-contact="card" className="relative rounded-2xl border border-border bg-secondary/60 backdrop-blur-[2px]">
        <div className="flex items-center gap-2 border-b border-border px-5 py-3.5 sm:px-7">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
          </span>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{t("formLabel")}</p>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
