import type { ChatStatus, UIMessage } from "ai";
import { ChatMessage } from "../ChatMessage";
import { ChatErrorNotice } from "./ChatErrorNotice";
import { ChatTypingIndicator } from "./ChatTypingIndicator";

export function ChatMessageList({
  messages,
  status,
  error,
  onRetry,
  onLeave,
}: {
  messages: UIMessage[];
  status: ChatStatus;
  error?: Error;
  onRetry: () => void;
  onLeave: () => void;
}) {
  const last = messages.at(-1);
  const waiting = status === "submitted" && last?.role === "user";

  return (
    <ol className="flex list-none flex-col gap-5 p-0">
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          message={message}
          streaming={status === "streaming" && message.id === last?.id}
          onLeave={onLeave}
        />
      ))}
      {waiting && <ChatTypingIndicator />}
      {error && <ChatErrorNotice error={error} onRetry={onRetry} />}
    </ol>
  );
}
