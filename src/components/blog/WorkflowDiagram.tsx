import { useTranslations } from "next-intl";
import { LABEL, pad } from "./shared";

const STEPS = ["ground", "grill", "tickets", "orchestrate", "review"] as const;

/** The five steps of the "How I use AI" post, in order. Plain markup so it follows the theme tokens. */
export function WorkflowDiagram() {
  const t = useTranslations("Blog.diagram");

  return (
    <figure className="mb-14">
      <ol className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-5">
        {STEPS.map((step, i) => (
          <li key={step} className="relative flex flex-col gap-2 bg-background p-4 sm:min-h-[132px]">
            <span className="font-mono text-[11px] font-medium text-primary-text">{pad(i + 1)}</span>
            <span className="font-sans text-[15px] font-bold leading-[1.2] tracking-[-0.01em]">
              {t(`steps.${step}.title`)}
            </span>
            <span className="text-[12.5px] leading-[1.45] text-muted-foreground">
              {t(`steps.${step}.detail`)}
            </span>
            {i < STEPS.length - 1 && (
              <span
                aria-hidden
                className="absolute right-3 top-4 rotate-90 font-mono sm:rotate-0 text-[12px] text-foreground/25 sm:-right-[7px] sm:top-1/2 sm:z-10 sm:flex sm:size-[13px] sm:-translate-y-1/2 sm:items-center sm:justify-center sm:rounded-full sm:border sm:border-border sm:bg-background sm:text-[9px]"
              >
                →
              </span>
            )}
          </li>
        ))}
      </ol>
      <figcaption className={`${LABEL} mt-3`}>{t("caption")}</figcaption>
    </figure>
  );
}
