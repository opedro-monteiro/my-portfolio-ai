"use client";

import { Fragment, type ReactNode } from "react";
import type { UIMessage } from "ai";
import { useTranslations } from "next-intl";
import type {
  ContactCardData,
  ExperienceCardData,
  ProjectCardData,
  SkillsCardData,
} from "@/lib/ai/chat-ui-data";
import { ContactCard } from "./cards/ContactCard";
import { ExperienceCard } from "./cards/ExperienceCard";
import { ProjectCard } from "./cards/ProjectCard";
import { CardSkeleton } from "./cards/shared";
import { SkillsCard } from "./cards/SkillsCard";

const CARD_TOOLS = [
  "tool-showProject",
  "tool-showSkills",
  "tool-showExperience",
  "tool-showContact",
];

type ToolPart = {
  type: string;
  state:
    | "input-streaming"
    | "input-available"
    | "output-available"
    | "output-error"
    | string;
  output?: unknown;
};

const LINK = /(https?:\/\/[^\s)]+[^\s).,;:!?]|[\w.+-]+@[\w-]+\.[\w.-]*\w)/g;

// The model is told to write plain text, so links are the only markup to render
function linkify(text: string): ReactNode[] {
  return text.split(LINK).map((part, i) => {
    if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
    const href =
      part.includes("@") && !part.startsWith("http") ? `mailto:${part}` : part;
    return (
      <a
        key={i}
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel="noopener noreferrer"
        className="[overflow-wrap:anywhere] text-primary-text underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
      >
        {part}
      </a>
    );
  });
}

function Card({ part, onLeave }: { part: ToolPart; onLeave: () => void }) {
  const t = useTranslations("Chat.cards");

  if (part.state === "output-error")
    return <p className="text-[13px] text-muted-foreground">{t("failed")}</p>;
  if (part.state !== "output-available")
    return <CardSkeleton label={t("loading")} />;

  switch (part.type) {
    case "tool-showProject":
      return <ProjectCard data={part.output as ProjectCardData} />;
    case "tool-showSkills":
      return <SkillsCard data={part.output as SkillsCardData} />;
    case "tool-showExperience":
      return <ExperienceCard data={part.output as ExperienceCardData} />;
    case "tool-showContact":
      return (
        <ContactCard data={part.output as ContactCardData} onLeave={onLeave} />
      );
    default:
      return null;
  }
}

export function ChatMessage({
  message,
  streaming,
  onLeave,
}: {
  message: UIMessage;
  streaming: boolean;
  /** Closes the chat before a card takes the visitor elsewhere on the page */
  onLeave: () => void;
}) {
  const t = useTranslations("Chat");

  if (message.role === "user") {
    const text = message.parts
      .map((p) => (p.type === "text" ? p.text : ""))
      .join("");
    return (
      <li className="chat-in flex justify-end">
        <p className="sr-only">{t("you")}:</p>
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-[14px] rounded-br-[4px] bg-primary px-3.5 py-2.5 text-[15px] leading-[1.5] text-primary-foreground">
          {text}
        </p>
      </li>
    );
  }

  const lastText = message.parts.findLastIndex((p) => p.type === "text");

  return (
    <li className="chat-in flex items-start gap-3">
      <span
        aria-hidden
        className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-[10px] font-semibold text-primary-text"
      >
        AI
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="sr-only">{t("assistant")}:</p>
        {message.parts.map((part, i) => {
          if (CARD_TOOLS.includes(part.type))
            return <Card key={i} part={part as ToolPart} onLeave={onLeave} />;
          if (part.type === "tool-getInformation") {
            const done =
              part.state === "output-available" ||
              part.state === "output-error";
            return (
              <p
                key={i}
                className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground"
              >
                <span
                  aria-hidden
                  className={`size-1.5 rounded-full ${done ? "bg-primary" : "chat-dot bg-muted-foreground"}`}
                />
                {done ? t("searched") : t("searching")}
              </p>
            );
          }
          if (part.type !== "text" || !part.text) return null;
          return (
            <p
              key={i}
              className="whitespace-pre-wrap break-words text-[15px] leading-[1.6] text-pretty"
            >
              {linkify(part.text)}
              {streaming && i === lastText && (
                <span aria-hidden className="chat-caret" />
              )}
            </p>
          );
        })}
      </div>
    </li>
  );
}
