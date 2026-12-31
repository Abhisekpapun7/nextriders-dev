import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { brands } from "./brands";

export const VEHICLE_TYPES = ["petrol", "electric"] as const;
export type VehicleType = (typeof VEHICLE_TYPES)[number];

export const AVAILABILITY_STATUSES = [
  "available",
  "upcoming",
  "discontinued",
] as const;
export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number];

export const bikeModels = sqliteTable(
  "bike_models",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    brandId: text("brand_id")
      .notNull()
      .references(() => brands.id, { onDelete: "restrict" }),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    category: text("category").notNull(),
    vehicleType: text("vehicle_type", { enum: VEHICLE_TYPES }).notNull(),
    description: text("description"),
    engineCapacity: text("engine_capacity"),
    motorPower: text("motor_power"),
    batteryCapacity: text("battery_capacity"),
    launchDate: text("launch_date"),
    availabilityStatus: text("availability_status", {
      enum: AVAILABILITY_STATUSES,
    })
      .notNull()
      .default("available"),
    featuredImage: text("featured_image"),
    featuredImageAlt: text("featured_image_alt"),
    metaTitle: text("meta_title"),
    metaDescription: text("meta_description"),
    canonicalUrl: text("canonical_url"),
    isFeatured: integer("is_featured", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`),
    updatedAt: text("updated_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))`)
      .$onUpdate(() => new Date().toISOString()),
  },
  (table) => [
    uniqueIndex("bike_models_slug_idx").on(table.slug),
    index("bike_models_brand_id_idx").on(table.brandId),
    index("bike_models_vehicle_type_idx").on(table.vehicleType),
    index("bike_models_category_idx").on(table.category),
    index("bike_models_availability_status_idx").on(table.availabilityStatus),
    index("bike_models_is_featured_idx").on(table.isFeatured),
  ]
);

export type BikeModel = typeof bikeModels.$inferSelect;
export type NewBikeModel = typeof bikeModels.$inferInsert;
