<?php
require_once __DIR__ . '/config/database.php';

try {
    echo "Connecting to MySQL server...\n";
    $pdo = getDatabaseConnection(false);

    echo "Creating database `" . DB_NAME . "`...\n";
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $pdo->exec("USE `" . DB_NAME . "`");
    echo "Database ready!\n";

    echo "Creating table `admins`...\n";
    $pdo->exec("CREATE TABLE IF NOT EXISTS `admins` (
        `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        `name` VARCHAR(100) NOT NULL,
        `email` VARCHAR(191) NOT NULL UNIQUE,
        `password` VARCHAR(255) NOT NULL,
        `role` VARCHAR(50) NOT NULL DEFAULT 'Super Admin',
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

    echo "Creating table `inquiries`...\n";
    $pdo->exec("CREATE TABLE IF NOT EXISTS `inquiries` (
        `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        `name` VARCHAR(150) NOT NULL,
        `email` VARCHAR(191) NOT NULL,
        `phone` VARCHAR(50) NOT NULL,
        `service` VARCHAR(100) NOT NULL,
        `message` TEXT NOT NULL,
        `status` ENUM('Pending', 'In Progress', 'Completed') NOT NULL DEFAULT 'Pending',
        `ip_address` VARCHAR(45) NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX `idx_status` (`status`),
        INDEX `idx_created_at` (`created_at`),
        INDEX `idx_email` (`email`),
        INDEX `idx_service` (`service`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

    echo "Creating table `activity_logs`...\n";
    $pdo->exec("CREATE TABLE IF NOT EXISTS `activity_logs` (
        `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        `admin_id` INT UNSIGNED NULL,
        `action` VARCHAR(100) NOT NULL,
        `details` TEXT NULL,
        `ip_address` VARCHAR(45) NULL,
        `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX `idx_log_admin` (`admin_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;");

    echo "Seeding/updating admin `admin@inquiro.com`...\n";
    $adminEmail = 'admin@inquiro.com';
    $adminPass = 'AdminPassword@123';
    $hash = password_hash($adminPass, PASSWORD_DEFAULT);

    $stmtCheck = $pdo->prepare("SELECT id FROM admins WHERE email = :email");
    $stmtCheck->execute([':email' => $adminEmail]);
    if (!$stmtCheck->fetch()) {
        $stmtInsert = $pdo->prepare("INSERT INTO admins (name, email, password, role, created_at) VALUES ('System Administrator', :email, :password, 'Super Admin', NOW())");
        $stmtInsert->execute([':email' => $adminEmail, ':password' => $hash]);
        echo "Admin created.\n";
    } else {
        $stmtUpdate = $pdo->prepare("UPDATE admins SET password = :password WHERE email = :email");
        $stmtUpdate->execute([':password' => $hash, ':email' => $adminEmail]);
        echo "Admin password updated.\n";
    }

    echo "Checking inquiries seed data...\n";
    $count = $pdo->query("SELECT COUNT(*) FROM inquiries")->fetchColumn();
    if ($count == 0) {
        $samples = [
            ['Elena Rostova', 'elena.rostova@acmetech.io', '+1 (555) 234-5678', 'Web Development', 'We require a complete revamp of our B2B SaaS marketing website with modern headless CMS integration, optimized performance, and custom interactive ROI calculators.', 'Pending', -45],
            ['Marcus Vance', 'm.vance@vancestrategies.com', '+1 (555) 876-5432', 'UI/UX Design', 'Looking to design an intuitive multi-tenant analytics dashboard for our fintech platform. Need high-fidelity Figma components, design tokens, and a complete design system.', 'In Progress', -180],
            ['Sophia Chen', 'sophia.c@auroralabs.org', '+1 (555) 432-1098', 'Software Development', 'We need to engineer a resilient microservices backend with asynchronous queue processing, Redis caching, and real-time WebSocket notifications for our mobile app.', 'Completed', -1440],
            ['Alexander Wright', 'a.wright@novacorp.net', '+1 (555) 345-6789', 'IT Consulting', 'Our engineering team is migrating legacy on-prem infrastructure to a containerized Google Cloud architecture. We need a comprehensive security and cost audit before go-live.', 'In Progress', -2880],
            ['Chloe Bennett', 'cbennett@pulsemedia.agency', '+1 (555) 987-6543', 'Digital Marketing', 'Seeking an experienced agency partner to structure a data-driven inbound conversion funnel, technical SEO optimization, and automated lifecycle email sequences.', 'Completed', -4320],
            ['David Sterling', 'david@sterlinglogistics.com', '+1 (555) 654-3210', 'Other Services', 'Inquiring about custom CRM integration and webhook bridging between our ERP system and customer portal. Looking forward to discussing feasibility and milestones.', 'Pending', -300],
            ['Sarah Jenkins', 'sjenkins@apexcreative.co', '+1 (555) 789-0123', 'Web Development', 'We need a high-performance customer portal where clients can submit and track design briefs with file upload capabilities and approval workflows.', 'Pending', -480]
        ];
        $insert = $pdo->prepare("INSERT INTO inquiries (name, email, phone, service, message, status, ip_address, created_at) VALUES (?, ?, ?, ?, ?, ?, '127.0.0.1', DATE_ADD(NOW(), INTERVAL ? MINUTE))");
        foreach ($samples as $s) {
            $insert->execute([$s[0], $s[1], $s[2], $s[3], $s[4], $s[5], $s[6]]);
        }
        echo "Seeded 7 inquiries.\n";
    } else {
        echo "Inquiries already exist ($count found).\n";
    }

    echo "\n=== SETUP COMPLETED SUCCESSFULLY ===\n";
} catch (Exception $e) {
    echo "SETUP FAILED: " . $e->getMessage() . "\n";
    exit(1);
}
