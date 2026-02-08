CREATE TABLE `attendances` (
	`id` text PRIMARY KEY NOT NULL,
	`employee_profile_id` text NOT NULL,
	`company_id` text NOT NULL,
	`date` text NOT NULL,
	`check_in_time` text NOT NULL,
	`check_in_location` text NOT NULL,
	`check_in_ip_address` text NOT NULL,
	`check_in_device_info` text NOT NULL,
	`check_out_time` text,
	`check_out_location` text,
	`check_out_ip_address` text,
	`check_out_device_info` text,
	`status` text NOT NULL,
	`late_minutes` integer NOT NULL,
	`penalty_percentage` integer NOT NULL,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`employee_profile_id`) REFERENCES `employee_profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `non_working_days` (
	`id` text PRIMARY KEY NOT NULL,
	`company_id` text NOT NULL,
	`employee_profile_id` text,
	`type` text NOT NULL,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`reason` text NOT NULL,
	`status` text NOT NULL,
	`requested_by_employee_id` text,
	`approved_by_manager_id` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsecond') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`employee_profile_id`) REFERENCES `employee_profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`requested_by_employee_id`) REFERENCES `employee_profiles`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`approved_by_manager_id`) REFERENCES `employee_profiles`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
DROP TABLE `company_invitations`;--> statement-breakpoint
ALTER TABLE `companies` ADD `code` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `companies_code_unique` ON `companies` (`code`);