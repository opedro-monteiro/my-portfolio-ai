"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { ContactCardData } from "@/lib/ai/chat-ui-data";
import { ArrowUpRightIcon, CARD, FOCUS, LINK_BUTTON, stagger } from "./shared";

export function ContactCard({ data, onLeave }: { data: ContactCardData; onLeave: () => void }) {
  const t = useTranslations("Chat.cards");
  const router = useRouter();

  const goToForm = () => {
    onLeave();
    const form = document.getElementById("contact");
    if (form) form.scrollIntoView({ behavior: "smooth" });
    else router.push("/#contact");
  };

  return (
    <div className={CARD}>
      <ul className="divide-y divide-border">
        {data.channels.map((c, i) => (
          <li key={c.id} className="chat-in" style={stagger(i)}>
            <a
              href={c.href}
              target={c.id === "email" ? undefined : "_blank"}
              rel="noopener noreferrer"
              className={`group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary ${FOCUS}`}
            >
              <Image src={c.icon} alt="" width={30} height={30} className="shrink-0 rounded-[7px]" />
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium leading-tight">{c.label}</span>
                <span className="block truncate text-[12.5px] leading-snug text-muted-foreground">{c.handle}</span>
              </span>
              <span className="text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-text">
                <ArrowUpRightIcon />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="chat-in flex flex-wrap gap-2 border-t border-border p-3" style={stagger(data.channels.length)}>
        <button type="button" onClick={goToForm} className={`${LINK_BUTTON} bg-primary font-semibold text-primary-foreground hover:brightness-110`}>
          {t("form")}
        </button>
        <a href={data.resumeUrl} download="Pedro-Monteiro-Resume.pdf" className={`${LINK_BUTTON} border border-foreground/20 hover:border-foreground/40 hover:bg-secondary`}>
          {t("resume")}
        </a>
      </div>
    </div>
  );
}
