import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { bikeModels } from "./bike-models";

export const bikeVariants = sqliteTable(
  "bike_variants",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    bikeModelId: text("bike_model_id")
      .notNull()
      .references(() => bikeModels.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    variantCode: text("variant_code"),
    isAvailable: integer("is_available", { mode: "boolean" })
      .notNull()
      .default(true),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`)
      .$onUpdate(() => new Date().toISOString()),
  },
  (table) => [
    // Parent key required for bike_images composite FK (variant_id, bike_model_id).
    uniqueIndex("bike_variants_id_model_idx").on(table.id, table.bikeModelId),
    uniqueIndex("bike_variants_model_slug_idx").on(
      table.bikeModelId,
      table.slug
    ),
    uniqueIndex("bike_variants_variant_code_idx").on(table.variantCode),
    index("bike_variants_model_id_idx").on(table.bikeModelId),
    index("bike_variants_is_available_idx").on(table.isAvailable),
  ]
);

export type BikeVariant = typeof bikeVariants.$inferSelect;
export type NewBikeVariant = typeof bikeVariants.$inferInsert;
