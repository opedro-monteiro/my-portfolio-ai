import type { ExperienceCardData } from "@/lib/ai/chat-ui-data";
import { CARD, LABEL, stagger } from "./shared";

export function ExperienceCard({ data }: { data: ExperienceCardData }) {
  return (
    <ol className={`${CARD} list-none p-4`}>
      {data.items.map((item, i) => (
        <li key={item.id} className="chat-in relative pb-5 pl-6 last:pb-0" style={stagger(i)}>
          {/* Trunk: the line joins each dot to the next entry */}
          {i < data.items.length - 1 && (
            <span aria-hidden className="absolute left-[5px] top-3.5 bottom-0 w-px bg-border" />
          )}
          <span
            aria-hidden
            className={`absolute left-0 top-1.5 size-[11px] rounded-full border-2 ${
              item.current ? "border-primary bg-primary/30" : "border-muted-foreground/60 bg-background"
            }`}
          />

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={LABEL}>{item.period}</span>
            <span className="rounded-[5px] border border-border px-1.5 py-0.5 font-mono text-[9.5px] uppercase leading-none tracking-[0.1em] text-muted-foreground">
              {item.kindLabel}
            </span>
            {item.current && (
              <span className="inline-flex items-center gap-1 rounded-[5px] bg-primary/15 px-1.5 py-0.5 font-mono text-[9.5px] uppercase leading-none tracking-[0.1em] text-primary-text">
                <span aria-hidden className="chat-dot size-1 rounded-full bg-primary" />
                {data.nowLabel}
              </span>
            )}
          </div>
          <h3 className="mt-1.5 text-[15px] font-semibold leading-snug">{item.title}</h3>
          <p className="text-[13px] leading-snug text-muted-foreground">
            {item.org} · {item.type}
          </p>
          {item.highlights.length > 0 && (
            <ul className="mt-2 space-y-1">
              {item.highlights.map((h) => (
                <li key={h.title} className="flex items-baseline gap-2 text-[13px] leading-snug">
                  <span aria-hidden className="text-primary-text">›</span>
                  <span className="text-body">{h.title}</span>
                  {h.metric && (
                    <span className="shrink-0 rounded-[5px] bg-primary/15 px-1.5 py-0.5 font-mono text-[10.5px] leading-none text-primary-text">
                      {h.metric}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}
