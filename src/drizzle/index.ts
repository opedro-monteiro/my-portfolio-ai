import "dotenv/config";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";

let instance: NodePgDatabase | undefined;

// Connects on first use, not on import: the build loads /api/chat to collect
// its config and must not need DATABASE_URL to do so.
export function getDb(): NodePgDatabase {
  if (instance) return instance;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  instance = drizzle(url);
  return instance;
}
