import { SparklesIcon } from "./icons";

export function AssistantAvatar({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`${className} flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary-text`}
    >
      <SparklesIcon className="size-3.5" />
    </span>
  );
}
