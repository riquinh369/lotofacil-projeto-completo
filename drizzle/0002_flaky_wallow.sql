CREATE TABLE `cycleInsights` (
	`id` int AUTO_INCREMENT NOT NULL,
	`cycleType` varchar(100) NOT NULL,
	`description` text,
	`startConcurso` int,
	`endConcurso` int,
	`duration` int,
	`affectedNumbers` json,
	`confidence` decimal(5,4) NOT NULL,
	`predictedNextPhase` varchar(100),
	`accuracy` decimal(5,2) DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `cycleInsights_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `discoveredPatterns` (
	`id` int AUTO_INCREMENT NOT NULL,
	`patternType` varchar(100) NOT NULL,
	`description` text,
	`numbers` json,
	`frequency` int DEFAULT 0,
	`confidence` decimal(5,4) NOT NULL,
	`lastObserved` int,
	`predictiveValue` decimal(5,4) DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `discoveredPatterns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `learningHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`learningDate` timestamp DEFAULT (now()),
	`concursoNumber` int,
	`eventType` varchar(100) NOT NULL,
	`description` text,
	`impact` decimal(5,2),
	`dataUsed` int,
	`resultValidated` boolean DEFAULT false,
	`validationDate` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `learningHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `numberCorrelations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`number1` int NOT NULL,
	`number2` int NOT NULL,
	`cooccurrenceCount` int DEFAULT 0,
	`correlationStrength` decimal(5,4) NOT NULL,
	`lastCooccurrence` int,
	`predictiveValue` decimal(5,4) DEFAULT '0',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `numberCorrelations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `performanceMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`metricsDate` timestamp DEFAULT (now()),
	`concursoNumber` int,
	`strategyId` int,
	`avgHitRate` decimal(5,2),
	`avgROI` decimal(10,2),
	`volatility` decimal(5,2),
	`bestPerformingNumbers` json,
	`worstPerformingNumbers` json,
	`trendDirection` enum('up','down','stable') NOT NULL,
	`predictionAccuracy` decimal(5,2) DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `performanceMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `predictionModels` (
	`id` int AUTO_INCREMENT NOT NULL,
	`modelVersion` int NOT NULL,
	`createdDate` timestamp DEFAULT (now()),
	`trainingDataPoints` int,
	`accuracy` decimal(5,2) NOT NULL,
	`precision` decimal(5,2),
	`recall` decimal(5,2),
	`f1Score` decimal(5,2),
	`modelParameters` json NOT NULL,
	`isActive` boolean DEFAULT false,
	`performanceOnTestSet` decimal(5,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `predictionModels_id` PRIMARY KEY(`id`),
	CONSTRAINT `predictionModels_modelVersion_unique` UNIQUE(`modelVersion`)
);
--> statement-breakpoint
CREATE TABLE `strategyAdjustments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`strategyId` int NOT NULL,
	`adjustmentDate` timestamp DEFAULT (now()),
	`concursoNumber` int,
	`previousPerformance` decimal(5,2),
	`newPerformance` decimal(5,2),
	`adjustmentType` varchar(100) NOT NULL,
	`adjustmentDetails` json NOT NULL,
	`improvement` decimal(5,2),
	`appliedToGames` int DEFAULT 0,
	`successRate` decimal(5,2) DEFAULT '0',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `strategyAdjustments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userFeedback` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`predictionId` int,
	`feedbackType` varchar(100) NOT NULL,
	`rating` int,
	`notes` text,
	`resultValidated` boolean DEFAULT false,
	`concursoNumber` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userFeedback_id` PRIMARY KEY(`id`)
);
