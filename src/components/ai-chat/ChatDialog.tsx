"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useChat } from "@ai-sdk/react";
import { useLocale, useTranslations } from "next-intl";
import gsap from "gsap";
import { CHAT_LOCALES, MAX_QUESTION_LENGTH, type ChatLocale, type ChatProjectId } from "@/lib/ai/chat-limits";
import { ChatMessage } from "./ChatMessage";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const LABEL =
  "font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em] text-muted-foreground";
const ICON_BUTTON = `inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40 ${FOCUS}`;

const GENERAL = ["s1", "s2", "s3", "s4"] as const;
const PROJECT = ["s1", "s2", "s3"] as const;

// Close enough to the bottom to keep following the stream
const STICK_THRESHOLD = 80;

function SparklesIcon({ className = "size-4" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

const toChatLocale = (locale: string): ChatLocale =>
  (CHAT_LOCALES as readonly string[]).includes(locale) ? (locale as ChatLocale) : "en";

export function ChatDialog({
  open,
  projectId,
  onClose,
  onClearProject,
}: {
  open: boolean;
  projectId?: ChatProjectId;
  onClose: () => void;
  onClearProject: () => void;
}) {
  const t = useTranslations("Chat");
  const tp = useTranslations("Projects");
  const locale = toChatLocale(useLocale());
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const stick = useRef(true);
  const [text, setText] = useState("");

  // useChat posts to /api/chat by default. The context goes with each request
  const { messages, sendMessage, status, stop, error, regenerate, setMessages, clearError } =
    useChat();
  const body = { locale, projectId };

  const busy = status === "submitted" || status === "streaming";
  const projectName = projectId ? tp(`items.${projectId}.name`) : undefined;

  // A new project in focus starts a new conversation
  const lastProject = useRef(projectId);
  useEffect(() => {
    if (lastProject.current === projectId) return;
    lastProject.current = projectId;
    stop();
    setMessages([]);
    clearError();
  }, [projectId, stop, setMessages, clearError]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (!open) {
      if (el.open) el.close();
      return;
    }
    if (!el.open) el.showModal();

    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && panel.current)
      gsap.fromTo(
        panel.current,
        { autoAlpha: 0, y: 24, scale: 0.98 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: "power3.out", clearProps: "transform" },
      );

    const id = requestAnimationFrame(() => input.current?.focus());
    return () => {
      cancelAnimationFrame(id);
      root.style.overflow = previous;
    };
  }, [open]);

  // Follow the answer as it streams, unless the visitor scrolled up to read
  useEffect(() => {
    const el = log.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages, status]);

  const send = (value: string) => {
    const question = value.trim().slice(0, MAX_QUESTION_LENGTH);
    if (!question || busy) return;
    stick.current = true;
    clearError();
    sendMessage({ text: question }, { body });
    setText("");
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(text);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    send(text);
  };

  const reset = () => {
    stop();
    setMessages([]);
    clearError();
    setText("");
    input.current?.focus();
  };

  const rateLimited = Boolean(error?.message.includes("Too many requests"));
  const last = messages.at(-1);
  const waiting = status === "submitted" && last?.role === "user";
  const nearLimit = text.length > MAX_QUESTION_LENGTH * 0.8;

  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      aria-labelledby="chat-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:m-auto sm:h-[min(760px,88svh)] sm:w-[min(680px,94vw)]"
    >
      <div
        ref={panel}
        className="flex h-full flex-col overflow-hidden border-border bg-background sm:rounded-2xl sm:border sm:shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]"
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/15 text-primary-text">
            <SparklesIcon />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 id="chat-title" className="truncate font-sans text-[15px] font-semibold leading-tight">
                {t("title")}
              </h2>
              <span className="hidden shrink-0 sm:inline-block rounded-[5px] border border-border px-1.5 py-0.5 font-mono text-[10px] uppercase leading-none tracking-[0.1em] text-muted-foreground">
                {t("badge")}
              </span>
            </div>
            <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">{t("subtitle")}</p>
          </div>
          <button type="button" onClick={reset} disabled={messages.length === 0} aria-label={t("reset")} title={t("reset")} className={ICON_BUTTON}>
            <ResetIcon />
          </button>
          <button type="button" onClick={onClose} aria-label={t("close")} title={t("close")} className={ICON_BUTTON}>
            <CloseIcon />
          </button>
        </div>

        {projectName && (
          <div className="flex items-center gap-2 border-b border-border bg-secondary/50 px-4 py-2 sm:px-5">
            <span className={LABEL}>{t("contextLabel")}</span>
            <span className="text-[13px] font-medium">{projectName}</span>
            <button
              type="button"
              onClick={onClearProject}
              className={`ml-auto rounded-md px-2 py-1 text-[12px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground ${FOCUS}`}
            >
              {t("clearContext")}
            </button>
          </div>
        )}

        {/* Conversation */}
        <div
          ref={log}
          role="log"
          aria-live="polite"
          aria-busy={busy}
          onScroll={(e) => {
            const el = e.currentTarget;
            stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD;
          }}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5"
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col justify-end gap-5">
              <div className="chat-in flex items-start gap-3">
                <span aria-hidden className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary-text">
                  <SparklesIcon className="size-3.5" />
                </span>
                <p className="max-w-[46ch] text-[15px] leading-[1.55] text-pretty">
                  {projectName ? t("greetingProject", { name: projectName }) : t("greeting")}
                </p>
              </div>
              <div>
                <p className={`${LABEL} mb-2`}>{t("suggestionsLabel")}</p>
                <ul className="flex flex-wrap gap-2">
                  {(projectName ? PROJECT : GENERAL).map((key, i) => {
                    const question = projectName
                      ? t(`project.${key}`, { name: projectName })
                      : t(`general.${key as (typeof GENERAL)[number]}`);
                    return (
                      <li key={key} className="chat-in" style={{ animationDelay: `${80 + i * 50}ms` }}>
                        <button
                          type="button"
                          onClick={() => send(question)}
                          className={`rounded-[10px] border border-border bg-secondary/60 px-3 py-2 text-left text-[13.5px] leading-snug transition-[border-color,background-color] hover:border-primary/50 hover:bg-secondary ${FOCUS}`}
                        >
                          {question}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ) : (
            <ol className="flex list-none flex-col gap-5 p-0">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  streaming={status === "streaming" && message.id === last?.id}
                  onLeave={onClose}
                />
              ))}
              {waiting && (
                <li className="chat-in flex items-center gap-3" aria-label={t("thinking")}>
                  <span aria-hidden className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary-text">
                    <SparklesIcon className="size-3.5" />
                  </span>
                  <span aria-hidden className="flex gap-1">
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        className="chat-dot size-1.5 rounded-full bg-muted-foreground"
                        style={{ animationDelay: `${dot * 160}ms` }}
                      />
                    ))}
                  </span>
                </li>
              )}
              {error && (
                <li role="alert" className="chat-in flex flex-wrap items-center gap-3 rounded-[10px] border border-red-400/50 bg-red-400/10 px-3.5 py-2.5 text-[14px]">
                  <span className="flex-1">{rateLimited ? t("rateLimit") : t("error")}</span>
                  {!rateLimited && (
                    <button
                      type="button"
                      onClick={() => regenerate({ body })}
                      className={`rounded-md border border-border px-2.5 py-1 text-[13px] font-medium hover:bg-secondary ${FOCUS}`}
                    >
                      {t("retry")}
                    </button>
                  )}
                </li>
              )}
            </ol>
          )}
        </div>

        {/* Composer */}
        <form onSubmit={onSubmit} className="border-t border-border px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-5">
          <div className="flex items-end gap-2 rounded-[12px] border border-border bg-secondary/40 p-1.5 pl-3.5 transition-[border-color,box-shadow] duration-200 focus-within:border-primary/70 focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_18%,transparent)]">
            <label htmlFor="chat-input" className="sr-only">
              {t("inputLabel")}
            </label>
            <textarea
              id="chat-input"
              ref={input}
              rows={1}
              value={text}
              maxLength={MAX_QUESTION_LENGTH}
              placeholder={t("placeholder")}
              onChange={(e) => setText(e.currentTarget.value)}
              onKeyDown={onKeyDown}
              className="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-2 text-[15px] leading-[1.4] text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground/70"
            />
            {busy ? (
              <button type="button" onClick={stop} aria-label={t("stop")} title={t("stop")} className={`inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] border border-border bg-background text-foreground hover:bg-secondary ${FOCUS}`}>
                <StopIcon />
              </button>
            ) : (
              <button type="submit" disabled={!text.trim()} aria-label={t("send")} title={t("send")} className={`inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-primary text-primary-foreground transition hover:brightness-110 disabled:opacity-40 ${FOCUS}`}>
                <SendIcon />
              </button>
            )}
          </div>
          <div className="mt-2 flex items-start justify-between gap-3 text-[11.5px] leading-snug text-muted-foreground">
            <p className="text-pretty">{t("disclaimer")}</p>
            <p className="hidden shrink-0 font-mono sm:block" aria-live="polite">
              {nearLimit ? `${text.length}/${MAX_QUESTION_LENGTH}` : t("hint")}
            </p>
          </div>
        </form>
      </div>
    </dialog>
  );
}
