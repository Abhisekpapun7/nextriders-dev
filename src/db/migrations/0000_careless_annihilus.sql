CREATE TABLE `brands` (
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
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `brands_slug_idx` ON `brands` (`slug`);--> statement-breakpoint
CREATE INDEX `brands_is_active_idx` ON `brands` (`is_active`);--> statement-breakpoint
CREATE TABLE `bike_models` (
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
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bike_models_slug_idx` ON `bike_models` (`slug`);--> statement-breakpoint
CREATE INDEX `bike_models_brand_id_idx` ON `bike_models` (`brand_id`);--> statement-breakpoint
CREATE INDEX `bike_models_vehicle_type_idx` ON `bike_models` (`vehicle_type`);--> statement-breakpoint
CREATE INDEX `bike_models_category_idx` ON `bike_models` (`category`);--> statement-breakpoint
CREATE INDEX `bike_models_availability_status_idx` ON `bike_models` (`availability_status`);--> statement-breakpoint
CREATE INDEX `bike_models_is_featured_idx` ON `bike_models` (`is_featured`);--> statement-breakpoint
CREATE TABLE `bike_variants` (
	`id` text PRIMARY KEY NOT NULL,
	`bike_model_id` text NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`variant_code` text,
	`ex_showroom_price` integer,
	`is_available` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`bike_model_id`) REFERENCES `bike_models`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "bike_variants_ex_showroom_non_negative" CHECK("bike_variants"."ex_showroom_price" IS NULL OR "bike_variants"."ex_showroom_price" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bike_variants_model_slug_idx` ON `bike_variants` (`bike_model_id`,`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `bike_variants_variant_code_idx` ON `bike_variants` (`variant_code`);--> statement-breakpoint
CREATE INDEX `bike_variants_model_id_idx` ON `bike_variants` (`bike_model_id`);--> statement-breakpoint
CREATE INDEX `bike_variants_is_available_idx` ON `bike_variants` (`is_available`);--> statement-breakpoint
CREATE TABLE `colours` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`hex_code` text,
	`finish_type` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `colours_slug_idx` ON `colours` (`slug`);--> statement-breakpoint
CREATE TABLE `variant_colours` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`colour_id` text NOT NULL,
	`colour_image` text,
	`is_available` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`variant_id`) REFERENCES `bike_variants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`colour_id`) REFERENCES `colours`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `variant_colours_variant_colour_idx` ON `variant_colours` (`variant_id`,`colour_id`);--> statement-breakpoint
CREATE INDEX `variant_colours_variant_id_idx` ON `variant_colours` (`variant_id`);--> statement-breakpoint
CREATE INDEX `variant_colours_colour_id_idx` ON `variant_colours` (`colour_id`);--> statement-breakpoint
CREATE TABLE `bike_images` (
	`id` text PRIMARY KEY NOT NULL,
	`bike_model_id` text NOT NULL,
	`variant_id` text,
	`colour_id` text,
	`image_url` text NOT NULL,
	`alt_text` text NOT NULL,
	`image_type` text NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`bike_model_id`) REFERENCES `bike_models`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`variant_id`) REFERENCES `bike_variants`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`colour_id`) REFERENCES `colours`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `bike_images_model_id_idx` ON `bike_images` (`bike_model_id`);--> statement-breakpoint
CREATE INDEX `bike_images_variant_id_idx` ON `bike_images` (`variant_id`);--> statement-breakpoint
CREATE INDEX `bike_images_colour_id_idx` ON `bike_images` (`colour_id`);--> statement-breakpoint
CREATE INDEX `bike_images_model_order_idx` ON `bike_images` (`bike_model_id`,`display_order`);--> statement-breakpoint
CREATE TABLE `spec_definitions` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`category` text NOT NULL,
	`unit` text,
	`data_type` text DEFAULT 'text' NOT NULL,
	`display_order` integer DEFAULT 0 NOT NULL,
	`is_filterable` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `spec_definitions_slug_idx` ON `spec_definitions` (`slug`);--> statement-breakpoint
CREATE INDEX `spec_definitions_category_idx` ON `spec_definitions` (`category`);--> statement-breakpoint
CREATE INDEX `spec_definitions_filterable_idx` ON `spec_definitions` (`is_filterable`);--> statement-breakpoint
CREATE INDEX `spec_definitions_display_order_idx` ON `spec_definitions` (`display_order`);--> statement-breakpoint
CREATE TABLE `spec_values` (
	`id` text PRIMARY KEY NOT NULL,
	`bike_model_id` text NOT NULL,
	`spec_definition_id` text NOT NULL,
	`value` text NOT NULL,
	FOREIGN KEY (`bike_model_id`) REFERENCES `bike_models`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`spec_definition_id`) REFERENCES `spec_definitions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `spec_values_model_def_idx` ON `spec_values` (`bike_model_id`,`spec_definition_id`);--> statement-breakpoint
CREATE INDEX `spec_values_model_id_idx` ON `spec_values` (`bike_model_id`);--> statement-breakpoint
CREATE INDEX `spec_values_def_id_idx` ON `spec_values` (`spec_definition_id`);--> statement-breakpoint
CREATE TABLE `variant_spec_values` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`spec_definition_id` text NOT NULL,
	`value` text NOT NULL,
	FOREIGN KEY (`variant_id`) REFERENCES `bike_variants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`spec_definition_id`) REFERENCES `spec_definitions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `variant_spec_values_variant_def_idx` ON `variant_spec_values` (`variant_id`,`spec_definition_id`);--> statement-breakpoint
CREATE INDEX `variant_spec_values_variant_id_idx` ON `variant_spec_values` (`variant_id`);--> statement-breakpoint
CREATE INDEX `variant_spec_values_def_id_idx` ON `variant_spec_values` (`spec_definition_id`);--> statement-breakpoint
CREATE TABLE `cities` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`state` text NOT NULL,
	`state_code` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cities_slug_idx` ON `cities` (`slug`);--> statement-breakpoint
