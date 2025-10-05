CREATE TABLE `subscription_emails` (
	`email` text PRIMARY KEY NOT NULL,
	`subscribed_at` text DEFAULT 'datetime(''now'')' NOT NULL,
	`status` text DEFAULT 'active' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `subscription_emails_email_unique` ON `subscription_emails` (`email`);