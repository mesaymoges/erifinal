CREATE TABLE `weekly_featured_authors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`snapshot_id` integer NOT NULL,
	`openalex_id` text NOT NULL,
	`name` text NOT NULL,
	`institution_name` text,
	`institution_id` text,
	`country_code` text,
	`position` integer NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`snapshot_id`) REFERENCES `weekly_snapshots`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `weekly_featured_works` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`snapshot_id` integer NOT NULL,
	`openalex_id` text NOT NULL,
	`title` text NOT NULL,
	`publication_date` text,
	`host_venue` text,
	`is_oa` integer,
	`cover_url` text,
	`institution_name` text,
	`institution_id` text,
	`position` integer NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`snapshot_id`) REFERENCES `weekly_snapshots`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `weekly_snapshots` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`week_start_date` text NOT NULL,
	`week_end_date` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `weekly_snapshots_week_start_date_unique` ON `weekly_snapshots` (`week_start_date`);--> statement-breakpoint
CREATE TABLE `weekly_top_experts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`snapshot_id` integer NOT NULL,
	`author_openalex_id` text NOT NULL,
	`author_name` text NOT NULL,
	`publications_count` integer NOT NULL,
	`institution_name` text,
	`institution_id` text,
	`position` integer NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`snapshot_id`) REFERENCES `weekly_snapshots`(`id`) ON UPDATE no action ON DELETE no action
);
