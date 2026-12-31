import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const cities = sqliteTable(
  "cities",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    state: text("state").notNull(),
    stateCode: text("state_code").notNull(),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  },
  (table) => [
    uniqueIndex("cities_slug_idx").on(table.slug),
    index("cities_state_code_idx").on(table.stateCode),
    index("cities_is_active_idx").on(table.isActive),
  ]
);

export type City = typeof cities.$inferSelect;
export type NewCity = typeof cities.$inferInsert;
