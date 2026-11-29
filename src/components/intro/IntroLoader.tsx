"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FOCUS } from "@/components/ai-chat/cards/shared";
import { AssistantAvatar } from "@/components/ai-chat/dialog/AssistantAvatar";
import { SendIcon, SparklesIcon } from "@/components/ai-chat/dialog/icons";
import { useIntro } from "./IntroProvider";
import { INTRO_SEEN_KEY, isIntroForced } from "./intro-seen";

gsap.registerPlugin(useGSAP);

const AGENTS = 200;
const AGENT_COLUMNS = 20;
/** Longest wait for the page to finish loading once the scene has played. */
const MAX_WAIT_SECONDS = 6;

const HTML = [
  "<!doctype html>",
  '<html lang="en">',
  '  <body class="dark">',
  '    <header class="nav">MonteiroDev</header>',
  "    <main>",
  '      <section id="hero">',
  "        <h1>Product Engineer</h1>",
  "      </section>",
  '      <section id="projects"></section>',
  "    </main>",
  "  </body>",
  "</html>",
];

const TOKEN = /(<\/?[!\w-]+|\/?>|[\w-]+(?==)|"[^"]*")/g;

/** Splits a line of HTML into tag, attribute, value and text runs for colouring. */
function highlight(line: string) {
  return line.split(TOKEN).map((part, i) => {
    if (i % 2 === 0 || !part) return part;
    const tone = part.startsWith('"')
      ? "text-foreground"
      : /^[\w-]+$/.test(part)
        ? "text-muted-foreground"
        : "text-primary-text";
    return (
      <span key={i} className={tone}>
        {part}
      </span>
    );
  });
}

const rememberSeen = () => {
  try {
    localStorage.setItem(INTRO_SEEN_KEY, "1");
  } catch {}
};

