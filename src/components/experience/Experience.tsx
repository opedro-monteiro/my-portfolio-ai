"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { MILESTONES } from "./experience-data";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin);

const LABEL =
  "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em] text-muted-foreground";

/** Unrevealed content stays legible-ish: the drawing guides, it never gates reading. */
const REVEAL =
  "transition-[opacity,translate] duration-500 ease-out data-[on=false]:translate-y-2 data-[on=false]:opacity-25";

type Point = { x: number; y: number };

type Group = {
  node: Point;
  leaves: Point[];
  head: HTMLElement;
  items: HTMLElement[];
  dots: HTMLElement[];
  branch: SVGPathElement;
  ghost: SVGPathElement;
};

type Geometry = {
  horizontal: boolean;
  /** trunk start / end along the travel axis, in track coordinates */
  from: number;
  to: number;
  groups: Group[];
};

const setOn = (el: Element, on: boolean) => {
  const v = on ? "true" : "false";
  if (el.getAttribute("data-on") !== v) el.setAttribute("data-on", v);
};

/** Branch leaves the trunk at the node, S-curves onto its lane, then runs past every leaf. */
function branchPath(node: Point, leaves: Point[], horizontal: boolean) {
  const first = leaves[0];
  const last = leaves[leaves.length - 1];
  if (!first || !last) return "";
  const d = Math.max(12, Math.min(44, (first.y - node.y) * 0.7));
  const lane = first.x;
  const bend = horizontal ? 0.55 : 0.5;
  return `M${node.x} ${node.y} C${node.x} ${node.y + d * bend} ${lane} ${node.y + d * (1 - bend)} ${lane} ${node.y + d} V${last.y}`;
}

