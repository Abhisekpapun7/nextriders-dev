PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_bike_variants` (
	`id` text PRIMARY KEY NOT NULL,
	`bike_model_id` text NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`variant_code` text,
	`is_available` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`bike_model_id`) REFERENCES `bike_models`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_bike_variants`("id", "bike_model_id", "name", "slug", "variant_code", "is_available", "created_at", "updated_at") SELECT "id", "bike_model_id", "name", "slug", "variant_code", "is_available", "created_at", "updated_at" FROM `bike_variants`;--> statement-breakpoint
DROP TABLE `bike_variants`;--> statement-breakpoint
ALTER TABLE `__new_bike_variants` RENAME TO `bike_variants`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `bike_variants_model_slug_idx` ON `bike_variants` (`bike_model_id`,`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `bike_variants_variant_code_idx` ON `bike_variants` (`variant_code`);--> statement-breakpoint
CREATE INDEX `bike_variants_model_id_idx` ON `bike_variants` (`bike_model_id`);--> statement-breakpoint
CREATE INDEX `bike_variants_is_available_idx` ON `bike_variants` (`is_available`);--> statement-breakpoint
ALTER TABLE `spec_values` ADD `numeric_value` real;--> statement-breakpoint
CREATE INDEX `spec_values_def_numeric_idx` ON `spec_values` (`spec_definition_id`,`numeric_value`);--> statement-breakpoint
ALTER TABLE `variant_spec_values` ADD `numeric_value` real;--> statement-breakpoint
CREATE INDEX `variant_spec_values_def_numeric_idx` ON `variant_spec_values` (`spec_definition_id`,`numeric_value`);--> statement-breakpoint
ALTER TABLE `variant_prices` ADD `data_source_id` text REFERENCES data_sources(id);--> statement-breakpoint
ALTER TABLE `variant_prices` ADD `source_url` text;--> statement-breakpoint
ALTER TABLE `variant_prices` ADD `last_verified_at` text;--> statement-breakpoint
CREATE UNIQUE INDEX `variant_prices_active_variant_city_idx` ON `variant_prices` (`variant_id`,`city_id`) WHERE "variant_prices"."effective_to" IS NULL;--> statement-breakpoint
CREATE INDEX `variant_prices_data_source_id_idx` ON `variant_prices` (`data_source_id`);--> statement-breakpoint
CREATE TABLE `__new_bike_images` (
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
	FOREIGN KEY (`colour_id`) REFERENCES `colours`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`variant_id`,`colour_id`) REFERENCES `variant_colours`(`variant_id`,`colour_id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "bike_images_colour_requires_variant" CHECK("__new_bike_images"."colour_id" IS NULL OR "__new_bike_images"."variant_id" IS NOT NULL)
);
--> statement-breakpoint
INSERT INTO `__new_bike_images`("id", "bike_model_id", "variant_id", "colour_id", "image_url", "alt_text", "image_type", "display_order", "created_at") SELECT "id", "bike_model_id", "variant_id", "colour_id", "image_url", "alt_text", "image_type", "display_order", "created_at" FROM `bike_images`;--> statement-breakpoint
DROP TABLE `bike_images`;--> statement-breakpoint
ALTER TABLE `__new_bike_images` RENAME TO `bike_images`;--> statement-breakpoint
CREATE INDEX `bike_images_model_id_idx` ON `bike_images` (`bike_model_id`);--> statement-breakpoint
CREATE INDEX `bike_images_variant_id_idx` ON `bike_images` (`variant_id`);--> statement-breakpoint
CREATE INDEX `bike_images_colour_id_idx` ON `bike_images` (`colour_id`);--> statement-breakpoint
CREATE INDEX `bike_images_model_order_idx` ON `bike_images` (`bike_model_id`,`display_order`);--> statement-breakpoint
CREATE INDEX `bike_images_variant_colour_idx` ON `bike_images` (`variant_id`,`colour_id`);