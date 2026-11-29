"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { ChatProjectId } from "@/lib/ai/chat-limits";
import { ChatDialog } from "./ChatDialog";

type OpenChat = (options?: { projectId?: ChatProjectId }) => void;

const ChatContext = createContext<OpenChat | null>(null);

export function useOpenChat(): OpenChat {
  const open = useContext(ChatContext);
  if (!open) throw new Error("useOpenChat must be used inside <ChatProvider>");
  return open;
}

/** One chat for the whole site: any button can open it, with or without a project in focus. */
export function ChatProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [projectId, setProjectId] = useState<ChatProjectId | undefined>();

  const openChat = useCallback<OpenChat>((options) => {
    // The general buttons keep the current focus; a project button switches to it
    if (options?.projectId) setProjectId(options.projectId);
    setOpen(true);
  }, []);

  const value = useMemo(() => openChat, [openChat]);

  return (
    <ChatContext.Provider value={value}>
      {children}
      <ChatDialog
        open={open}
        projectId={projectId}
        onClose={() => setOpen(false)}
        onClearProject={() => setProjectId(undefined)}
      />
    </ChatContext.Provider>
  );
}
