import { embed } from "ai";
import { cosineDistance, desc, gt, sql } from "drizzle-orm";
import { getDb } from "@/drizzle";
import { embeddings } from "@/drizzle/db/schema/embeddings";
import { embeddingModel } from "./open-router";

// text-embedding-3-small scores related passages lower than older models did,
// so a high threshold drops relevant chunks
const MIN_SIMILARITY = 0.3;
const MAX_RESULTS = 5;

export async function findRelevantContent(question: string) {
  const { embedding } = await embed({
    model: embeddingModel,
    value: question.replaceAll("\n", " "),
  });

  const similarity = sql<number>`1 - (${cosineDistance(embeddings.embedding, embedding)})`;

  return getDb()
    .select({ content: embeddings.content, similarity })
    .from(embeddings)
    .where(gt(similarity, MIN_SIMILARITY))
    .orderBy(desc(similarity))
    .limit(MAX_RESULTS);
}
