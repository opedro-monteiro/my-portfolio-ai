"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const STAGES = ["problem", "system", "ai"] as const;

export function Beyond() {
  const t = useTranslations("Beyond");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const stages = q("[data-beyond=stage]");
        const track = q("[data-beyond=track]")[0];
        const fill = q("[data-beyond=fill]")[0];

        // Headline: masked line reveal; plays on enter, reverses on scroll back.
        SplitText.create(q("[data-beyond=line]"), {
          type: "lines",
          mask: "lines",
          linesClass: "hero-line",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1,
              ease: "power4.out",
              stagger: 0.08,
              scrollTrigger: {
                trigger: root.current,
                start: "top 70%",
                toggleActions: "play none none reverse",
              },
            }),
        });

        gsap.from(q("[data-beyond=fade]"), {
          autoAlpha: 0,
          y: 14,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: root.current,
            start: "top 70%",
            toggleActions: "play none none reverse",
          },
        });

        // Pipeline: the line fills with scroll (scrub, no pin).
        if (track && fill)
          gsap.fromTo(
            fill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              transformOrigin: "50% 0",
              scrollTrigger: {
                trigger: track,
                start: "top 65%",
                end: "bottom 65%",
                scrub: 0.6,
              },
            },
          );

        // Each stage lights up once the line reaches it.
        stages.forEach((stage) => {
          const dot = stage.querySelector("[data-beyond=dot]");
          const body = stage.querySelector("[data-beyond=body]");
          gsap.set(body, { opacity: 0.45 });
          const light = (on: boolean) => {
            gsap.to(dot, {
              backgroundColor: on ? "var(--primary)" : "transparent",
              scale: on ? 1.15 : 1,
              duration: 0.35,
              overwrite: true,
            });
            gsap.to(body, { opacity: on ? 1 : 0.45, duration: 0.45, overwrite: true });
          };
          // Both directions: lights up scrolling down, dims scrolling back up.
          ScrollTrigger.create({
            trigger: stage,
            start: "top 65%",
            onEnter: () => light(true),
            onLeaveBack: () => light(false),
          });
        });
      });

      return () => mm.revert();
    },
    { scope: root, revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="approach"
      aria-labelledby="beyond-title"
      className="relative grid w-full grid-cols-1 gap-12 border-b border-border px-[18px] py-20 sm:px-11 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-16 md:py-28"
    >
      {/* Thesis: sticky on desktop (CSS only, no GSAP pin) */}
      <div className="md:sticky md:top-[calc(var(--chrome-height)+2rem)] md:self-start">
        <p
          data-beyond="fade"
          className="mb-4 font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.16em] text-foreground/65"
        >
          {t("eyebrow")}
        </p>
        <h2
          id="beyond-title"
          className="font-sans text-[2.1rem] font-bold leading-[1.04] tracking-[-0.035em] text-balance sm:text-[2.6rem] md:text-[clamp(2.4rem,3.6vw,3.5rem)]"
        >
          <span data-beyond="line" className="block">
            {t("title")}
          </span>
        </h2>
        <p
          data-beyond="fade"
          className="mt-6 max-w-[46ch] text-[16px] leading-[1.5] text-pretty opacity-70 sm:text-[17px]"
        >
          {t("thesis")}
        </p>
      </div>

      {/* Pipeline */}
      <ol data-beyond="track" className="relative m-0 list-none p-0">
        <span
          aria-hidden
          className="absolute bottom-0 left-[7px] top-2 w-px bg-border"
        />
        <span
          aria-hidden
          data-beyond="fill"
          className="absolute bottom-0 left-[7px] top-2 w-px origin-top bg-primary"
        />
        {STAGES.map((key, i) => (
          <li
            key={key}
            data-beyond="stage"
            className="relative pb-14 pl-12 last:pb-0 md:pl-16"
          >
            <span
              aria-hidden
              data-beyond="dot"
              className="absolute left-0 top-2 size-[15px] rounded-full border border-primary bg-background"
            />
            <div data-beyond="body">
              <p className="font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.16em] text-muted-foreground">
                {String(i + 1).padStart(2, "0")} · {t(`stages.${key}.label`)}
              </p>
              <h3 className="mt-2 font-sans text-[1.5rem] font-semibold leading-[1.15] tracking-[-0.02em] md:text-[1.75rem]">
                {t(`stages.${key}.title`)}
              </h3>
              <p className="mt-3 max-w-[52ch] text-[16px] leading-[1.55] text-pretty text-body">
                {t(`stages.${key}.body`)}
              </p>
              <p className="mt-4 border-t border-border pt-3 font-mono text-[12px] leading-[1.5] text-muted-foreground">
                {t(`stages.${key}.evidence`)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
