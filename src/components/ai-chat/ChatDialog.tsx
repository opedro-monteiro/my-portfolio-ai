"use client";

import { useRef } from "react";
import { useTranslations } from "next-intl";
import type { ChatProjectId } from "@/lib/ai/chat-limits";
import { ChatComposer } from "./dialog/ChatComposer";
import { ChatContextBar } from "./dialog/ChatContextBar";
import { ChatEmptyState } from "./dialog/ChatEmptyState";
import { ChatHeader } from "./dialog/ChatHeader";
import { ChatMessageList } from "./dialog/ChatMessageList";
import { useChatSession } from "./hooks/useChatSession";
import { useModalDialog } from "./hooks/useModalDialog";
import { useStickToBottom } from "./hooks/useStickToBottom";

export function ChatDialog({
  open,
  projectId,
  onClose,
  onClearProject,
}: {
  open: boolean;
  projectId?: ChatProjectId;
  onClose: () => void;
  onClearProject: () => void;
}) {
  const tp = useTranslations("Projects");
  const projectName = projectId ? tp(`items.${projectId}.name`) : undefined;

  const input = useRef<HTMLTextAreaElement>(null);
  const { dialogRef, panelRef } = useModalDialog(open, input);
  const {
    messages,
    status,
    error,
    busy,
    text,
    setText,
    send,
    retry,
    reset,
    stop,
  } = useChatSession(projectId);
  const { scrollRef, onScroll, stickToBottom } = useStickToBottom(
    messages,
    status,
  );

  const ask = (question: string) => {
    if (send(question)) stickToBottom();
  };

  const startOver = () => {
    reset();
    input.current?.focus();
  };

  return (
    <dialog
      ref={dialogRef}
      data-lenis-prevent
      aria-labelledby="chat-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 text-foreground backdrop:bg-black/70 backdrop:backdrop-blur-sm sm:m-auto sm:h-[min(760px,88svh)] sm:w-[min(680px,94vw)]"
    >
      <div
        ref={panelRef}
        className="flex h-full flex-col overflow-hidden border-border bg-background sm:rounded-2xl sm:border sm:shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]"
      >
        <ChatHeader
          titleId="chat-title"
          canReset={messages.length > 0}
          onReset={startOver}
          onClose={onClose}
        />

        {projectName && (
          <ChatContextBar projectName={projectName} onClear={onClearProject} />
        )}

        {/* Conversation */}
        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-busy={busy}
          onScroll={onScroll}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5"
        >
          {messages.length === 0 ? (
            <ChatEmptyState projectName={projectName} onAsk={ask} />
          ) : (
            <ChatMessageList
              messages={messages}
              status={status}
              error={error}
              onRetry={retry}
              onLeave={onClose}
            />
          )}
        </div>

        <ChatComposer
          inputRef={input}
          value={text}
          busy={busy}
          onChange={setText}
          onSend={ask}
          onStop={stop}
        />
      </div>
    </dialog>
  );
}
