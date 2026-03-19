ALTER TABLE `schools` ADD `religion` varchar(100);--> statement-breakpoint
ALTER TABLE `schools` ADD `genderType` enum('coed','boys','girls') DEFAULT 'coed';