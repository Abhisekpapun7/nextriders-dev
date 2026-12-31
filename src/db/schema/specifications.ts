import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { bikeModels } from "./bike-models";
import { bikeVariants } from "./bike-variants";

export const SPEC_DATA_TYPES = [
  "text",
  "number",
  "boolean",
  "range",
] as const;
export type SpecDataType = (typeof SPEC_DATA_TYPES)[number];

export const specDefinitions = sqliteTable(
  "spec_definitions",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    category: text("category").notNull(),
    unit: text("unit"),
    dataType: text("data_type", { enum: SPEC_DATA_TYPES })
      .notNull()
      .default("text"),
    displayOrder: integer("display_order").notNull().default(0),
    isFilterable: integer("is_filterable", { mode: "boolean" })
      .notNull()
      .default(false),
  },
  (table) => [
    uniqueIndex("spec_definitions_slug_idx").on(table.slug),
    index("spec_definitions_category_idx").on(table.category),
    index("spec_definitions_filterable_idx").on(table.isFilterable),
    index("spec_definitions_display_order_idx").on(table.displayOrder),
  ]
);

export const specValues = sqliteTable(
  "spec_values",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    bikeModelId: text("bike_model_id")
      .notNull()
      .references(() => bikeModels.id, { onDelete: "cascade" }),
    specDefinitionId: text("spec_definition_id")
      .notNull()
      .references(() => specDefinitions.id, { onDelete: "cascade" }),
    /** Formatted display value (e.g. "349", "Dual Channel ABS", "30-35", "true"). */
    value: text("value").notNull(),
    /** Parsed numeric value for reliable SQL range filtering and sorting. */
    numericValue: real("numeric_value"),
  },
  (table) => [
    uniqueIndex("spec_values_model_def_idx").on(
      table.bikeModelId,
      table.specDefinitionId
    ),
    index("spec_values_def_numeric_idx").on(
      table.specDefinitionId,
      table.numericValue
    ),
    check("spec_values_non_empty", sql`length(trim(${table.value})) > 0`),
    check(
      "spec_values_numeric_finite",
      sql`${table.numericValue} IS NULL OR typeof(${table.numericValue}) IN ('integer', 'real')`
    ),
  ]
);

export const variantSpecValues = sqliteTable(
  "variant_spec_values",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    variantId: text("variant_id")
      .notNull()
      .references(() => bikeVariants.id, { onDelete: "cascade" }),
    specDefinitionId: text("spec_definition_id")
      .notNull()
      .references(() => specDefinitions.id, { onDelete: "cascade" }),
    /** Formatted display value (e.g. "349", "Dual Channel ABS", "30-35", "true"). */
    value: text("value").notNull(),
    /** Parsed numeric value for reliable SQL range filtering and sorting. */
    numericValue: real("numeric_value"),
  },
  (table) => [
    uniqueIndex("variant_spec_values_variant_def_idx").on(
      table.variantId,
      table.specDefinitionId
    ),
    index("variant_spec_values_def_numeric_idx").on(
      table.specDefinitionId,
      table.numericValue
    ),
    check(
      "variant_spec_values_non_empty",
      sql`length(trim(${table.value})) > 0`
    ),
    check(
      "variant_spec_values_numeric_finite",
      sql`${table.numericValue} IS NULL OR typeof(${table.numericValue}) IN ('integer', 'real')`
    ),
  ]
);

export type SpecDefinition = typeof specDefinitions.$inferSelect;
export type NewSpecDefinition = typeof specDefinitions.$inferInsert;
export type SpecValue = typeof specValues.$inferSelect;
export type NewSpecValue = typeof specValues.$inferInsert;
export type VariantSpecValue = typeof variantSpecValues.$inferSelect;
export type NewVariantSpecValue = typeof variantSpecValues.$inferInsert;
