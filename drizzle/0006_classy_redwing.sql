CREATE TABLE `uiChangeHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`changeType` varchar(100) NOT NULL,
	`oldValue` json,
	`newValue` json NOT NULL,
	`appliedBy` varchar(100) NOT NULL,
	`reason` text,
	`reversible` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `uiChangeHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userUIPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`currentTheme` varchar(100) NOT NULL DEFAULT 'dark',
	`customThemeName` varchar(100),
	`customThemeData` json,
	`sidebarPosition` enum('left','right','hidden') DEFAULT 'left',
	`sidebarWidth` varchar(50) DEFAULT '250px',
	`headerHeight` varchar(50) DEFAULT '60px',
	`footerVisible` boolean DEFAULT true,
	`compactMode` boolean DEFAULT false,
	`animationsEnabled` boolean DEFAULT true,
	`fontSize` varchar(50) DEFAULT '16px',
	`fontFamily` varchar(100) DEFAULT 'Inter',
	`contrast` varchar(50) DEFAULT 'normal',
	`colorBlindMode` varchar(50) DEFAULT 'none',
	`appliedBy` varchar(100) DEFAULT 'user',
	`aiSuggestedThemes` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userUIPreferences_id` PRIMARY KEY(`id`)
);
