import { useTranslations } from "next-intl";
import { AssistantAvatar } from "./AssistantAvatar";

/** List item shown between sending a question and the first token of the answer */
export function ChatTypingIndicator() {
  const t = useTranslations("Chat");

  return (
    <li className="chat-in flex items-center gap-3" aria-label={t("thinking")}>
      <AssistantAvatar />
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
  );
}
