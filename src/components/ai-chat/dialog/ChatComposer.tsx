import type { FormEvent, KeyboardEvent, Ref } from "react";
import { useTranslations } from "next-intl";
import { MAX_QUESTION_LENGTH } from "@/lib/ai/chat-limits";
import { FOCUS } from "../cards/shared";
import { SendIcon, StopIcon } from "./icons";

export function ChatComposer({
  inputRef,
  value,
  busy,
  onChange,
  onSend,
  onStop,
}: {
  inputRef: Ref<HTMLTextAreaElement>;
  value: string;
  busy: boolean;
  onChange: (value: string) => void;
  onSend: (value: string) => void;
  onStop: () => void;
}) {
  const t = useTranslations("Chat");
  const nearLimit = value.length > MAX_QUESTION_LENGTH * 0.8;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSend(value);
  };

  // Enter sends, Shift+Enter breaks the line
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    e.preventDefault();
    onSend(value);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="border-t border-border px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-5"
    >
      <div className="flex items-end gap-2 rounded-[12px] border border-border bg-secondary/40 p-1.5 pl-3.5 transition-[border-color,box-shadow] duration-200 focus-within:border-primary/70 focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_18%,transparent)]">
        <label htmlFor="chat-input" className="sr-only">
          {t("inputLabel")}
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          rows={1}
          value={value}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder={t("placeholder")}
          onChange={(e) => onChange(e.currentTarget.value)}
          onKeyDown={onKeyDown}
          className="max-h-40 min-h-9 flex-1 resize-none bg-transparent py-2 text-[15px] leading-[1.4] text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground/70"
        />
        {busy ? (
          <button
            type="button"
            onClick={onStop}
            aria-label={t("stop")}
            title={t("stop")}
            className={`inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] border border-border bg-background text-foreground hover:bg-secondary ${FOCUS}`}
          >
            <StopIcon />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!value.trim()}
            aria-label={t("send")}
            title={t("send")}
            className={`inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-primary text-primary-foreground transition hover:brightness-110 disabled:opacity-40 ${FOCUS}`}
          >
            <SendIcon />
          </button>
        )}
      </div>
      <div className="mt-2 flex items-start justify-between gap-3 text-[11.5px] leading-snug text-muted-foreground">
        <p className="text-pretty">{t("disclaimer")}</p>
        <p className="hidden shrink-0 font-mono sm:block" aria-live="polite">
          {nearLimit ? `${value.length}/${MAX_QUESTION_LENGTH}` : t("hint")}
        </p>
      </div>
    </form>
  );
}
