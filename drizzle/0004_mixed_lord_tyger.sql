CREATE TABLE `brainConversations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`conversationId` varchar(100) NOT NULL,
	`title` varchar(200),
	`messageCount` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `brainConversations_id` PRIMARY KEY(`id`),
	CONSTRAINT `brainConversations_conversationId_unique` UNIQUE(`conversationId`)
);
--> statement-breakpoint
CREATE TABLE `brainMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`conversationId` varchar(100) NOT NULL,
	`role` enum('user','assistant') NOT NULL,
	`content` text NOT NULL,
	`confidence` decimal(5,4),
	`modelVersion` varchar(50) DEFAULT '1.0',
	`chainOfThought` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `brainMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `brainThoughtAnalysis` (
	`id` int AUTO_INCREMENT NOT NULL,
	`messageId` int NOT NULL,
	`conversationId` varchar(100) NOT NULL,
	`step` int NOT NULL,
	`description` varchar(500) NOT NULL,
	`calculation` json,
	`confidence` decimal(5,4),
	`reasoning` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `brainThoughtAnalysis_id` PRIMARY KEY(`id`)
);
