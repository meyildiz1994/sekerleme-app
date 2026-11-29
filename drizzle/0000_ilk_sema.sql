CREATE TABLE `babies` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text DEFAULT '' NOT NULL,
	`birth_date` text NOT NULL,
	`due_date` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `consents` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kind` text NOT NULL,
	`version` text NOT NULL,
	`granted` integer NOT NULL,
	`at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `consents_kind` ON `consents` (`kind`,`id`);--> statement-breakpoint
CREATE TABLE `days` (
	`id` text PRIMARY KEY NOT NULL,
	`baby_id` text NOT NULL,
	`day_key` text NOT NULL,
	`morning_wake_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`baby_id`) REFERENCES `babies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `days_baby_day_key` ON `days` (`baby_id`,`day_key`);--> statement-breakpoint
CREATE TABLE `sleep_sessions` (
	`id` text NOT NULL,
	`day_id` text NOT NULL,
	`position` integer NOT NULL,
	`kind` text NOT NULL,
	`put_down_at` integer,
	`asleep_at` integer,
	`woke_at` integer,
	PRIMARY KEY(`day_id`, `id`),
	FOREIGN KEY (`day_id`) REFERENCES `days`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sleep_sessions_day` ON `sleep_sessions` (`day_id`,`position`);