import { sql } from "drizzle-orm";
import {
  check,
  foreignKey,
  index,
  integer,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";
import { bikeModels } from "./bike-models";
import { bikeVariants } from "./bike-variants";
import { colours, variantColours } from "./colours";

export const bikeImages = sqliteTable(
  "bike_images",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    bikeModelId: text("bike_model_id")
      .notNull()
      .references(() => bikeModels.id, { onDelete: "cascade" }),
    variantId: text("variant_id").references(() => bikeVariants.id, {
      onDelete: "set null",
    }),
    colourId: text("colour_id").references(() => colours.id, {
      onDelete: "set null",
    }),
    /** ImageKit CDN URL (never store binary image data in SQLite). */
    imageUrl: text("image_url").notNull(),
    altText: text("alt_text").notNull(),
    imageType: text("image_type").notNull(),
    displayOrder: integer("display_order").notNull().default(0),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(current_timestamp)`),
  },
  (table) => [
    index("bike_images_model_id_idx").on(table.bikeModelId),
    index("bike_images_variant_id_idx").on(table.variantId),
    index("bike_images_colour_id_idx").on(table.colourId),
    index("bike_images_model_order_idx").on(
      table.bikeModelId,
      table.displayOrder
    ),
    index("bike_images_variant_colour_idx").on(table.variantId, table.colourId),
    // Enforces that any (variant_id, colour_id) pair actually exists in variant_colours.
    // SQLite MATCH SIMPLE permits (NULL, NULL) for model-level and (variant_id, NULL) for variant-level images.
    foreignKey({
      name: "bike_images_variant_colour_fk",
      columns: [table.variantId, table.colourId],
      foreignColumns: [variantColours.variantId, variantColours.colourId],
    }).onDelete("set null"),
    // Disallow orphan colour_id without an associated variant_id.
    check(
      "bike_images_colour_requires_variant",
      sql`${table.colourId} IS NULL OR ${table.variantId} IS NOT NULL`
    ),
  ]
);

export type BikeImage = typeof bikeImages.$inferSelect;
export type NewBikeImage = typeof bikeImages.$inferInsert;
