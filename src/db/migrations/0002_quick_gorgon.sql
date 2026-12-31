PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_bike_images` (
	`id` text PRIMARY KEY NOT NULL,
	`bike_model_id` text NOT NULL,
	`variant_id` text,
	`colour_id` text,
	`image_url` text NOT NULL,
	`alt_text` text NOT NULL,
	`image_type` text NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	FOREIGN KEY (`bike_model_id`) REFERENCES `bike_models`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`colour_id`) REFERENCES `colours`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`variant_id`,`bike_model_id`) REFERENCES `bike_variants`(`id`,`bike_model_id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`variant_id`,`colour_id`) REFERENCES `variant_colours`(`variant_id`,`colour_id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "bike_images_colour_requires_variant" CHECK("__new_bike_images"."colour_id" IS NULL OR "__new_bike_images"."variant_id" IS NOT NULL)
);
--> statement-breakpoint
INSERT INTO `__new_bike_images`("id", "bike_model_id", "variant_id", "colour_id", "image_url", "alt_text", "image_type", "display_order", "created_at") SELECT "id", "bike_model_id", "variant_id", "colour_id", "image_url", "alt_text", "image_type", "display_order", "created_at" FROM `bike_images`;--> statement-breakpoint
DROP TABLE `bike_images`;--> statement-breakpoint
ALTER TABLE `__new_bike_images` RENAME TO `bike_images`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `bike_images_colour_id_idx` ON `bike_images` (`colour_id`);--> statement-breakpoint
CREATE INDEX `bike_images_model_order_idx` ON `bike_images` (`bike_model_id`,`display_order`);--> statement-breakpoint
CREATE INDEX `bike_images_variant_colour_idx` ON `bike_images` (`variant_id`,`colour_id`);--> statement-breakpoint
CREATE TABLE `__new_spec_values` (
	`id` text PRIMARY KEY NOT NULL,
	`bike_model_id` text NOT NULL,
	`spec_definition_id` text NOT NULL,
	`value` text NOT NULL,
	`numeric_value` real,
	FOREIGN KEY (`bike_model_id`) REFERENCES `bike_models`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`spec_definition_id`) REFERENCES `spec_definitions`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "spec_values_non_empty" CHECK(length(trim("__new_spec_values"."value")) > 0),
	CONSTRAINT "spec_values_numeric_finite" CHECK("__new_spec_values"."numeric_value" IS NULL OR typeof("__new_spec_values"."numeric_value") IN ('integer', 'real'))
);
--> statement-breakpoint
INSERT INTO `__new_spec_values`("id", "bike_model_id", "spec_definition_id", "value", "numeric_value") SELECT "id", "bike_model_id", "spec_definition_id", "value", "numeric_value" FROM `spec_values`;--> statement-breakpoint
DROP TABLE `spec_values`;--> statement-breakpoint
ALTER TABLE `__new_spec_values` RENAME TO `spec_values`;--> statement-breakpoint
CREATE UNIQUE INDEX `spec_values_model_def_idx` ON `spec_values` (`bike_model_id`,`spec_definition_id`);--> statement-breakpoint
CREATE INDEX `spec_values_def_numeric_idx` ON `spec_values` (`spec_definition_id`,`numeric_value`);--> statement-breakpoint
CREATE TABLE `__new_variant_spec_values` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`spec_definition_id` text NOT NULL,
	`value` text NOT NULL,
	`numeric_value` real,
	FOREIGN KEY (`variant_id`) REFERENCES `bike_variants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`spec_definition_id`) REFERENCES `spec_definitions`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "variant_spec_values_non_empty" CHECK(length(trim("__new_variant_spec_values"."value")) > 0),
	CONSTRAINT "variant_spec_values_numeric_finite" CHECK("__new_variant_spec_values"."numeric_value" IS NULL OR typeof("__new_variant_spec_values"."numeric_value") IN ('integer', 'real'))
);
--> statement-breakpoint
INSERT INTO `__new_variant_spec_values`("id", "variant_id", "spec_definition_id", "value", "numeric_value") SELECT "id", "variant_id", "spec_definition_id", "value", "numeric_value" FROM `variant_spec_values`;--> statement-breakpoint
DROP TABLE `variant_spec_values`;--> statement-breakpoint
ALTER TABLE `__new_variant_spec_values` RENAME TO `variant_spec_values`;--> statement-breakpoint
CREATE UNIQUE INDEX `variant_spec_values_variant_def_idx` ON `variant_spec_values` (`variant_id`,`spec_definition_id`);--> statement-breakpoint
CREATE INDEX `variant_spec_values_def_numeric_idx` ON `variant_spec_values` (`spec_definition_id`,`numeric_value`);--> statement-breakpoint
CREATE TABLE `__new_variant_prices` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`city_id` text NOT NULL,
	`ex_showroom_price` integer NOT NULL,
	`rto_price` integer DEFAULT 0 NOT NULL,
	`insurance_price` integer DEFAULT 0 NOT NULL,
	`other_charges` integer DEFAULT 0 NOT NULL,
	`on_road_price` integer NOT NULL,
	`effective_from` text NOT NULL,
	`effective_to` text,
	`data_source_id` text,
	`source_url` text,
	`last_verified_at` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	FOREIGN KEY (`variant_id`) REFERENCES `bike_variants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`city_id`) REFERENCES `cities`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`data_source_id`) REFERENCES `data_sources`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "variant_prices_ex_showroom_non_negative" CHECK("__new_variant_prices"."ex_showroom_price" >= 0),
	CONSTRAINT "variant_prices_rto_non_negative" CHECK("__new_variant_prices"."rto_price" >= 0),
	CONSTRAINT "variant_prices_insurance_non_negative" CHECK("__new_variant_prices"."insurance_price" >= 0),
	CONSTRAINT "variant_prices_other_charges_non_negative" CHECK("__new_variant_prices"."other_charges" >= 0),
	CONSTRAINT "variant_prices_on_road_valid" CHECK("__new_variant_prices"."on_road_price" >= "__new_variant_prices"."ex_showroom_price"),
	CONSTRAINT "variant_prices_effective_from_format" CHECK("__new_variant_prices"."effective_from" GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
	CONSTRAINT "variant_prices_effective_to_format" CHECK("__new_variant_prices"."effective_to" IS NULL OR "__new_variant_prices"."effective_to" GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
	CONSTRAINT "variant_prices_effective_range_valid" CHECK("__new_variant_prices"."effective_to" IS NULL OR "__new_variant_prices"."effective_to" >= "__new_variant_prices"."effective_from")
);
--> statement-breakpoint
INSERT INTO `__new_variant_prices`("id", "variant_id", "city_id", "ex_showroom_price", "rto_price", "insurance_price", "other_charges", "on_road_price", "effective_from", "effective_to", "data_source_id", "source_url", "last_verified_at", "created_at", "updated_at") SELECT "id", "variant_id", "city_id", "ex_showroom_price", "rto_price", "insurance_price", "other_charges", "on_road_price", "effective_from", "effective_to", "data_source_id", "source_url", "last_verified_at", "created_at", "updated_at" FROM `variant_prices`;--> statement-breakpoint
DROP TABLE `variant_prices`;--> statement-breakpoint
ALTER TABLE `__new_variant_prices` RENAME TO `variant_prices`;--> statement-breakpoint
CREATE UNIQUE INDEX `variant_prices_variant_city_effective_idx` ON `variant_prices` (`variant_id`,`city_id`,`effective_from`);--> statement-breakpoint
CREATE UNIQUE INDEX `variant_prices_active_variant_city_idx` ON `variant_prices` (`variant_id`,`city_id`) WHERE "variant_prices"."effective_to" IS NULL;--> statement-breakpoint
CREATE INDEX `variant_prices_city_id_idx` ON `variant_prices` (`city_id`);--> statement-breakpoint
CREATE INDEX `variant_prices_effective_to_idx` ON `variant_prices` (`effective_to`);--> statement-breakpoint
CREATE INDEX `variant_prices_data_source_id_idx` ON `variant_prices` (`data_source_id`);--> statement-breakpoint
CREATE TABLE `__new_brands` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`logo` text,
	`description` text,
	`website_url` text,
	`meta_title` text,
	`meta_description` text,
	`canonical_url` text,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_brands`("id", "name", "slug", "logo", "description", "website_url", "meta_title", "meta_description", "canonical_url", "is_active", "created_at", "updated_at") SELECT "id", "name", "slug", "logo", "description", "website_url", "meta_title", "meta_description", "canonical_url", "is_active", "created_at", "updated_at" FROM `brands`;--> statement-breakpoint
