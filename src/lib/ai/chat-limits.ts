// Shared by the chat UI and the API route, so keep it free of server-only code
export const MAX_QUESTION_LENGTH = 1000;

export const CHAT_LOCALES = ["en", "pt-br"] as const;
export const CHAT_PROJECTS = ["smartvidros", "lionx", "rag", "imgringo"] as const;

export type ChatLocale = (typeof CHAT_LOCALES)[number];
export type ChatProjectId = (typeof CHAT_PROJECTS)[number];

export type ChatContext = { locale: ChatLocale; projectId?: ChatProjectId };
