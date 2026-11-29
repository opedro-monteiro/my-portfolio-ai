"use client";

import { useCallback, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { DOMAINS } from "./skills-data";
import { TechChip } from "./TechChip";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const LABEL =
  "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.16em] text-muted-foreground";

const pad = (n: number) => String(n).padStart(2, "0");

export function Skills() {
  const t = useTranslations("Skills");
  const root = useRef<HTMLElement>(null);
  // One popover open at a time, across the whole section.
  const [openKey, setOpenKey] = useState<string | null>(null);

  const handleOpenChange = useCallback(
    (key: string) => (open: boolean) =>
      setOpenKey((current) => (open ? key : current === key ? null : current)),
    [],
  );

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const head = { trigger: root.current, start: "top 72%", toggleActions: "play none none reverse" };

        SplitText.create(q("[data-skills=line]"), {
          type: "lines",
          mask: "lines",
          linesClass: "hero-line",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, { yPercent: 110, duration: 1, ease: "power4.out", stagger: 0.08, scrollTrigger: head }),
        });

        gsap.from(q("[data-skills=fade]"), {
          autoAlpha: 0,
          y: 14,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: head,
        });

        // Each row: the rule draws left to right, then its label and chips cascade in.
        q("[data-skills=row]").forEach((row) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: row, start: "top 86%", toggleActions: "play none none reverse" },
          });
          tl.from(row.querySelector("[data-skills=rule]"), { scaleX: 0, duration: 0.9, ease: "power3.inOut" })
            .from(row.querySelectorAll("[data-skills=label]"), { autoAlpha: 0, y: 8, duration: 0.5, ease: "power3.out" }, "-=0.6")
            .from(
              row.querySelectorAll("[data-skills=chip]"),
              { autoAlpha: 0, y: 12, duration: 0.5, ease: "power3.out", stagger: 0.04 },
              "-=0.4",
            );
        });
      });

      return () => mm.revert();
    },
    { scope: root, revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="skills"
      aria-labelledby="skills-title"
      className="relative border-b border-border px-[18px] py-20 sm:px-11 md:py-28"
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] md:items-end md:gap-16">
        <div>
          <p data-skills="fade" className={`${LABEL} mb-4 text-foreground/65`}>
            {t("eyebrow")}
          </p>
          <h2
            id="skills-title"
            className="max-w-[20ch] font-sans text-[2.1rem] font-bold leading-[1.04] tracking-[-0.035em] text-balance sm:text-[2.6rem] md:text-[clamp(2.4rem,3.6vw,3.5rem)]"
          >
            <span data-skills="line" className="block">
              {t("title")}
            </span>
          </h2>
        </div>
        <p data-skills="fade" className="max-w-[46ch] text-[16px] leading-[1.55] text-pretty text-body">
          {t("intro")}
        </p>
      </div>

      <ol className="mt-14 list-none p-0 md:mt-20">
        {DOMAINS.map((domain, i) => (
          <li
            key={domain.id}
            data-skills="row"
            className="relative grid grid-cols-1 gap-4 py-6 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 md:py-7"
          >
            <span aria-hidden data-skills="rule" className="absolute inset-x-0 top-0 h-px origin-left bg-border" />
            <h3 data-skills="label" className="flex items-baseline gap-3 md:pt-2.5">
              <span className={LABEL}>{pad(i + 1)}</span>
              <span className="font-sans text-[17px] font-semibold leading-[1.2] tracking-[-0.01em]">
                {t(`domains.${domain.id}`)}
              </span>
            </h3>
            <ul className="flex flex-wrap gap-2">
              {domain.techs.map((tech) => {
                const key = `${domain.id}:${tech.name}`;
                return (
                  <TechChip
                    key={key}
                    tech={tech}
                    open={openKey === key}
                    onOpenChange={handleOpenChange(key)}
                  />
                );
              })}
            </ul>
          </li>
        ))}
      </ol>

      <div data-skills="row" className="relative grid grid-cols-1 gap-4 pt-6 md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 md:pt-7">
        <span aria-hidden data-skills="rule" className="absolute inset-x-0 top-0 h-px origin-left bg-border" />
        <h3 data-skills="label" className="flex items-baseline gap-3">
          <span className={LABEL}>{pad(DOMAINS.length + 1)}</span>
          <span className="font-sans text-[17px] font-semibold leading-[1.2] tracking-[-0.01em]">
            {t("practices.title")}
          </span>
        </h3>
        <p data-skills="label" className="max-w-[64ch] text-[16px] leading-[1.6] text-pretty text-body">
          {t("practices.body")}
        </p>
      </div>
    </section>
  );
}
