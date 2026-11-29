import { useEffect, useRef, type UIEvent } from "react";
import type { ChatStatus, UIMessage } from "ai";

// Close enough to the bottom to keep following the stream
const STICK_THRESHOLD = 80;

/** Follows new content, unless the visitor scrolled up to read */
export function useStickToBottom(messages: UIMessage[], status: ChatStatus) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages, status]);

  const onScroll = (e: UIEvent<HTMLElement>) => {
    const el = e.currentTarget;
    stick.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD;
  };

  const stickToBottom = () => {
    stick.current = true;
  };

  return { scrollRef, onScroll, stickToBottom };
}
