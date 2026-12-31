import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { bikeVariants } from "./bike-variants";
import { cities } from "./cities";
import { dataSources } from "./sources";

export const variantPrices = sqliteTable(
  "variant_prices",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    variantId: text("variant_id")
      .notNull()
      .references(() => bikeVariants.id, { onDelete: "cascade" }),
    cityId: text("city_id")
      .notNull()
      .references(() => cities.id, { onDelete: "restrict" }),
    /** All monetary values stored as integer INR (never floating-point). */
    exShowroomPrice: integer("ex_showroom_price").notNull(),
    rtoPrice: integer("rto_price").notNull().default(0),
    insurancePrice: integer("insurance_price").notNull().default(0),
    otherCharges: integer("other_charges").notNull().default(0),
    onRoadPrice: integer("on_road_price").notNull(),
    /** Strict date-only format: YYYY-MM-DD (UTC calendar date). */
    effectiveFrom: text("effective_from").notNull(),
    /** Strict date-only format: YYYY-MM-DD, or NULL for the active price. */
    effectiveTo: text("effective_to"),
    /** Source provenance for verified price records. */
    dataSourceId: text("data_source_id").references(() => dataSources.id, {
      onDelete: "restrict",
    }),
    sourceUrl: text("source_url"),
    /** UTC ISO-8601 timestamp (YYYY-MM-DDTHH:mm:ss.sssZ). */
    lastVerifiedAt: text("last_verified_at"),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`)
      .$onUpdate(() => new Date().toISOString()),
  },
  (table) => [
    uniqueIndex("variant_prices_variant_city_effective_idx").on(
      table.variantId,
      table.cityId,
      table.effectiveFrom
    ),
    // Guarantees at most one active price (effective_to IS NULL) per variant + city.
    uniqueIndex("variant_prices_active_variant_city_idx")
      .on(table.variantId, table.cityId)
      .where(sql`${table.effectiveTo} IS NULL`),
    index("variant_prices_city_id_idx").on(table.cityId),
    index("variant_prices_effective_to_idx").on(table.effectiveTo),
    index("variant_prices_data_source_id_idx").on(table.dataSourceId),
    check(
      "variant_prices_ex_showroom_non_negative",
      sql`${table.exShowroomPrice} >= 0`
    ),
    check("variant_prices_rto_non_negative", sql`${table.rtoPrice} >= 0`),
    check(
      "variant_prices_insurance_non_negative",
      sql`${table.insurancePrice} >= 0`
    ),
    check(
      "variant_prices_other_charges_non_negative",
      sql`${table.otherCharges} >= 0`
    ),
    check(
      "variant_prices_on_road_valid",
      sql`${table.onRoadPrice} >= ${table.exShowroomPrice}`
    ),
    check(
      "variant_prices_effective_from_format",
      sql`${table.effectiveFrom} GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'`
    ),
    check(
      "variant_prices_effective_to_format",
      sql`${table.effectiveTo} IS NULL OR ${table.effectiveTo} GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'`
    ),
    check(
      "variant_prices_effective_range_valid",
      sql`${table.effectiveTo} IS NULL OR ${table.effectiveTo} >= ${table.effectiveFrom}`
    ),
  ]
);

export type VariantPrice = typeof variantPrices.$inferSelect;
export type NewVariantPrice = typeof variantPrices.$inferInsert;
