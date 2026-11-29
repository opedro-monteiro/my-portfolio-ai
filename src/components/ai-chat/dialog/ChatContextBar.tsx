import { useTranslations } from "next-intl";
import { FOCUS } from "../cards/shared";
import { LABEL } from "./styles";

/** Shows which project the conversation is focused on */
export function ChatContextBar({
  projectName,
  onClear,
}: {
  projectName: string;
  onClear: () => void;
}) {
  const t = useTranslations("Chat");

  return (
    <div className="flex items-center gap-2 border-b border-border bg-secondary/50 px-4 py-2 sm:px-5">
      <span className={LABEL}>{t("contextLabel")}</span>
      <span className="text-[13px] font-medium">{projectName}</span>
      <button
        type="button"
        onClick={onClear}
        className={`ml-auto rounded-md px-2 py-1 text-[12px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground ${FOCUS}`}
      >
        {t("clearContext")}
      </button>
    </div>
  );
}
