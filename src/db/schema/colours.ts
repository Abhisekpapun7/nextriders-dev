import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { bikeVariants } from "./bike-variants";

export const colours = sqliteTable(
  "colours",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    hexCode: text("hex_code"),
    finishType: text("finish_type"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
  },
  (table) => [uniqueIndex("colours_slug_idx").on(table.slug)]
);

export const variantColours = sqliteTable(
  "variant_colours",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    variantId: text("variant_id")
      .notNull()
      .references(() => bikeVariants.id, { onDelete: "cascade" }),
    colourId: text("colour_id")
      .notNull()
      .references(() => colours.id, { onDelete: "restrict" }),
    /** ImageKit URL referencing the variant rendered in this colour. */
    colourImage: text("colour_image"),
    isAvailable: integer("is_available", { mode: "boolean" })
      .notNull()
      .default(true),
  },
  (table) => [
    uniqueIndex("variant_colours_variant_colour_idx").on(
      table.variantId,
      table.colourId
    ),
    index("variant_colours_variant_id_idx").on(table.variantId),
    index("variant_colours_colour_id_idx").on(table.colourId),
  ]
);

export type Colour = typeof colours.$inferSelect;
export type NewColour = typeof colours.$inferInsert;
export type VariantColour = typeof variantColours.$inferSelect;
export type NewVariantColour = typeof variantColours.$inferInsert;