DROP TABLE `brands`;--> statement-breakpoint
ALTER TABLE `__new_brands` RENAME TO `brands`;--> statement-breakpoint
CREATE UNIQUE INDEX `brands_slug_idx` ON `brands` (`slug`);--> statement-breakpoint
CREATE INDEX `brands_is_active_idx` ON `brands` (`is_active`);--> statement-breakpoint
CREATE TABLE `__new_bike_models` (
	`id` text PRIMARY KEY NOT NULL,
	`brand_id` text NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`category` text NOT NULL,
	`vehicle_type` text NOT NULL,
	`description` text,
	`engine_capacity` text,
	`motor_power` text,
	`battery_capacity` text,
	`launch_date` text,
	`availability_status` text DEFAULT 'available' NOT NULL,
	`featured_image` text,
	`featured_image_alt` text,
	`meta_title` text,
	`meta_description` text,
	`canonical_url` text,
	`is_featured` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
INSERT INTO `__new_bike_models`("id", "brand_id", "name", "slug", "category", "vehicle_type", "description", "engine_capacity", "motor_power", "battery_capacity", "launch_date", "availability_status", "featured_image", "featured_image_alt", "meta_title", "meta_description", "canonical_url", "is_featured", "created_at", "updated_at") SELECT "id", "brand_id", "name", "slug", "category", "vehicle_type", "description", "engine_capacity", "motor_power", "battery_capacity", "launch_date", "availability_status", "featured_image", "featured_image_alt", "meta_title", "meta_description", "canonical_url", "is_featured", "created_at", "updated_at" FROM `bike_models`;--> statement-breakpoint
DROP TABLE `bike_models`;--> statement-breakpoint
ALTER TABLE `__new_bike_models` RENAME TO `bike_models`;--> statement-breakpoint
CREATE UNIQUE INDEX `bike_models_slug_idx` ON `bike_models` (`slug`);--> statement-breakpoint
CREATE INDEX `bike_models_brand_id_idx` ON `bike_models` (`brand_id`);--> statement-breakpoint
CREATE INDEX `bike_models_vehicle_type_idx` ON `bike_models` (`vehicle_type`);--> statement-breakpoint
CREATE INDEX `bike_models_category_idx` ON `bike_models` (`category`);--> statement-breakpoint
CREATE INDEX `bike_models_availability_status_idx` ON `bike_models` (`availability_status`);--> statement-breakpoint
CREATE INDEX `bike_models_is_featured_idx` ON `bike_models` (`is_featured`);--> statement-breakpoint
CREATE TABLE `__new_bike_variants` (
	`id` text PRIMARY KEY NOT NULL,
	`bike_model_id` text NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`variant_code` text,
	`is_available` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	FOREIGN KEY (`bike_model_id`) REFERENCES `bike_models`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_bike_variants`("id", "bike_model_id", "name", "slug", "variant_code", "is_available", "created_at", "updated_at") SELECT "id", "bike_model_id", "name", "slug", "variant_code", "is_available", "created_at", "updated_at" FROM `bike_variants`;--> statement-breakpoint
DROP TABLE `bike_variants`;--> statement-breakpoint
ALTER TABLE `__new_bike_variants` RENAME TO `bike_variants`;--> statement-breakpoint
CREATE UNIQUE INDEX `bike_variants_id_model_idx` ON `bike_variants` (`id`,`bike_model_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `bike_variants_model_slug_idx` ON `bike_variants` (`bike_model_id`,`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `bike_variants_variant_code_idx` ON `bike_variants` (`variant_code`);--> statement-breakpoint
CREATE INDEX `bike_variants_model_id_idx` ON `bike_variants` (`bike_model_id`);--> statement-breakpoint
CREATE INDEX `bike_variants_is_available_idx` ON `bike_variants` (`is_available`);--> statement-breakpoint
CREATE TABLE `__new_colours` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`hex_code` text,
	`finish_type` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_colours`("id", "name", "slug", "hex_code", "finish_type", "created_at") SELECT "id", "name", "slug", "hex_code", "finish_type", "created_at" FROM `colours`;--> statement-breakpoint
DROP TABLE `colours`;--> statement-breakpoint
ALTER TABLE `__new_colours` RENAME TO `colours`;--> statement-breakpoint
CREATE UNIQUE INDEX `colours_slug_idx` ON `colours` (`slug`);--> statement-breakpoint
CREATE TABLE `__new_cities` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`state` text NOT NULL,
	`state_code` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_cities`("id", "name", "slug", "state", "state_code", "is_active", "created_at") SELECT "id", "name", "slug", "state", "state_code", "is_active", "created_at" FROM `cities`;--> statement-breakpoint
DROP TABLE `cities`;--> statement-breakpoint
ALTER TABLE `__new_cities` RENAME TO `cities`;--> statement-breakpoint
CREATE UNIQUE INDEX `cities_slug_idx` ON `cities` (`slug`);--> statement-breakpoint
CREATE INDEX `cities_state_code_idx` ON `cities` (`state_code`);--> statement-breakpoint
CREATE INDEX `cities_is_active_idx` ON `cities` (`is_active`);--> statement-breakpoint
CREATE TABLE `__new_data_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`source_url` text,
	`source_type` text NOT NULL,
	`reliability_notes` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')) NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_data_sources`("id", "name", "source_url", "source_type", "reliability_notes", "created_at", "updated_at") SELECT "id", "name", "source_url", "source_type", "reliability_notes", "created_at", "updated_at" FROM `data_sources`;--> statement-breakpoint
DROP TABLE `data_sources`;--> statement-breakpoint
ALTER TABLE `__new_data_sources` RENAME TO `data_sources`;--> statement-breakpoint
CREATE UNIQUE INDEX `data_sources_name_idx` ON `data_sources` (`name`);--> statement-breakpoint
CREATE INDEX `data_sources_type_idx` ON `data_sources` (`source_type`);