import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as relations from "./relations";
import * as schema from "./schema";

const fullSchema = {
  ...schema,
  ...relations,
};

function createLibsqlClient(): Client {
  const url = process.env.DATABASE_URL;

  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Add DATABASE_URL (e.g. file:./local.db or libsql://your-db.turso.io) to your environment before querying the database."
    );
  }

  const client = createClient({
    url,
    // Optional for local SQLite file URLs; required for Turso cloud databases.
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  });

  // SQLite defaults to foreign_keys=OFF per connection; enable it for local files
  // so composite FKs and ON DELETE constraints match Turso Cloud behaviour.
  if (url.startsWith("file:")) {
    void client.execute("PRAGMA foreign_keys = ON;").catch((err) => {
      console.error("Failed to enable SQLite foreign_keys PRAGMA:", err);
    });
  }

  return client;
}

const globalForDb = globalThis as unknown as {
  __nextBikersLibsqlClient?: Client;
};

/**
 * Reusable libSQL client cached across Next.js dev HMR reloads.
 * Server-side only — never import this module in client components.
 */
export function getDbClient(): Client {
  if (!globalForDb.__nextBikersLibsqlClient) {
    globalForDb.__nextBikersLibsqlClient = createLibsqlClient();
  }
  return globalForDb.__nextBikersLibsqlClient;
}

export type Database = ReturnType<typeof drizzle<typeof fullSchema>>;

let cachedDb: Database | undefined;

/**
 * Lazily initialized Drizzle ORM instance bound to Turso/libSQL.
 * Lazy initialization ensures Next.js builds do not fail when DATABASE_URL
 * is absent in static build environments.
 */
export function getDb(): Database {
  if (!cachedDb) {
    cachedDb = drizzle(getDbClient(), { schema: fullSchema });
  }
  return cachedDb;
}

export { fullSchema as schema };
