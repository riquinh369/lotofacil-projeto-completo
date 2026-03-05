ALTER TABLE `strategies` ADD `mainFocus` varchar(255);--> statement-breakpoint
ALTER TABLE `strategies` ADD `mainParameters` json;--> statement-breakpoint
ALTER TABLE `strategies` ADD `objective` varchar(255);--> statement-breakpoint
ALTER TABLE `strategies` ADD `aiStrategyMapping` varchar(100);--> statement-breakpoint
ALTER TABLE `strategies` ADD `aiConfidence` decimal(5,2) DEFAULT '0';