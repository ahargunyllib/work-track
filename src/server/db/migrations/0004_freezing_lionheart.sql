PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_companies` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`country` text NOT NULL,
	`timezone` text NOT NULL,
	`work_start_time` text NOT NULL,
	`work_end_time` text NOT NULL,
	`grace_period_minutes` integer NOT NULL,
	`code` text NOT NULL,
	`late_penalty_rate` integer NOT NULL,
	`created_by_manager_id` text NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`created_by_manager_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
INSERT INTO `__new_companies`("id", "name", "country", "timezone", "work_start_time", "work_end_time", "grace_period_minutes", "code", "late_penalty_rate", "created_by_manager_id", "created_at", "updated_at") SELECT "id", "name", "country", "timezone", "work_start_time", "work_end_time", "grace_period_minutes", "code", "late_penalty_rate", "created_by_manager_id", "created_at", "updated_at" FROM `companies`;--> statement-breakpoint
DROP TABLE `companies`;--> statement-breakpoint
ALTER TABLE `__new_companies` RENAME TO `companies`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `companies_name_unique` ON `companies` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `companies_code_unique` ON `companies` (`code`);--> statement-breakpoint
ALTER TABLE `manager_profiles` ADD `company_id` text REFERENCES companies(id);