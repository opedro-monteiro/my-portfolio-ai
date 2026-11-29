import { useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { useLocale } from "next-intl";
import {
  CHAT_LOCALES,
  MAX_QUESTION_LENGTH,
  type ChatLocale,
  type ChatProjectId,
} from "@/lib/ai/chat-limits";

const toChatLocale = (locale: string): ChatLocale =>
  (CHAT_LOCALES as readonly string[]).includes(locale)
    ? (locale as ChatLocale)
    : "en";

/** Conversation state: the messages, the draft question and what can be done with them */
export function useChatSession(projectId?: ChatProjectId) {
  const locale = toChatLocale(useLocale());
  const [text, setText] = useState("");

  // useChat posts to /api/chat by default. The context goes with each request
  const {
    messages,
    sendMessage,
    status,
    stop,
    error,
    regenerate,
    setMessages,
    clearError,
  } = useChat();
  const body = { locale, projectId };

  const busy = status === "submitted" || status === "streaming";

  // A new project in focus starts a new conversation
  const lastProject = useRef(projectId);
  useEffect(() => {
    if (lastProject.current === projectId) return;
    lastProject.current = projectId;
    stop();
    setMessages([]);
    clearError();
  }, [projectId, stop, setMessages, clearError]);

  /** Returns whether the question was actually sent */
  const send = (value: string) => {
    const question = value.trim().slice(0, MAX_QUESTION_LENGTH);
    if (!question || busy) return false;
    clearError();
    sendMessage({ text: question }, { body });
    setText("");
    return true;
  };

  const retry = () => regenerate({ body });

  const reset = () => {
    stop();
    setMessages([]);
    clearError();
    setText("");
  };

  return {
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
  };
}
