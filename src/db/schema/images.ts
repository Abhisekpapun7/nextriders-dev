import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { bikeModels } from "./bike-models";
import { bikeVariants } from "./bike-variants";
import { colours } from "./colours";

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
  ]
);

export type BikeImage = typeof bikeImages.$inferSelect;
export type NewBikeImage = typeof bikeImages.$inferInsert;