export function IntroLoader() {
  const t = useTranslations("Loader");
  const tc = useTranslations("Chat");
  const { markReady } = useIntro();
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<() => void>(() => {});

  useGSAP(
    (_, contextSafe) => {
      const rootEl = root.current;
      if (!rootEl || !contextSafe) return;

      const html = document.documentElement;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || (html.dataset.intro === "seen" && !isIntroForced())) {
        gsap.set(rootEl, { display: "none" });
        markReady();
        return;
      }

      const q = gsap.utils.selector(rootEl);
      const one = (name: string) => q(`[data-intro=${name}]`)[0] as HTMLElement;
      const panel = one("panel");
      const placeholder = one("placeholder");
      const prompt = one("prompt");
      const caret = one("caret");
      const send = one("send");
      const question = one("question");
      const thinking = one("thinking");
      const answer = one("answer");
      const lines = q("[data-intro=line]") as HTMLElement[];
      const crew = one("crew");
      const crewLabel = one("crew-label");
      const crewCount = one("crew-count");
      const agents = q("[data-intro=agent]");
      const blackout = one("blackout");

      const prevOverflow = html.style.overflow;
      html.style.overflow = "hidden";

      let disposed = false;
      const teardown = () => {
        if (disposed) return;
        disposed = true;
        window.removeEventListener("keydown", onKey);
        html.style.overflow = prevOverflow;
      };
      const hide = () => {
        gsap.set(rootEl, { display: "none" });
        teardown();
      };

      const text = t("prompt");
      const typed = { n: 0 };
      const paintPrompt = () => {
        prompt.textContent = text.slice(0, Math.round(typed.n));
      };
      const counted = { n: 0 };
      const paintCount = () => {
        crewCount.textContent = String(Math.round(counted.n)).padStart(3, "0");
      };

      gsap.set([question, thinking, answer, crew, caret], { display: "none" });
      gsap.set(lines, { display: "none" });
      gsap.set(send, { opacity: 0.4 });
      gsap.set(agents, { opacity: 0.14 });

      const pageLoaded = new Promise<void>((resolve) => {
        if (document.readyState === "complete") resolve();
        else window.addEventListener("load", () => resolve(), { once: true });
      });
      const ready = Promise.race([
        Promise.all([pageLoaded, document.fonts.ready]),
        new Promise((resolve) => gsap.delayedCall(MAX_WAIT_SECONDS, resolve)),
      ]);

      // Outro: dive into the agents until the screen is black, then lift the black off the real page.
      const outro = contextSafe(() => {
        if (disposed) return;
        const p = panel.getBoundingClientRect();
        const g = crew.getBoundingClientRect();
        gsap
          .timeline({ onComplete: hide })
          .set(panel, {
            transformOrigin: `${g.left + g.width / 2 - p.left}px ${g.top + g.height / 2 - p.top}px`,
          })
          .to(panel, { scale: 14, duration: 1, ease: "power3.in" }, 0)
          .to(blackout, { autoAlpha: 1, duration: 0.85, ease: "power2.in" }, 0.15)
          .call(() => {
            rememberSeen();
            gsap.set(panel, { autoAlpha: 0 });
            gsap.set(rootEl, { backgroundColor: "transparent" });
            markReady();
          })
          .to(blackout, { autoAlpha: 0, duration: 0.8, ease: "power2.out" }, "+=0.1");
      });

      const scene = gsap.timeline({ onComplete: () => void ready.then(outro) });

      scene
        .fromTo(
          panel,
          { autoAlpha: 0, y: 16, scale: 0.98 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "power3.out" },
        )
        // The visitor types the request
        .set(placeholder, { display: "none" }, "+=0.3")
        .set([caret], { display: "inline-block" }, "<")
        .set(send, { opacity: 1 }, "<0.06")
        .to(typed, {
          n: text.length,
          duration: text.length * 0.055,
          ease: `steps(${text.length})`,
          onUpdate: paintPrompt,
        }, "<")
        // ...and presses Enter
        .to(send, { scale: 0.88, duration: 0.08, ease: "power2.out" }, "+=0.4")
        .call(() => {
          typed.n = 0;
          paintPrompt();
        })
        .set(caret, { display: "none" })
        .set(placeholder, { display: "block" })
        .set(send, { opacity: 0.4 })
        .to(send, { scale: 1, duration: 0.25, ease: "back.out(3)" })
        .set(question, { display: "flex" }, "<")
        .fromTo(question, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" }, "<")
        // The assistant thinks, then writes the page
        .set(thinking, { display: "flex" }, "+=0.15")
        .fromTo(thinking, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, "<")
        .set(thinking, { display: "none" }, "+=0.45")
        .set(answer, { display: "flex" })
        .fromTo(answer, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" });

      lines.forEach((line, i) => {
        const length = Math.max(1, HTML[i].length);
        scene.set(line, { display: "block" }).fromTo(
          line,
          { clipPath: "inset(0 100% 0 0)" },
          {
            clipPath: "inset(0 0% 0 0)",
            duration: Math.max(0.06, length * 0.005),
            ease: `steps(${length})`,
          },
        );
      });

      // 200 agents pick up the work
      scene
        .set(crew, { display: "block" }, "+=0.15")
        .fromTo(crew, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power3.out" }, "<")
        .to(agents, { opacity: 1, duration: 0.2, stagger: { each: 0.0045, from: "random" } }, "<0.1")
        .to(counted, { n: AGENTS, duration: AGENTS * 0.0045 + 0.2, ease: "none", onUpdate: paintCount }, "<")
        .call(() => {
          crewLabel.textContent = t("implementing");
        })
        .to(agents, {
          opacity: 0.35,
          duration: 0.25,
          yoyo: true,
          repeat: 1,
          stagger: { each: 0.002, from: "random" },
        });

      // Skipping drops the scene and fades straight to the page.
      skip.current = contextSafe(() => {
        if (disposed) return;
        scene.kill();
        rememberSeen();
        markReady();
        gsap.to(rootEl, { autoAlpha: 0, duration: 0.35, ease: "power2.out", onComplete: hide });
      });
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") skip.current();
      };
      window.addEventListener("keydown", onKey);

      return teardown;
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      data-loader="root"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-background px-4 text-foreground"
    >
      <noscript>
        <style>{`[data-loader=root]{display:none!important}`}</style>
      </noscript>
      <span role="status" className="sr-only">
        {t("loading")}
      </span>

      {/* A staged conversation with the site's assistant: decorative, the status above speaks for it. */}
      <div
        aria-hidden
        data-intro="panel"
        className="flex h-[min(620px,calc(100svh-112px))] w-full max-w-[600px] flex-col overflow-hidden rounded-2xl border border-border bg-background opacity-0 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]"
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/15 text-primary-text">
            <SparklesIcon />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-[15px] font-semibold leading-tight">
                {tc("title")}
              </p>
              <span className="hidden shrink-0 rounded-[5px] border border-border px-1.5 py-0.5 font-mono text-[10px] uppercase leading-none tracking-[0.1em] text-muted-foreground sm:inline-block">
                {tc("badge")}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[12.5px] leading-snug text-muted-foreground">
              {tc("subtitle")}
            </p>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-end gap-5 overflow-hidden px-4 py-5 sm:px-5">
          <div data-intro="question" className="justify-end">
            <p className="max-w-[85%] rounded-[14px] rounded-br-[4px] bg-primary px-3.5 py-2.5 text-[15px] leading-[1.5] text-primary-foreground">
              {t("prompt")}
            </p>
          </div>

          <div data-intro="thinking" className="items-center gap-3">
            <AssistantAvatar />
            <span className="flex gap-1">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="chat-dot size-1.5 rounded-full bg-muted-foreground"
                  style={{ animationDelay: `${dot * 160}ms` }}
                />
              ))}
            </span>
          </div>

          <div data-intro="answer" className="items-start gap-3">
            <AssistantAvatar className="mt-0.5" />
            <div className="min-w-0 flex-1">
              <div className="overflow-hidden rounded-[12px] border border-border bg-secondary/40">
                <p className="border-b border-border px-3 py-2 font-mono text-[11px] text-muted-foreground">
                  index.html
                </p>
                <pre className="overflow-hidden px-3 py-2.5 font-mono text-[11.5px] leading-[1.6] text-foreground/80 sm:text-[12.5px]">
                  {HTML.map((line, i) => (
                    <code key={i} data-intro="line" className="block w-fit whitespace-pre">
                      {highlight(line)}
                    </code>
                  ))}
                </pre>
              </div>

              <div
                data-intro="crew"
                className="mt-3 rounded-[12px] border border-border bg-secondary/40 p-3"
              >
                <div className="flex items-center justify-between gap-3 font-mono text-[11px] font-medium uppercase leading-none tracking-[0.14em] text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <span className="chat-dot size-1.5 rounded-full bg-primary" />
                    <span data-intro="crew-label">{t("spawning")}</span>
                  </span>
                  <span className="tabular-nums">
                    <span data-intro="crew-count" className="text-foreground">
                      000
                    </span>
                    /{AGENTS}
                  </span>
                </div>
                <div
                  className="mt-3 grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${AGENT_COLUMNS}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: AGENTS }, (_, i) => (
                    <span
                      key={i}
                      data-intro="agent"
                      className="aspect-square rounded-[2px] bg-primary"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border px-4 pb-3 pt-3 sm:px-5">
          <div className="flex items-end gap-2 rounded-[12px] border border-primary/70 bg-secondary/40 p-1.5 pl-3.5 shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_18%,transparent)]">
            <p className="min-h-9 flex-1 py-2 text-[15px] leading-[1.4]">
              <span data-intro="placeholder" className="text-muted-foreground/70">
                {tc("placeholder")}
              </span>
              <span data-intro="prompt" />
              <span data-intro="caret" className="chat-caret" />
            </p>
            <span
              data-intro="send"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-primary text-primary-foreground"
            >
              <SendIcon />
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => skip.current()}
        className={`absolute bottom-4 right-4 rounded-md px-3 py-2 font-mono text-[11px] font-medium uppercase leading-none tracking-[0.14em] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:bottom-6 sm:right-6 ${FOCUS}`}
      >
        {t("skip")}
      </button>

      {/* The black the camera dives into before the real interface appears. */}
      <div
        aria-hidden
        data-intro="blackout"
        className="pointer-events-none invisible absolute inset-0 bg-black opacity-0"
      />
    </div>
  );
}
