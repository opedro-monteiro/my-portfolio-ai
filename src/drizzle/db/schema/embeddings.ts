import { index, integer, pgTable, text, vector } from 'drizzle-orm/pg-core';
import { resourcesTable } from './resources';

export const embeddings = pgTable(
  'embeddings',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    resourceId: integer('resource_id').references(() => resourcesTable.id, {
      onDelete: 'cascade',
    }),
    content: text('content').notNull(),
    embedding: vector('embedding', { dimensions: 1536 }).notNull(),
  },
  table => [
    index('embeddingIndex').using(
      'hnsw',
      table.embedding.op('vector_cosine_ops'),
    ),
  ],
);
