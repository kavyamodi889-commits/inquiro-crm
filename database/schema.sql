-- ============================================================
-- Client Inquiry & Management System
-- Database Schema: `client_inquiry_system`
-- Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ============================================================

CREATE DATABASE IF NOT EXISTS `client_inquiry_system`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `client_inquiry_system`;

-- ------------------------------------------------------------
-- Table 1: admins
-- Stores administrator credentials with bcrypt password hashes
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admins` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table 2: inquiries
-- Stores client inquiries with status lifecycle & search indexes
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `inquiries` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(20) NOT NULL,
    `service` VARCHAR(100) NOT NULL,
    `message` TEXT NOT NULL,
    `status` ENUM('Pending', 'In Progress', 'Completed') NOT NULL DEFAULT 'Pending',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_status` (`status`),
    KEY `idx_created_at` (`created_at`),
    KEY `idx_email` (`email`),
    KEY `idx_name_email` (`name`, `email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table 3: inquiry_notifications
-- Stores automated customer messages (Email and WhatsApp alerts)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `inquiry_notifications` (
    `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `inquiry_id` INT UNSIGNED NOT NULL,
    `recipient_email` VARCHAR(150) NOT NULL,
    `channel` ENUM('email', 'whatsapp') NOT NULL DEFAULT 'email',
    `type` ENUM('submission_confirmation', 'status_update', 'whatsapp_alert') NOT NULL DEFAULT 'submission_confirmation',
    `subject` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `sent_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_inquiry_id` (`inquiry_id`),
    KEY `idx_channel` (`channel`),
    CONSTRAINT `fk_inquiry_notif`
        FOREIGN KEY (`inquiry_id`) REFERENCES `inquiries` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
