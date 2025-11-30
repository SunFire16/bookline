-- Bookline SaaS Database Schema
-- Character Set: utf8mb4, Collation: utf8mb4_unicode_ci

SET FOREIGN_KEY_CHECKS = 0;

-- --------------------------------------------------------
-- 1. Global Tables (Platform Level)
-- --------------------------------------------------------

-- Plans: Subscription tiers for businesses
DROP TABLE IF EXISTS `plans`;
CREATE TABLE `plans` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL, -- e.g., 'Free', 'Basic', 'Pro'
  `slug` VARCHAR(50) NOT NULL UNIQUE,
  `price_monthly` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `price_yearly` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `limits` JSON NULL, -- e.g., {"max_employees": 5, "max_services": 10}
  `features` JSON NULL, -- e.g., ["calendar", "notifications"]
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Users: Global users (Admins, Owners, Employees, Clients)
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(20) NULL,
  `avatar_url` VARCHAR(255) NULL,
  `role` ENUM('superadmin', 'owner', 'employee', 'client') NOT NULL DEFAULT 'client',
  `is_active` BOOLEAN DEFAULT TRUE,
  `reset_token` VARCHAR(255) NULL,
  `reset_token_expires` TIMESTAMP NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- 2. Tenant Tables (Business Level)
-- --------------------------------------------------------

-- Businesses: The tenants
DROP TABLE IF EXISTS `businesses`;
CREATE TABLE `businesses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `owner_user_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(100) NOT NULL UNIQUE, -- for public profile url
  `type` VARCHAR(50) NOT NULL, -- e.g., 'salon', 'barbershop', 'clinic'
  `phone` VARCHAR(20) NULL,
  `address` VARCHAR(255) NULL,
  `city` VARCHAR(100) NULL,
  `country` VARCHAR(100) DEFAULT 'Honduras',
  `lat` DECIMAL(10, 8) NULL,
  `lng` DECIMAL(11, 8) NULL,
  `logo_url` VARCHAR(255) NULL,
  `banner_url` VARCHAR(255) NULL,
  `website` VARCHAR(255) NULL,
  `config` JSON NULL, -- Custom settings (currency, timezone, etc.)
  `plan_id` INT NULL,
  `subscription_status` ENUM('active', 'past_due', 'cancelled', 'trial') DEFAULT 'trial',
  `trial_ends_at` TIMESTAMP NULL,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`owner_user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Subscriptions: Track billing history/status
DROP TABLE IF EXISTS `subscriptions`;
CREATE TABLE `subscriptions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `business_id` INT NOT NULL,
  `plan_id` INT NOT NULL,
  `starts_at` TIMESTAMP NOT NULL,
  `ends_at` TIMESTAMP NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `billing_cycle` ENUM('monthly', 'yearly') NOT NULL,
  `status` ENUM('active', 'cancelled', 'expired') DEFAULT 'active',
  `payment_method` VARCHAR(50) NULL, -- e.g., 'stripe', 'manual'
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`business_id`) REFERENCES `businesses`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`)
) ENGINE=InnoDB;

-- Employees: Staff members linked to a business
DROP TABLE IF EXISTS `employees`;
CREATE TABLE `employees` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `business_id` INT NOT NULL,
  `user_id` INT NULL, -- Link to global user if they have login access
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NULL,
  `phone` VARCHAR(20) NULL,
  `specialty` VARCHAR(100) NULL,
  `avatar_url` VARCHAR(255) NULL,
  `bio` TEXT NULL,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`business_id`) REFERENCES `businesses`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Services: Services offered by a business
DROP TABLE IF EXISTS `services`;
CREATE TABLE `services` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `business_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL,
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `duration_min` INT NOT NULL, -- Duration in minutes
  `padding_before_min` INT DEFAULT 0,
  `padding_after_min` INT DEFAULT 0,
  `category` VARCHAR(50) NULL,
  `image_url` VARCHAR(255) NULL,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`business_id`) REFERENCES `businesses`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Employee Services: Many-to-Many relationship
DROP TABLE IF EXISTS `employee_services`;
CREATE TABLE `employee_services` (
  `employee_id` INT NOT NULL,
  `service_id` INT NOT NULL,
  PRIMARY KEY (`employee_id`, `service_id`),
  FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Schedules: Weekly recurring availability
DROP TABLE IF EXISTS `schedules`;
CREATE TABLE `schedules` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `business_id` INT NOT NULL,
  `employee_id` INT NOT NULL,
  `day_of_week` TINYINT NOT NULL, -- 0=Sunday, 1=Monday, ..., 6=Saturday
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `is_active` BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (`business_id`) REFERENCES `businesses`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Breaks: Specific breaks within a schedule (e.g., Lunch)
DROP TABLE IF EXISTS `breaks`;
CREATE TABLE `breaks` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `schedule_id` INT NOT NULL,
  `name` VARCHAR(50) NULL, -- e.g., 'Lunch'
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  FOREIGN KEY (`schedule_id`) REFERENCES `schedules`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Blackouts: One-off unavailable times (Vacations, Holidays)
DROP TABLE IF EXISTS `blackouts`;
CREATE TABLE `blackouts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `business_id` INT NOT NULL,
  `employee_id` INT NULL, -- NULL means entire business is closed
  `start_datetime` DATETIME NOT NULL,
  `end_datetime` DATETIME NOT NULL,
  `reason` VARCHAR(255) NULL,
  FOREIGN KEY (`business_id`) REFERENCES `businesses`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Appointments: The core booking table
DROP TABLE IF EXISTS `appointments`;
CREATE TABLE `appointments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `business_id` INT NOT NULL,
  `service_id` INT NOT NULL,
  `employee_id` INT NOT NULL,
  `client_user_id` INT NULL, -- Link to registered user
  `guest_name` VARCHAR(100) NULL, -- For walk-ins or guest checkout
  `guest_email` VARCHAR(100) NULL,
  `guest_phone` VARCHAR(20) NULL,
  `starts_at` DATETIME NOT NULL,
  `ends_at` DATETIME NOT NULL,
  `status` ENUM('pending', 'confirmed', 'completed', 'cancelled', 'no_show') DEFAULT 'pending',
  `cancellation_reason` VARCHAR(255) NULL,
  `internal_notes` TEXT NULL,
  `client_notes` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`business_id`) REFERENCES `businesses`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`employee_id`) REFERENCES `employees`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`client_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Settings: Key-value store for business settings (Legacy support + specific configs)
DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `business_id` INT NOT NULL,
  `key_name` VARCHAR(50) NOT NULL,
  `value` TEXT NULL,
  FOREIGN KEY (`business_id`) REFERENCES `businesses`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Seed Initial Data (Plans)
INSERT INTO `plans` (`name`, `slug`, `price_monthly`, `price_yearly`, `limits`, `features`) VALUES
('Free', 'free', 0.00, 0.00, '{"max_employees": 1, "max_services": 5, "max_appointments": 50}', '["basic_calendar"]'),
('Pro', 'pro', 29.00, 290.00, '{"max_employees": 5, "max_services": 20, "max_appointments": 1000}', '["advanced_calendar", "email_reminders"]'),
('Enterprise', 'enterprise', 99.00, 990.00, '{"max_employees": 100, "max_services": 100, "max_appointments": 10000}', '["all_features", "sms_reminders", "api_access"]');

SET FOREIGN_KEY_CHECKS = 1;
