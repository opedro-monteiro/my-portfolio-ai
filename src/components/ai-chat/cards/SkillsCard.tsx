import { useTranslations } from "next-intl";
import type { SkillsCardData } from "@/lib/ai/chat-ui-data";
import { CARD, LABEL, TechIcon, stagger } from "./shared";

export function SkillsCard({ data }: { data: SkillsCardData }) {
  const t = useTranslations("Chat.cards");
  let i = 0;

  return (
    <div className={`${CARD} divide-y divide-border`}>
      {data.groups.map((group) => (
        <section key={group.id} aria-label={group.title} className="p-4">
          <h3 className={`${LABEL} mb-2.5`}>{group.title}</h3>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {group.techs.map((tech) => (
              <li
                key={tech.name}
                className="chat-in flex items-center gap-2.5 rounded-[9px] border border-border bg-background/60 px-2.5 py-2"
                style={stagger(i++)}
              >
                {tech.icon ? (
                  <TechIcon icon={tech.icon} size={22} />
                ) : (
                  <span aria-hidden className="flex size-[22px] shrink-0 items-center justify-center rounded-[5px] bg-primary/15 font-mono text-[9px] font-semibold text-primary-text">
                    {tech.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium leading-tight">{tech.name}</p>
                  {tech.usedIn.length > 0 && (
                    <p className="truncate text-[11.5px] leading-snug text-muted-foreground">
                      <span className="sr-only">{t("usedIn")}: </span>
                      {tech.usedIn.join(" · ")}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
