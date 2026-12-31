import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { bikeModels } from "./bike-models";

export const features = sqliteTable(
  "features",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    category: text("category").notNull(),
    description: text("description"),
  },
  (table) => [
    uniqueIndex("features_slug_idx").on(table.slug),
    index("features_category_idx").on(table.category),
  ]
);

export const modelFeatures = sqliteTable(
  "model_features",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    bikeModelId: text("bike_model_id")
      .notNull()
      .references(() => bikeModels.id, { onDelete: "cascade" }),
    featureId: text("feature_id")
      .notNull()
      .references(() => features.id, { onDelete: "cascade" }),
    isAvailable: integer("is_available", { mode: "boolean" })
      .notNull()
      .default(true),
  },
  (table) => [
    uniqueIndex("model_features_model_feature_idx").on(
      table.bikeModelId,
      table.featureId
    ),
    index("model_features_model_id_idx").on(table.bikeModelId),
    index("model_features_feature_id_idx").on(table.featureId),
  ]
);

export type Feature = typeof features.$inferSelect;
export type NewFeature = typeof features.$inferInsert;
export type ModelFeature = typeof modelFeatures.$inferSelect;
export type NewModelFeature = typeof modelFeatures.$inferInsert;