export function Experience() {
  const t = useTranslations("Experience");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const rootEl = root.current;
      const sticky = q("[data-exp=sticky]")[0];
      const viewport = q("[data-exp=viewport]")[0];
      const track = q("[data-exp=track]")[0];
      const list = q("[data-exp=list]")[0];
      const svg = q<SVGSVGElement>("[data-exp=svg]")[0];
      const trunk = q<SVGPathElement>("[data-exp=trunk]")[0];
      const trunkGhost = q<SVGPathElement>("[data-exp=trunk-ghost]")[0];
      const pen = q<SVGGElement>("[data-exp=pen]")[0];
      const fill = q("[data-exp=fill]")[0];
      const readout = q("[data-exp=readout]")[0];
      if (
        !rootEl ||
        !sticky ||
        !viewport ||
        !track ||
        !list ||
        !svg ||
        !trunk ||
        !trunkGhost ||
        !pen
      )
        return;

      const milestones = q("[data-exp=milestone]");
      const branches = q<SVGPathElement>("[data-exp=branch]");
      const ghosts = q<SVGPathElement>("[data-exp=branch-ghost]");

      const center = (el: Element, origin: DOMRect): Point => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - origin.left + r.width / 2,
          y: r.top - origin.top + r.height / 2,
        };
      };

      /** Reads the laid-out DOM and writes every path. Rect deltas cancel the track's translate. */
      const measure = (): Geometry => {
        const origin = track.getBoundingClientRect();
        const horizontal = getComputedStyle(list).display === "grid";
        svg.setAttribute("width", String(track.scrollWidth));
        svg.setAttribute("height", String(track.scrollHeight));

        const groups = milestones.map((m, i): Group => {
          const node = center(m.querySelector("[data-exp=node]")!, origin);
          const dots = Array.from(
            m.querySelectorAll<HTMLElement>("[data-exp=leaf]"),
          );
          const leaves = dots.map((d) => center(d, origin));
          const d = branchPath(node, leaves, horizontal);
          branches[i]?.setAttribute("d", d);
          ghosts[i]?.setAttribute("d", d);
          return {
            node,
            leaves,
            dots,
            head: m.querySelector<HTMLElement>("[data-exp=head]")!,
            items: Array.from(
              m.querySelectorAll<HTMLElement>("[data-exp=item]"),
            ),
            branch: branches[i]!,
            ghost: ghosts[i]!,
          };
        });

        const first = groups[0]?.node ?? { x: 0, y: 0 };
        const from = horizontal ? first.x : first.y;
        const to = horizontal ? track.scrollWidth : track.scrollHeight;
        const d = horizontal
          ? `M${first.x} ${first.y} H${to}`
          : `M${first.x} ${first.y} V${to}`;
        trunk.setAttribute("d", d);
        trunkGhost.setAttribute("d", d);
        return { horizontal, from, to, groups };
      };

      let geo = measure();
      const ro = new ResizeObserver(() => {
        geo = measure();
      });
      ro.observe(track);

      /** Paints the drawing for a pen position along the travel axis (track coordinates). */
      const paint = (penAt: number) => {
        const { horizontal, from, to, groups } = geo;
        const span = Math.max(1, to - from);
        const f = gsap.utils.clamp(0, 1, (penAt - from) / span);
        gsap.set(trunk, { drawSVG: `0% ${f * 100}%` });

        const tip = from + f * span;
        const node = groups[0]?.node ?? { x: 0, y: 0 };
        gsap.set(
          pen,
          horizontal ? { x: tip, y: node.y } : { x: node.x, y: tip },
        );

        let current = 0;
        groups.forEach((g, i) => {
          const at = horizontal ? g.node.x : g.node.y;
          const last = g.leaves[g.leaves.length - 1];
          // Horizontal: the branch unrolls over a fixed stretch of travel. Vertical: it follows the pen down.
          const reach = horizontal
            ? 260
            : Math.max(1, (last?.y ?? g.node.y) - g.node.y);
          const b = gsap.utils.clamp(0, 1, (tip - at) / reach);
          gsap.set(g.branch, { drawSVG: `0% ${b * 100}%` });
          if (tip >= at - 4) current = i;
          setOn(g.head, tip >= at - 4);
          g.leaves.forEach((leaf, k) => {
            const share =
              last && last.y > g.node.y
                ? (leaf.y - g.node.y) / (last.y - g.node.y)
                : 1;
            const on = b >= share - 0.02 && tip >= at;
            setOn(g.dots[k]!, on);
            if (g.items[k]) setOn(g.items[k], on);
          });
        });

        if (fill) gsap.set(fill, { scaleX: f });
        if (readout) readout.textContent = MILESTONES[current]?.year ?? "";
      };

      const reset = () => {
        gsap.set([trunk, ...branches], {
          clearProps: "strokeDasharray,strokeDashoffset",
        });
        q("[data-on]").forEach((el) => el.removeAttribute("data-on"));
      };

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(q("[data-exp=intro]"), {
          autoAlpha: 0,
          y: 14,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: {
            trigger: rootEl,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        });
      });

      // Desktop: sticky stage, the track travels sideways while the pen draws the history.
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const navH =
            parseFloat(
              getComputedStyle(document.documentElement).getPropertyValue(
                "--nav-height",
              ),
            ) || 62;
          const dist = () =>
            Math.max(0, track.scrollWidth - viewport.clientWidth);
          const hold = () => Math.round(window.innerHeight * 0.3);
          // Scroll between the section entering (top at 55%) and the stage sticking under the nav.
          const pre = () =>
            Math.max(0, Math.round(window.innerHeight * 0.55 - navH));
          // Where the pen rests on screen while the track travels.
          const rest = () =>
            Math.min(track.scrollWidth, viewport.clientWidth * 0.62);

          const setHeight = () => {
            rootEl.style.height = `${sticky.offsetHeight + dist() + hold() * 2}px`;
          };
          setHeight();
          ScrollTrigger.addEventListener("refreshInit", setHeight);

          const state = { s: 0 };
          const render = () => {
            const lead = pre() + hold();
            const travel = dist();
            const u = gsap.utils.clamp(
              0,
              1,
              (state.s - lead) / Math.max(1, travel),
            );
            const tx = u * travel;
            gsap.set(track, { x: -tx });
            const a = rest();
            const penAt =
              state.s < lead
                ? (state.s / Math.max(1, lead)) * a
                : a + u * (track.scrollWidth - a);
            paint(penAt);
          };

          const total = () => pre() + hold() * 2 + dist();
          const tween = gsap.to(state, {
            s: () => total(),
            ease: "none",
            onUpdate: render,
            scrollTrigger: {
              trigger: rootEl,
              start: "top 55%",
              end: () => `+=${total()}`,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });
          render();

          const onRefresh = () => {
            geo = measure();
            render();
          };
          ScrollTrigger.addEventListener("refresh", onRefresh);

          return () => {
            tween.kill();
            ScrollTrigger.removeEventListener("refreshInit", setHeight);
            ScrollTrigger.removeEventListener("refresh", onRefresh);
            rootEl.style.height = "";
            gsap.set(track, { clearProps: "transform" });
            reset();
          };
        },
      );

      // Mobile: vertical history, the pen follows the reading line down.
      mm.add(
        "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
        () => {
          const state = { p: 0 };
          const render = () => paint(geo.from + state.p * (geo.to - geo.from));
          const tween = gsap.to(state, {
            p: 1,
            ease: "none",
            onUpdate: render,
            scrollTrigger: {
              trigger: track,
              start: "top 70%",
              end: "bottom 70%",
              scrub: 0.8,
            },
          });
          render();
          const onRefresh = () => {
            geo = measure();
            render();
          };
          ScrollTrigger.addEventListener("refresh", onRefresh);
          return () => {
            tween.kill();
            ScrollTrigger.removeEventListener("refresh", onRefresh);
            reset();
          };
        },
      );

      return () => {
        ro.disconnect();
        mm.revert();
      };
    },
    { scope: root, revertOnUpdate: true },
  );

  return (
    <section
      ref={root}
      id="experience"
      aria-labelledby="experience-title"
      className="relative border-b border-border"
    >
      <div
        data-exp="sticky"
        className="flex flex-col gap-10 py-20 md:motion-safe:sticky md:motion-safe:top-(--nav-height) md:motion-safe:h-[calc(100svh-var(--nav-height))] md:motion-safe:gap-[3svh] md:motion-safe:overflow-hidden md:motion-safe:py-[4svh] md:motion-reduce:py-28"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 px-[18px] sm:px-11">
          <div>
            <p
              data-exp="intro"
              className={`${LABEL} mb-3 text-foreground/65 md:mb-[1.2svh]`}
            >
              {t("eyebrow")}
            </p>
            <h2
              id="experience-title"
              data-exp="intro"
              className="font-sans text-[2.1rem] font-bold leading-[1.04] tracking-[-0.035em] text-balance sm:text-[2.6rem] md:text-[length:min(3rem,5svh)]"
            >
              {t("title")}
            </h2>
            <p
              data-exp="intro"
              className="mt-4 max-w-[52ch] text-[16px] leading-[1.5] text-pretty text-body md:mt-[1.4svh] md:text-[length:min(16px,2.1svh)] [@media(min-width:768px)_and_(max-height:800px)_and_(prefers-reduced-motion:no-preference)]:hidden"
            >
              {t("intro")}
            </p>
          </div>
          <div
            data-exp="intro"
            aria-hidden
            className="hidden items-center gap-4 md:motion-safe:flex"
          >
            <span
              data-exp="readout"
              className="font-sans text-[1.5rem] font-bold tabular-nums leading-none tracking-[-0.03em] text-primary-text"
            >
              {MILESTONES[0]?.year}
            </span>
            <span className="relative h-px w-40 bg-border">
              <span
                data-exp="fill"
                className="absolute inset-0 origin-left scale-x-0 bg-primary"
              />
            </span>
            <span className={LABEL}>{t("scrollHint")}</span>
          </div>
        </div>

        <div
          data-exp="viewport"
          className="min-h-0 px-[18px] sm:px-11 md:motion-safe:flex-1 md:motion-safe:overflow-hidden md:motion-safe:px-0"
        >
          <div
            data-exp="track"
            className="relative md:motion-safe:h-full md:motion-safe:w-max"
          >
            <svg
              data-exp="svg"
              aria-hidden
              className="pointer-events-none absolute left-0 top-0 overflow-visible"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                data-exp="trunk-ghost"
                className="stroke-border"
                strokeWidth={1.5}
              />
              {MILESTONES.map((m) => (
                <path
                  key={m.id}
                  data-exp="branch-ghost"
                  className="stroke-border"
                  strokeWidth={1.25}
                />
              ))}
              <path
                data-exp="trunk"
                className="stroke-primary"
                strokeWidth={1.75}
              />
              {MILESTONES.map((m) => (
                <path
                  key={m.id}
                  data-exp="branch"
                  className="stroke-primary"
                  strokeWidth={1.25}
                />
              ))}
              <g data-exp="pen" className="hidden motion-safe:inline">
                <circle r={11} className="fill-primary/15" />
                <circle r={4} className="fill-primary" />
              </g>
            </svg>

            <ol
              data-exp="list"
              className="relative m-0 flex list-none flex-col gap-14 p-0 md:motion-safe:grid md:motion-safe:h-full md:motion-safe:auto-cols-[min(23rem,30vw)] md:motion-safe:grid-flow-col md:motion-safe:grid-rows-[auto_auto_auto] md:motion-safe:[align-content:safe_center] md:motion-safe:gap-x-12 md:motion-safe:gap-y-0 md:motion-safe:px-11"
            >
              {MILESTONES.map((m) => (
                <li
                  key={m.id}
                  data-exp="milestone"
                  aria-labelledby={`exp-${m.id}`}
                  className="relative pl-12 md:motion-safe:row-span-3 md:motion-safe:grid md:motion-safe:grid-rows-subgrid md:motion-safe:pl-0"
                >
                  {/* Above the trunk */}
                  <header
                    data-exp="head"
                    className={`${REVEAL} md:motion-safe:self-end md:motion-safe:pb-[2svh]`}
                  >
                    <p className="font-sans text-[1.75rem] font-bold leading-none tracking-[-0.04em] text-foreground/90 md:motion-safe:text-[length:min(2.5rem,4.6svh)]">
                      {m.year}
                    </p>
                    <p
                      className={`${LABEL} mt-3 flex flex-wrap items-center gap-x-2 md:motion-safe:mt-[1.2svh]`}
                    >
                      <span
                        className={
                          m.kind === "education"
                            ? "text-primary-text"
                            : undefined
                        }
                      >
                        {t(`kinds.${m.kind}`)}
                      </span>
                      <span aria-hidden>·</span>
                      <span>{t(`items.${m.id}.type`)}</span>
                      {m.current && (
                        <span className="inline-flex items-center gap-1.5 text-foreground/80">
                          <span
                            aria-hidden
                            className="size-1.5 rounded-full bg-[#4ade80]"
                          />
                          {t("now")}
                        </span>
                      )}
                    </p>
                    <h3
                      id={`exp-${m.id}`}
                      className="mt-2 font-sans text-[1.3rem] font-semibold leading-[1.15] tracking-[-0.02em] text-balance md:motion-safe:mt-[0.8svh] md:motion-safe:text-[length:min(1.35rem,2.5svh)]"
                    >
                      {t(`items.${m.id}.title`)}
                    </h3>
                    <p className="mt-1 text-[15px] leading-[1.4] text-body md:motion-safe:text-[length:min(15px,2svh)]">
                      {t(`items.${m.id}.org`)}
                    </p>
                    <p className="mt-1 font-mono text-[12px] leading-[1.4] text-muted-foreground md:motion-safe:text-[length:min(12px,1.7svh)]">
                      {t(`items.${m.id}.period`)}
                    </p>
                  </header>

                  {/* Trunk row: the commit on the main line */}
                  <div className="absolute left-0 top-[7px] md:motion-safe:relative md:motion-safe:top-auto md:motion-safe:h-10">
                    <span
                      data-exp="node"
                      aria-hidden
                      className={`block size-3.5 rounded-full border-2 border-primary md:motion-safe:absolute md:motion-safe:left-0 md:motion-safe:top-1/2 md:motion-safe:-translate-y-1/2 ${
                        m.kind === "work" ? "bg-primary" : "bg-background"
                      }`}
                    />
                  </div>

                  {/* Below the trunk: the branch */}
                  {m.branches.length > 0 && (
                    <ul className="mt-6 list-none space-y-4 p-0 md:motion-safe:mt-0 md:motion-safe:space-y-[1.6svh] md:motion-safe:pl-8 md:motion-safe:pt-[2.6svh]">
                      {m.branches.map((b) => (
                        <li key={b.id} className="relative md:motion-safe:pl-6">
                          <span
                            data-exp="leaf"
                            aria-hidden
                            className="absolute -left-[26px] top-[0.45em] size-2 rounded-full border border-primary bg-background transition-colors duration-300 data-[on=true]:bg-primary md:motion-safe:left-0"
                          />
                          <div data-exp="item" className={REVEAL}>
                            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[15px] font-medium leading-[1.35] text-foreground md:motion-safe:text-[length:min(15px,2svh)]">
                              {t(`items.${m.id}.branches.${b.id}.title`)}
                              {b.metric && (
                                <span className="rounded-md border border-primary/35 px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none text-primary-text">
                                  {t(`items.${m.id}.branches.${b.id}.metric`)}
                                </span>
                              )}
                            </p>
                            {b.detail && (
                              <p className="mt-1 text-[14px] leading-[1.45] text-pretty text-body md:motion-safe:text-[length:min(14px,1.85svh)]">
                                {t(`items.${m.id}.branches.${b.id}.detail`)}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
