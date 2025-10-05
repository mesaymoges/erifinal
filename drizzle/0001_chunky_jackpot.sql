CREATE TABLE `all_time_journal_counts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`journal_id` text NOT NULL,
	`journal_name` text NOT NULL,
	`publication_count` integer DEFAULT 0,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `all_time_journal_counts_journal_id_unique` ON `all_time_journal_counts` (`journal_id`);--> statement-breakpoint
CREATE TABLE `author_institutions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`author_id` integer NOT NULL,
	`institution_id` integer NOT NULL,
	`start_date` text,
	`end_date` text,
	`created_at` text NOT NULL,
	FOREIGN KEY (`author_id`) REFERENCES `authors`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `authors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`openalex_id` text NOT NULL,
	`name` text NOT NULL,
	`last_known_institution_id` integer,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`last_known_institution_id`) REFERENCES `institutions`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `authors_openalex_id_unique` ON `authors` (`openalex_id`);--> statement-breakpoint
CREATE TABLE `experts_all_time` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`author_id` integer NOT NULL,
	`openalex_id` text NOT NULL,
	`author_name` text NOT NULL,
	`total_publications` integer DEFAULT 0,
	`total_citations` integer DEFAULT 0,
	`institution_id` text,
	`institution_name` text,
	`institution_country_code` text,
	`primary_field` text,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `institutions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`openalex_id` text NOT NULL,
	`name` text NOT NULL,
	`country_code` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `institutions_openalex_id_unique` ON `institutions` (`openalex_id`);--> statement-breakpoint
CREATE TABLE `venues` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`openalex_id` text NOT NULL,
	`display_name` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `venues_openalex_id_unique` ON `venues` (`openalex_id`);--> statement-breakpoint
CREATE TABLE `weekly_journal_counts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`week_start` text NOT NULL,
	`week_end` text NOT NULL,
	`journal_id` text NOT NULL,
	`journal_name` text NOT NULL,
	`publication_count` integer DEFAULT 0,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `works` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`openalex_id` text NOT NULL,
	`title` text NOT NULL,
	`publication_date` text,
	`citations_count` integer DEFAULT 0,
	`venue_id` text,
	`concepts` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `works_openalex_id_unique` ON `works` (`openalex_id`);--> statement-breakpoint
CREATE TABLE `works_authors` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`work_id` integer NOT NULL,
	`author_id` integer NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`work_id`) REFERENCES `works`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`author_id`) REFERENCES `authors`(`id`) ON UPDATE no action ON DELETE no action
);
