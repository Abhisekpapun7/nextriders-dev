import { sql } from "drizzle-orm";
import {
  check,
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
    /** Base ex-showroom price stored as integer INR (no floating point). */
    exShowroomPrice: integer("ex_showroom_price"),
    isAvailable: integer("is_available", { mode: "boolean" })
      .notNull()
      .default(true),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(current_timestamp)`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(current_timestamp)`)
      .$onUpdate(() => new Date().toISOString()),
  },
  (table) => [
    uniqueIndex("bike_variants_model_slug_idx").on(
      table.bikeModelId,
      table.slug
    ),
    uniqueIndex("bike_variants_variant_code_idx").on(table.variantCode),
    index("bike_variants_model_id_idx").on(table.bikeModelId),
    index("bike_variants_is_available_idx").on(table.isAvailable),
    check(
      "bike_variants_ex_showroom_non_negative",
      sql`${table.exShowroomPrice} IS NULL OR ${table.exShowroomPrice} >= 0`
    ),
  ]
);

export type BikeVariant = typeof bikeVariants.$inferSelect;
export type NewBikeVariant = typeof bikeVariants.$inferInsert;
