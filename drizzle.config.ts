import { config } from "dotenv";
import type { Config } from "drizzle-kit";

// Load Next.js .env.local first, then fall back to .env for standard CLI usage.
config({ path: ".env.local" });
config();

const databaseUrl = process.env.DATABASE_URL ?? "file:./local.db";
const isLocalFile = databaseUrl.startsWith("file:");

export default {
  dialect: isLocalFile ? "sqlite" : "turso",
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  dbCredentials: isLocalFile
    ? { url: databaseUrl }
    : {
        url: databaseUrl,
        authToken: process.env.DATABASE_AUTH_TOKEN,
      },
  strict: true,
  verbose: true,
} satisfies Config;
