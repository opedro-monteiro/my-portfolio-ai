import { useTranslations } from "next-intl";
import { FOCUS } from "../cards/shared";
import { CloseIcon, ResetIcon, SparklesIcon } from "./icons";

const ICON_BUTTON = `inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-40 ${FOCUS}`;

export function ChatHeader({
  titleId,
  canReset,
  onReset,
  onClose,
}: {
  titleId: string;
  canReset: boolean;
  onReset: () => void;
  onClose: () => void;
}) {
  const t = useTranslations("Chat");

  return (
    <div className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
      <span
        aria-hidden
        className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/15 text-primary-text"
      >
        <SparklesIcon />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h2
            id={titleId}
            className="truncate font-sans text-[15px] font-semibold leading-tight"
          >
            {t("title")}
          </h2>
          <span className="hidden shrink-0 sm:inline-block rounded-[5px] border border-border px-1.5 py-0.5 font-mono text-[10px] uppercase leading-none tracking-[0.1em] text-muted-foreground">
            {t("badge")}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>
      <button
        type="button"
        onClick={onReset}
        disabled={!canReset}
        aria-label={t("reset")}
        title={t("reset")}
        className={ICON_BUTTON}
      >
        <ResetIcon />
      </button>
      <button
        type="button"
        onClick={onClose}
        aria-label={t("close")}
        title={t("close")}
        className={ICON_BUTTON}
      >
        <CloseIcon />
      </button>
    </div>
  );
}