CREATE INDEX `cities_state_code_idx` ON `cities` (`state_code`);--> statement-breakpoint
CREATE INDEX `cities_is_active_idx` ON `cities` (`is_active`);--> statement-breakpoint
CREATE TABLE `variant_prices` (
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
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`variant_id`) REFERENCES `bike_variants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`city_id`) REFERENCES `cities`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "variant_prices_ex_showroom_non_negative" CHECK("variant_prices"."ex_showroom_price" >= 0),
	CONSTRAINT "variant_prices_rto_non_negative" CHECK("variant_prices"."rto_price" >= 0),
	CONSTRAINT "variant_prices_insurance_non_negative" CHECK("variant_prices"."insurance_price" >= 0),
	CONSTRAINT "variant_prices_other_charges_non_negative" CHECK("variant_prices"."other_charges" >= 0),
	CONSTRAINT "variant_prices_on_road_valid" CHECK("variant_prices"."on_road_price" >= "variant_prices"."ex_showroom_price"),
	CONSTRAINT "variant_prices_effective_range_valid" CHECK("variant_prices"."effective_to" IS NULL OR "variant_prices"."effective_to" >= "variant_prices"."effective_from")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `variant_prices_variant_city_effective_idx` ON `variant_prices` (`variant_id`,`city_id`,`effective_from`);--> statement-breakpoint
CREATE INDEX `variant_prices_variant_id_idx` ON `variant_prices` (`variant_id`);--> statement-breakpoint
CREATE INDEX `variant_prices_city_id_idx` ON `variant_prices` (`city_id`);--> statement-breakpoint
CREATE INDEX `variant_prices_variant_city_idx` ON `variant_prices` (`variant_id`,`city_id`);--> statement-breakpoint
CREATE INDEX `variant_prices_effective_to_idx` ON `variant_prices` (`effective_to`);--> statement-breakpoint
CREATE TABLE `features` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`category` text NOT NULL,
	`description` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `features_slug_idx` ON `features` (`slug`);--> statement-breakpoint
CREATE INDEX `features_category_idx` ON `features` (`category`);--> statement-breakpoint
CREATE TABLE `model_features` (
	`id` text PRIMARY KEY NOT NULL,
	`bike_model_id` text NOT NULL,
	`feature_id` text NOT NULL,
	`is_available` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`bike_model_id`) REFERENCES `bike_models`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`feature_id`) REFERENCES `features`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `model_features_model_feature_idx` ON `model_features` (`bike_model_id`,`feature_id`);--> statement-breakpoint
CREATE INDEX `model_features_model_id_idx` ON `model_features` (`bike_model_id`);--> statement-breakpoint
CREATE INDEX `model_features_feature_id_idx` ON `model_features` (`feature_id`);--> statement-breakpoint
CREATE TABLE `bike_model_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`bike_model_id` text NOT NULL,
	`data_source_id` text NOT NULL,
	`source_url` text NOT NULL,
	`last_verified_at` text,
	FOREIGN KEY (`bike_model_id`) REFERENCES `bike_models`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`data_source_id`) REFERENCES `data_sources`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bike_model_sources_model_source_url_idx` ON `bike_model_sources` (`bike_model_id`,`data_source_id`,`source_url`);--> statement-breakpoint
CREATE INDEX `bike_model_sources_model_id_idx` ON `bike_model_sources` (`bike_model_id`);--> statement-breakpoint
CREATE INDEX `bike_model_sources_source_id_idx` ON `bike_model_sources` (`data_source_id`);--> statement-breakpoint
CREATE TABLE `data_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`source_url` text,
	`source_type` text NOT NULL,
	`reliability_notes` text,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `data_sources_name_idx` ON `data_sources` (`name`);--> statement-breakpoint
CREATE INDEX `data_sources_type_idx` ON `data_sources` (`source_type`);--> statement-breakpoint
CREATE TABLE `variant_sources` (
	`id` text PRIMARY KEY NOT NULL,
	`variant_id` text NOT NULL,
	`data_source_id` text NOT NULL,
	`source_url` text NOT NULL,
	`last_verified_at` text,
	FOREIGN KEY (`variant_id`) REFERENCES `bike_variants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`data_source_id`) REFERENCES `data_sources`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE UNIQUE INDEX `variant_sources_variant_source_url_idx` ON `variant_sources` (`variant_id`,`data_source_id`,`source_url`);--> statement-breakpoint
CREATE INDEX `variant_sources_variant_id_idx` ON `variant_sources` (`variant_id`);--> statement-breakpoint
CREATE INDEX `variant_sources_source_id_idx` ON `variant_sources` (`data_source_id`);