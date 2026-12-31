import { config } from "dotenv";
import type { Config } from "drizzle-kit";

// Load Next.js .env.local first, then fall back to .env for standard CLI usage.
config({ path: ".env.local" });
config();

export default {
  dialect: "turso",
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "file:./local.db",
    authToken: process.env.DATABASE_AUTH_TOKEN,
  },
  strict: true,
  verbose: true,
} satisfies Config;
