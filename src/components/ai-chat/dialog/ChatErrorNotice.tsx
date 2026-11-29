import { useTranslations } from "next-intl";
import { FOCUS } from "../cards/shared";

const isRateLimitError = (error: Error) =>
  error.message.includes("Too many requests");

/** List item for a failed answer. Retrying is pointless while rate limited */
export function ChatErrorNotice({
  error,
  onRetry,
}: {
  error: Error;
  onRetry: () => void;
}) {
  const t = useTranslations("Chat");
  const rateLimited = isRateLimitError(error);

  return (
    <li
      role="alert"
      className="chat-in flex flex-wrap items-center gap-3 rounded-[10px] border border-red-400/50 bg-red-400/10 px-3.5 py-2.5 text-[14px]"
    >
      <span className="flex-1">
        {rateLimited ? t("rateLimit") : t("error")}
      </span>
      {!rateLimited && (
        <button
          type="button"
          onClick={onRetry}
          className={`rounded-md border border-border px-2.5 py-1 text-[13px] font-medium hover:bg-secondary ${FOCUS}`}
        >
          {t("retry")}
        </button>
      )}
    </li>
  );
}
