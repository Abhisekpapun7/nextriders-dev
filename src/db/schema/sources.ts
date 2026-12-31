import { sql } from "drizzle-orm";
import {
  index,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { bikeModels } from "./bike-models";
import { bikeVariants } from "./bike-variants";

export const dataSources = sqliteTable(
  "data_sources",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    sourceUrl: text("source_url"),
    sourceType: text("source_type").notNull(),
    reliabilityNotes: text("reliability_notes"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`)
      .$onUpdate(() => new Date().toISOString()),
  },
  (table) => [
    uniqueIndex("data_sources_name_idx").on(table.name),
    index("data_sources_type_idx").on(table.sourceType),
  ]
);

export const bikeModelSources = sqliteTable(
  "bike_model_sources",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    bikeModelId: text("bike_model_id")
      .notNull()
      .references(() => bikeModels.id, { onDelete: "cascade" }),
    dataSourceId: text("data_source_id")
      .notNull()
      .references(() => dataSources.id, { onDelete: "restrict" }),
    sourceUrl: text("source_url").notNull(),
    lastVerifiedAt: text("last_verified_at"),
  },
  (table) => [
    uniqueIndex("bike_model_sources_model_source_url_idx").on(
      table.bikeModelId,
      table.dataSourceId,
      table.sourceUrl
    ),
    index("bike_model_sources_model_id_idx").on(table.bikeModelId),
    index("bike_model_sources_source_id_idx").on(table.dataSourceId),
  ]
);

export const variantSources = sqliteTable(
  "variant_sources",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    variantId: text("variant_id")
      .notNull()
      .references(() => bikeVariants.id, { onDelete: "cascade" }),
    dataSourceId: text("data_source_id")
      .notNull()
      .references(() => dataSources.id, { onDelete: "restrict" }),
    sourceUrl: text("source_url").notNull(),
    lastVerifiedAt: text("last_verified_at"),
  },
  (table) => [
    uniqueIndex("variant_sources_variant_source_url_idx").on(
      table.variantId,
      table.dataSourceId,
      table.sourceUrl
    ),
    index("variant_sources_variant_id_idx").on(table.variantId),
    index("variant_sources_source_id_idx").on(table.dataSourceId),
  ]
);

export type DataSource = typeof dataSources.$inferSelect;
export type NewDataSource = typeof dataSources.$inferInsert;
export type BikeModelSource = typeof bikeModelSources.$inferSelect;
export type NewBikeModelSource = typeof bikeModelSources.$inferInsert;
export type VariantSource = typeof variantSources.$inferSelect;
export type NewVariantSource = typeof variantSources.$inferInsert;
