CREATE TABLE `cycleAnalysis` (
	`id` int AUTO_INCREMENT NOT NULL,
	`concursoNumber` int NOT NULL,
	`newNumbers` int NOT NULL,
	`repeatedNumbers` int NOT NULL,
	`cyclePhase` enum('start','middle','end') NOT NULL,
	`recommendation` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `cycleAnalysis_id` PRIMARY KEY(`id`),
	CONSTRAINT `cycleAnalysis_concursoNumber_unique` UNIQUE(`concursoNumber`)
);
--> statement-breakpoint
CREATE TABLE `draws` (
	`id` int AUTO_INCREMENT NOT NULL,
	`concursoNumber` int NOT NULL,
	`drawDate` timestamp NOT NULL,
	`numbers` json NOT NULL,
	`prizePool` decimal(15,2),
	`accumulatedPrize` decimal(15,2),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `draws_id` PRIMARY KEY(`id`),
	CONSTRAINT `draws_concursoNumber_unique` UNIQUE(`concursoNumber`)
);
--> statement-breakpoint
CREATE TABLE `generatedGames` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`strategyId` int NOT NULL,
	`gameNumber` int NOT NULL,
	`numbers` json NOT NULL,
	`fixedNumbers` json NOT NULL,
	`variableNumbers` json NOT NULL,
	`pairCount` int NOT NULL,
	`oddCount` int NOT NULL,
	`sum` int NOT NULL,
	`positionDistribution` json,
	`generatedAt` timestamp NOT NULL DEFAULT (now()),
	`result` enum('pending','won','lost') DEFAULT 'pending',
	`matchedNumbers` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `generatedGames_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `numberFrequency` (
	`id` int AUTO_INCREMENT NOT NULL,
	`number` int NOT NULL,
	`totalOccurrences` int DEFAULT 0,
	`lastDrawNumber` int,
	`daysAbsent` int DEFAULT 0,
	`frequencyLast7` int DEFAULT 0,
	`frequencyLast15` int DEFAULT 0,
	`frequencyLast30` int DEFAULT 0,
	`combinedScore` decimal(10,4) DEFAULT '0',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `numberFrequency_id` PRIMARY KEY(`id`),
	CONSTRAINT `numberFrequency_number_unique` UNIQUE(`number`)
);
--> statement-breakpoint
CREATE TABLE `recalibrationHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`concursoNumber` int NOT NULL,
	`recalibrationDate` timestamp DEFAULT (now()),
	`scoreWeights` json NOT NULL,
	`topNumbers` json NOT NULL,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `recalibrationHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `strategies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`fixedNumbers` int NOT NULL,
	`variableNumbers` int NOT NULL,
	`totalGames` int NOT NULL,
	`cost` decimal(10,2) NOT NULL,
	`profile` varchar(100),
	`guarantees` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `strategies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `strategySimulations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`strategyId` int NOT NULL,
	`simulationDate` timestamp DEFAULT (now()),
	`totalDrawsTested` int NOT NULL,
	`totalMatches15` int DEFAULT 0,
	`totalMatches14` int DEFAULT 0,
	`totalMatches13` int DEFAULT 0,
	`totalMatches12` int DEFAULT 0,
	`hitRate` decimal(5,2),
	`averageReturn` decimal(10,2),
	`bestResult` int,
	`worstResult` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `strategySimulations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`preferredStrategy` int,
	`autoMode` boolean DEFAULT true,
	`notifyNewDraw` boolean DEFAULT true,
	`lastUpdatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `userPreferences_userId_unique` UNIQUE(`userId`)
);
