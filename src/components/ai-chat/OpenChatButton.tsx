"use client";

import type { ComponentProps } from "react";
import type { ChatProjectId } from "@/lib/ai/chat-limits";
import { useOpenChat } from "./ChatProvider";

/** A button that opens the site chat. Lets server components open it too. */
export function OpenChatButton({
  projectId,
  onClick,
  ...props
}: { projectId?: ChatProjectId } & Omit<ComponentProps<"button">, "type">) {
  const openChat = useOpenChat();

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={(e) => {
        onClick?.(e);
        openChat({ projectId });
      }}
      {...props}
    />
  );
}
