import { createOpenRouter } from "@openrouter/ai-sdk-provider";

// The key is read from OPENROUTER_API_KEY when a request is made, so scripts
// that load .env.local after their imports (like the seed) still get it
export const openrouter = createOpenRouter();

export const CHAT_MODEL = "openai/gpt-4.1-mini";

// Must return vectors with the same size as embeddings.embedding (1536).
// The seed and the search must use the same model, or the vectors do not match
export const embeddingModel = openrouter.textEmbeddingModel(
  "openai/text-embedding-3-small",
);
