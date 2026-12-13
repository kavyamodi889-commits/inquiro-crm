-- ============================================================
-- Inquiro - Client Inquiry & Management System
-- Full Database Schema & Seed Data Export
-- Engine: MySQL 8.0+ | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ============================================================

CREATE DATABASE IF NOT EXISTS `client_inquiry_system`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `client_inquiry_system`;

-- ------------------------------------------------------------
-- Table structure for `admins`
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `admins`;
CREATE TABLE `admins` (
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
-- Seed data for `admins`
-- Default Credentials: admin@inquiro.com / AdminPassword@123
-- ------------------------------------------------------------
INSERT INTO `admins` (`id`, `name`, `email`, `password`, `created_at`) VALUES
(1, 'System Administrator', 'admin@inquiro.com', '$2b$10$w0f5W7H6eZ0/C5QzVbWqGeW3N9eU7n3gZtX5.G6eM2b9jK1yR8/4u', NOW());

-- ------------------------------------------------------------
-- Table structure for `inquiries`
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `inquiries`;
CREATE TABLE `inquiries` (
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
-- Seed data for `inquiries`
-- ------------------------------------------------------------
INSERT INTO `inquiries` (`id`, `name`, `email`, `phone`, `service`, `message`, `status`, `created_at`) VALUES
(1, 'Elena Rostova', 'elena.rostova@acmetech.io', '+1 (555) 234-5678', 'Website Development', 'We require a complete revamp of our B2B SaaS marketing website with modern headless CMS integration, optimized performance, and custom interactive ROI calculators.', 'Pending', DATE_SUB(NOW(), INTERVAL 45 MINUTE)),
(2, 'Marcus Vance', 'm.vance@vancestrategies.com', '+1 (555) 876-5432', 'UI/UX Design', 'Looking to design an intuitive multi-tenant analytics dashboard for our fintech platform. Need high-fidelity Figma components, design tokens, and a complete design system.', 'In Progress', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
(3, 'Sophia Chen', 'sophia.c@auroralabs.org', '+1 (555) 432-1098', 'Software Development', 'We need to engineer a resilient microservices backend with asynchronous queue processing, Redis caching, and real-time WebSocket notifications for our mobile app.', 'Completed', DATE_SUB(NOW(), INTERVAL 24 HOUR)),
(4, 'Alexander Wright', 'a.wright@novacorp.net', '+1 (555) 345-6789', 'Other', 'Our engineering team is migrating legacy on-prem infrastructure to a containerized Google Cloud architecture. We need a comprehensive security and cost audit before go-live.', 'In Progress', DATE_SUB(NOW(), INTERVAL 48 HOUR)),
(5, 'Chloe Bennett', 'cbennett@pulsemedia.agency', '+1 (555) 987-6543', 'Digital Marketing', 'Seeking an experienced agency partner to structure a data-driven inbound conversion funnel, technical SEO optimization, and automated lifecycle email sequences.', 'Completed', DATE_SUB(NOW(), INTERVAL 72 HOUR)),
(6, 'David Sterling', 'david@sterlinglogistics.com', '+1 (555) 654-3210', 'Web Application Development', 'Inquiring about custom CRM integration and webhook bridging between our ERP system and customer portal. Looking forward to discussing feasibility and milestones.', 'Pending', DATE_SUB(NOW(), INTERVAL 5 HOUR)),
(7, 'Sarah Jenkins', 'sjenkins@apexcreative.co', '+1 (555) 789-0123', 'Website Development', 'We need a high-performance customer portal where clients can submit and track design briefs with file upload capabilities and approval workflows.', 'Pending', DATE_SUB(NOW(), INTERVAL 8 HOUR));

-- ------------------------------------------------------------
-- Table structure for `inquiry_notifications`
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `inquiry_notifications`;
CREATE TABLE `inquiry_notifications` (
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

-- ------------------------------------------------------------
-- Seed data for `inquiry_notifications`
-- ------------------------------------------------------------
INSERT INTO `inquiry_notifications` (`id`, `inquiry_id`, `recipient_email`, `channel`, `type`, `subject`, `message`, `sent_at`) VALUES
(1, 1, 'elena.rostova@acmetech.io', 'email', 'submission_confirmation', '[Inquiro] Inquiry Confirmation #INQ-0001', 'Hello Elena Rostova,\n\nWe have successfully received your inquiry for \"Website Development\".\nYour reference ticket is #INQ-0001.\n\nOur team is reviewing your requirements and will follow up with you shortly.\n\nThank you for choosing Inquiro.\n— The Inquiro Team', DATE_SUB(NOW(), INTERVAL 45 MINUTE)),
(2, 2, 'm.vance@vancestrategies.com', 'email', 'submission_confirmation', '[Inquiro] Inquiry Confirmation #INQ-0002', 'Hello Marcus Vance,\n\nWe have successfully received your inquiry for \"UI/UX Design\".\nYour reference ticket is #INQ-0002.\n\nOur team is reviewing your requirements and will follow up with you shortly.\n\nThank you for choosing Inquiro.\n— The Inquiro Team', DATE_SUB(NOW(), INTERVAL 3 HOUR));
