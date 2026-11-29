import type { UIMessage } from "ai";
import { z } from "zod";
import { CHAT_LOCALES, CHAT_PROJECTS, MAX_QUESTION_LENGTH, type ChatContext } from "./chat-limits";

const MAX_BODY_BYTES = 200_000;
const MAX_HISTORY_MESSAGES = 10;
const MAX_ANSWER_LENGTH = 4000;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_PER_CLIENT = 10;
const MAX_TRACKED_CLIENTS = 5000;

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        id: z.string().max(100),
        // "system" is rejected: only the server defines instructions
        role: z.enum(["user", "assistant"]),
        parts: z
          .array(z.object({ type: z.string(), text: z.string().optional() }))
          .max(50),
      }),
    )
    .min(1)
    .max(200),
  // Only ids from a fixed list: the server looks up the text itself
  locale: z.enum(CHAT_LOCALES).catch("en"),
  projectId: z.enum(CHAT_PROJECTS).optional().catch(undefined),
});

type ParsedRequest =
  | { ok: true; messages: UIMessage[]; context: ChatContext }
  | { ok: false; status: 400 | 413; error: string };

// The history comes from the browser and cannot be trusted. It is rebuilt with
// text parts only, so forged tool calls and tool results never reach the model
export function parseChatRequest(body: string): ParsedRequest {
  if (Buffer.byteLength(body) > MAX_BODY_BYTES)
    return { ok: false, status: 413, error: "Request is too large." };

  let json: unknown;

  try {
    json = JSON.parse(body);
  } catch {
    return { ok: false, status: 400, error: "Invalid request." };
  }

  const parsed = requestSchema.safeParse(json);

  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user")
    return { ok: false, status: 400, error: "Invalid request." };

  const messages: UIMessage[] = [];

  for (const { id, role, parts } of parsed.data.messages.slice(
    -MAX_HISTORY_MESSAGES,
  )) {
    const text = parts
      .map(part => (part.type === "text" ? (part.text ?? "") : ""))
      .join("")
      .trim();

    if (role === "user" && text.length > MAX_QUESTION_LENGTH)
      return { ok: false, status: 400, error: "Message is too long." };

    if (text)
      messages.push({
        id,
        role,
        parts: [{ type: "text", text: text.slice(0, MAX_ANSWER_LENGTH) }],
      });
  }

  if (messages.at(-1)?.role !== "user")
    return { ok: false, status: 400, error: "Message is empty." };

  const { locale, projectId } = parsed.data;

  return { ok: true, messages, context: { locale, projectId } };
}

const requestLog = new Map<string, number[]>();

// Best effort only: the counter lives in the memory of one server instance.
// In production, pair it with a Vercel Firewall rate limit rule on /api/chat
export function isRateLimited(clientId: string, now = Date.now()): boolean {
  const recent = (requestLog.get(clientId) ?? []).filter(
    timestamp => now - timestamp < RATE_LIMIT_WINDOW_MS,
  );
  const limited = recent.length >= RATE_LIMIT_PER_CLIENT;

  if (!limited) recent.push(now);

  // Reinserting keeps the Map ordered by last use, so the oldest is evicted
  requestLog.delete(clientId);
  requestLog.set(clientId, recent);

  if (requestLog.size > MAX_TRACKED_CLIENTS)
    requestLog.delete(requestLog.keys().next().value!);

  return limited;
}

// On Vercel these headers are set by the platform. Behind another proxy, make
// sure it overwrites them, otherwise a client can fake its address
export function getClientId(headers: Headers): string {
  return (
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}
