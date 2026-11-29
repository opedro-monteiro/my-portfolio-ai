import { useTranslations } from "next-intl";
import { FOCUS } from "../cards/shared";
import { AssistantAvatar } from "./AssistantAvatar";
import { LABEL } from "./styles";

const GENERAL = ["s1", "s2", "s3", "s4"] as const;
const PROJECT = ["s1", "s2", "s3"] as const;

/** Greeting and suggested questions, about the focused project when there is one */
export function ChatEmptyState({
  projectName,
  onAsk,
}: {
  projectName?: string;
  onAsk: (question: string) => void;
}) {
  const t = useTranslations("Chat");

  const suggestions = projectName
    ? PROJECT.map((key) => ({
        key,
        question: t(`project.${key}`, { name: projectName }),
      }))
    : GENERAL.map((key) => ({ key, question: t(`general.${key}`) }));

  return (
    <div className="flex h-full flex-col justify-end gap-5">
      <div className="chat-in flex items-start gap-3">
        <AssistantAvatar className="mt-0.5" />
        <p className="max-w-[46ch] text-[15px] leading-[1.55] text-pretty">
          {projectName
            ? t("greetingProject", { name: projectName })
            : t("greeting")}
        </p>
      </div>
      <div>
        <p className={`${LABEL} mb-2`}>{t("suggestionsLabel")}</p>
        <ul className="flex flex-wrap gap-2">
          {suggestions.map(({ key, question }, i) => (
            <li
              key={key}
              className="chat-in"
              style={{ animationDelay: `${80 + i * 50}ms` }}
            >
              <button
                type="button"
                onClick={() => onAsk(question)}
                className={`rounded-[10px] border border-border bg-secondary/60 px-3 py-2 text-left text-[13.5px] leading-snug transition-[border-color,background-color] hover:border-primary/50 hover:bg-secondary ${FOCUS}`}
              >
                {question}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
