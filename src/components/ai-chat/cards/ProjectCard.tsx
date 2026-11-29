"use client";

import { useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ProjectCardData } from "@/lib/ai/chat-ui-data";
import { ArrowUpRightIcon, CARD, FOCUS, LABEL, LINK_BUTTON, TechIcon, stagger } from "./shared";

export function ProjectCard({ data }: { data: ProjectCardData }) {
  const t = useTranslations("Chat.cards");
  const [active, setActive] = useState(0);
  const shot = data.shots[active];

  return (
    <article aria-label={data.name} className={CARD}>
      {shot && (
        <div className="border-b border-border p-2">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-background">
            <Image
              key={shot.src}
              src={shot.src}
              alt={shot.alt}
              fill
              sizes="(min-width: 640px) 560px, 92vw"
              className={`chat-in ${shot.caption ? "object-contain" : "object-cover object-top"}`}
            />
          </div>
          {shot.caption && (
            <p key={shot.src} className="chat-in px-1 pt-2 text-[12.5px] leading-[1.5] text-pretty text-muted-foreground">
              {shot.caption}
            </p>
          )}
          {data.shots.length > 1 && (
            <ul className="mt-2 grid grid-cols-6 gap-1.5">
              {data.shots.map((s, i) => (
                <li key={s.src}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={t("screenshot", { n: i + 1 })}
                    aria-pressed={i === active}
                    className={`relative block aspect-[16/10] w-full overflow-hidden rounded-md border transition-opacity ${FOCUS} ${
                      i === active ? "border-primary/70" : "border-border opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image src={s.src} alt="" fill sizes="120px" className="object-cover object-top" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="space-y-3 p-4">
        <div className="chat-in" style={stagger(0)}>
          <p className={LABEL}>{data.kind}</p>
          <h3 className="mt-1 font-sans text-[17px] font-semibold leading-tight tracking-[-0.01em]">{data.name}</h3>
        </div>
        <p className="chat-in text-[14px] leading-[1.55] text-pretty text-body" style={stagger(1)}>
          {data.summary}
        </p>
        <p className="chat-in text-[13px] leading-[1.5] text-muted-foreground" style={stagger(2)}>
          <span className="font-medium text-foreground">{t("role")}:</span> {data.role}
        </p>

        <div className="chat-in" style={stagger(3)}>
          <p className={`${LABEL} mb-1.5`}>{t("stack")}</p>
          <ul className="flex flex-wrap gap-1.5">
            {data.stack.map((s) => (
              <li
                key={s.name}
                className="inline-flex h-7 items-center gap-1.5 rounded-[7px] border border-border bg-background/60 pl-1 pr-2 text-[12.5px]"
              >
                {s.icon ? <TechIcon icon={s.icon} size={18} /> : <span className="w-1" />}
                {s.name}
              </li>
            ))}
          </ul>
        </div>

        {(data.deployUrl || data.repoUrl) && (
          <div className="chat-in flex flex-wrap gap-2 pt-1" style={stagger(4)}>
            {data.deployUrl && (
              <a href={data.deployUrl} target="_blank" rel="noopener noreferrer" className={`${LINK_BUTTON} bg-primary font-semibold text-primary-foreground hover:brightness-110`}>
                {t("live")}
                <ArrowUpRightIcon />
              </a>
            )}
            {data.repoUrl && (
              <a href={data.repoUrl} target="_blank" rel="noopener noreferrer" className={`${LINK_BUTTON} border border-foreground/20 hover:border-foreground/40 hover:bg-secondary`}>
                {t("code")}
                <ArrowUpRightIcon />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
