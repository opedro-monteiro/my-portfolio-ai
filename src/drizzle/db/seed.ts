import { readFile } from "node:fs/promises";
import { embedMany } from "ai";
import { config } from "dotenv";
import { like } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { extractText, getDocumentProxy } from "unpdf";
import { embeddingModel } from "../../lib/ai/open-router";
import { resourcesTable } from "./schema/resources";
import { embeddings } from "./schema/embeddings";

config({ path: ".env.local" });

const CHUNK_SIZE = 1200;
const CHUNK_OVERLAP = 200;

const SOURCES = [
  { label: "Resume", path: "public/AI-Applied-resume.pdf" },
  { label: "LinkedIn Profile", path: "public/Linkedin-Profile.pdf" },
];

async function readPdf(path: string): Promise<string> {
  const pdf = await getDocumentProxy(new Uint8Array(await readFile(path)));
  const { text } = await extractText(pdf, { mergePages: true });

  return text
    .replace(/^Page \d+ of \d+$/gm, "")
    .replace(/(?<=[\p{L}\d])•(?=[\p{L}\d])/gu, "-")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

// Groups whole lines up to CHUNK_SIZE, repeating the last lines in the next
// chunk so that a sentence or job entry is not cut off from its context
function splitIntoChunks(text: string): string[] {
  const chunks: string[] = [];
  let lines: string[] = [];

  for (const line of text.split("\n")) {
    if (lines.length && [...lines, line].join("\n").length > CHUNK_SIZE) {
      chunks.push(lines.join("\n"));

      const overlap: string[] = [];

      for (const previous of lines.toReversed()) {
        if ([previous, ...overlap].join("\n").length > CHUNK_OVERLAP) break;
        overlap.unshift(previous);
      }

      lines = overlap;
    }

    lines.push(line);
  }

  if (lines.length) chunks.push(lines.join("\n"));

  return chunks;
}

async function loadDocuments() {
  return Promise.all(
    SOURCES.map(async ({ label, path }) => {
      const header = `Source: ${label}`;
      const text = await readPdf(path);

      return {
        header,
        content: `${header}\n${text}`,
        // The header goes in every chunk so the model knows where it came from
        chunks: splitIntoChunks(text).map(chunk => `${header}\n${chunk}`),
      };
    }),
  );
}

async function seed() {
  const documents = await loadDocuments();

  for (const { header, chunks } of documents)
    console.log(`${header}: ${chunks.length} chunks`);

  if (process.argv.includes("--dry-run")) {
    console.log(documents.flatMap(({ chunks }) => chunks).join("\n\n-----\n\n"));
    return;
  }

  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL is missing in .env.local");

  // Embeddings are generated before the transaction to keep it short
  const embedded = await Promise.all(
    documents.map(async document => {
      const result = await embedMany({
        model: embeddingModel,
        values: document.chunks,
      });

      return { ...document, vectors: result.embeddings };
    }),
  );

  const db = drizzle(process.env.DATABASE_URL);

  try {
    await db.transaction(async tx => {
      for (const { header, content, chunks, vectors } of embedded) {
        // Replaces the previous version of this source only. The embeddings
        // are removed by the cascade on resource_id
        await tx
          .delete(resourcesTable)
          .where(like(resourcesTable.content, `${header}\n%`));

        const [resource] = await tx
          .insert(resourcesTable)
          .values({ content })
          .returning({ id: resourcesTable.id });

        await tx.insert(embeddings).values(
          chunks.map((chunk, index) => ({
            resourceId: resource.id,
            content: chunk,
            embedding: vectors[index],
          })),
        );
      }
    });
  } finally {
    await db.$client.end();
  }

  console.log("Seed completed.");
}

seed().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
