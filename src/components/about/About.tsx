"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const BIO = ["bio1", "bio2", "bio3"] as const;
const FACTS = ["base", "now", "focus", "degree", "postgrad", "languages"] as const;

const LABEL =
  "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.16em] text-muted-foreground";

export function About() {
  const t = useTranslations("About");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const trigger = {
          trigger: root.current,
          start: "top 70%",
          toggleActions: "play none none reverse",
        };

        // Headline: masked line reveal; plays on enter, reverses on scroll back.
        SplitText.create(q("[data-about=line]"), {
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
              scrollTrigger: trigger,
            }),
        });

        gsap.from(q("[data-about=fade]"), {
          autoAlpha: 0,
          y: 14,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: trigger,
        });

        gsap.from(q("[data-about=fact]"), {
          autoAlpha: 0,
          x: -10,
          duration: 0.5,
          ease: "power3.out",
          stagger: 0.06,
          scrollTrigger: { ...trigger, trigger: q("[data-about=facts]")[0], start: "top 80%" },
        });
      });

      return () => mm.revert();
    },
    { scope: root, revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="relative grid w-full grid-cols-1 gap-12 border-b border-border px-[18px] py-20 sm:px-11 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:gap-16 md:py-28"
    >
      <div>
        <p data-about="fade" className={`${LABEL} mb-4 text-foreground/65`}>
          {t("eyebrow")}
        </p>
        <h2
          id="about-title"
          className="max-w-[18ch] font-sans text-[2.1rem] font-bold leading-[1.04] tracking-[-0.035em] text-balance sm:text-[2.6rem] md:text-[clamp(2.4rem,3.6vw,3.5rem)]"
        >
          <span data-about="line" className="block">
            {t("title")}
          </span>
        </h2>
        <div className="mt-8 max-w-[60ch] space-y-5 text-[16px] leading-[1.6] text-pretty text-body sm:text-[17px]">
          {BIO.map((key) => (
            <p key={key} data-about="fade">
              {t(key)}
            </p>
          ))}
        </div>
      </div>

      {/* Profile sheet: quick facts read like a terminal `whoami` */}
      <div className="md:self-end">
        <p data-about="fade" className="mb-3 font-mono text-[12px] leading-[1.5] text-muted-foreground">
          <span aria-hidden className="text-primary-text">$ </span>
          whoami
        </p>
        <dl data-about="facts" className="border-t border-border">
          {FACTS.map((key) => (
            <div
              key={key}
              data-about="fact"
              className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] gap-4 border-b border-border py-4"
            >
              <dt className={`${LABEL} pt-[3px]`}>{t(`facts.${key}.label`)}</dt>
              <dd className="text-[15px] leading-[1.45] text-foreground">
                {t(`facts.${key}.value`)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
