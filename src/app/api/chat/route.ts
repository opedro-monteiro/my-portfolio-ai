import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  isStepCount,
} from "ai";
import {
  getClientId,
  isRateLimited,
  parseChatRequest,
} from "@/lib/ai/chat-guard";
import { createChatTools } from "@/lib/ai/chat-tools";
import { buildInstructions } from "@/lib/ai/chat-prompt";
import { CHAT_MODEL, openrouter } from "@/lib/ai/open-router";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

// Caps what a single model call can cost. Reasoning tokens count against it
const MAX_OUTPUT_TOKENS = 1000;

export async function POST(req: Request) {
  if (isRateLimited(getClientId(req.headers)))
    return Response.json(
      { error: "Too many requests. Try again in a minute." },
      { status: 429, headers: { "Retry-After": "60" } },
    );

  const request = parseChatRequest(await req.text());

  if (!request.ok)
    return Response.json({ error: request.error }, { status: request.status });

  const result = streamText({
    model: openrouter.chat(CHAT_MODEL),
    messages: await convertToModelMessages(request.messages),
    // search, show a card, then answer
    stopWhen: isStepCount(4),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    abortSignal: req.signal,
    instructions: buildInstructions(request.context),
    tools: createChatTools(request.context),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
