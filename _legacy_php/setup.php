<?php
/**
 * Inquiro - One-Click Database Setup & Diagnostics Utility
 * Automates table creation, schema migration, and initial admin seeding
 *
 * ⚠️  SECURITY WARNING — DEVELOPMENT TOOL ONLY
 * This file has NO access control. It allows any visitor to initialise
 * or wipe the database. Remove or restrict access before any production
 * or public deployment (e.g. rename, password-gate, or delete the file).
 */

// Block access in production via environment flag (set INQUIRO_ENV=production in .env / php.ini)
if (getenv('INQUIRO_ENV') === 'production') {
    http_response_code(403);
    exit('403 Forbidden — setup utility disabled in production.');
}

require_once __DIR__ . '/config/database.php';

$step = $_GET['action'] ?? 'check';
$messages = [];
$status = 'idle';

// Run setup if triggered via POST
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['run_setup'])) {
    try {
        // Step 1: Connect to MySQL server without selecting database first
        $pdo = getDatabaseConnection(false);

        // Step 2: Create Database if not exists
        $pdo->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        $messages[] = ['type' => 'success', 'text' => "Database `<strong>" . DB_NAME . "</strong>` successfully created or verified."];

        // Step 3: Switch to database
        $pdo->exec("USE `" . DB_NAME . "`");

        // Step 4: Create tables
        $sqlAdmins = "CREATE TABLE IF NOT EXISTS `admins` (
            `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            `name` VARCHAR(100) NOT NULL,
            `email` VARCHAR(191) NOT NULL UNIQUE,
            `password` VARCHAR(255) NOT NULL,
            `role` VARCHAR(50) NOT NULL DEFAULT 'Super Admin',
            `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
        $pdo->exec($sqlAdmins);
        $messages[] = ['type' => 'success', 'text' => "Table `<strong>admins</strong>` verified / created."];

        $sqlInquiries = "CREATE TABLE IF NOT EXISTS `inquiries` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
        $pdo->exec($sqlInquiries);
        $messages[] = ['type' => 'success', 'text' => "Table `<strong>inquiries</strong>` verified / created with performance indexes."];

        $sqlLogs = "CREATE TABLE IF NOT EXISTS `activity_logs` (
            `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            `admin_id` INT UNSIGNED NULL,
            `action` VARCHAR(100) NOT NULL,
            `details` TEXT NULL,
            `ip_address` VARCHAR(45) NULL,
            `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX `idx_log_admin` (`admin_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
        $pdo->exec($sqlLogs);
        $messages[] = ['type' => 'success', 'text' => "Table `<strong>activity_logs</strong>` verified / created."];

        // Step 5: Seed or update default admin
        $adminEmail = 'admin@inquiro.com';
        $adminPassPlain = 'AdminPassword@123';
        $adminHash = password_hash($adminPassPlain, PASSWORD_DEFAULT);

        $stmtCheck = $pdo->prepare("SELECT id FROM admins WHERE email = :email");
        $stmtCheck->execute([':email' => $adminEmail]);
        if (!$stmtCheck->fetch()) {
            $stmtInsert = $pdo->prepare("INSERT INTO admins (name, email, password, role, created_at) VALUES ('System Administrator', :email, :password, 'Super Admin', NOW())");
            $stmtInsert->execute([
                ':email'    => $adminEmail,
                ':password' => $adminHash
            ]);
            $messages[] = ['type' => 'success', 'text' => "Default admin user seeded: <code>admin@inquiro.com</code> (Password: <code>AdminPassword@123</code>)"];
        } else {
            // Update password hash to guarantee match
            $stmtUpdate = $pdo->prepare("UPDATE admins SET password = :password WHERE email = :email");
            $stmtUpdate->execute([
                ':password' => $adminHash,
                ':email'    => $adminEmail
            ]);
            $messages[] = ['type' => 'info', 'text' => "Default admin credentials updated with fresh hash for <code>admin@inquiro.com</code>."];
        }

        // Step 6: Seed sample inquiries if table is empty
        $countStmt = $pdo->query("SELECT COUNT(*) FROM inquiries");
        if ($countStmt->fetchColumn() == 0) {
            $samples = [
                ['Elena Rostova', 'elena.rostova@acmetech.io', '+1 (555) 234-5678', 'Web Development', 'We require a complete revamp of our B2B SaaS marketing website with modern headless CMS integration, optimized performance, and custom interactive ROI calculators.', 'Pending', -45],
                ['Marcus Vance', 'm.vance@vancestrategies.com', '+1 (555) 876-5432', 'UI/UX Design', 'Looking to design an intuitive multi-tenant analytics dashboard for our fintech platform. Need high-fidelity Figma components, design tokens, and a complete design system.', 'In Progress', -180],
                ['Sophia Chen', 'sophia.c@auroralabs.org', '+1 (555) 432-1098', 'Software Development', 'We need to engineer a resilient microservices backend with asynchronous queue processing, Redis caching, and real-time WebSocket notifications for our mobile app.', 'Completed', -1440],
                ['Alexander Wright', 'a.wright@novacorp.net', '+1 (555) 345-6789', 'IT Consulting', 'Our engineering team is migrating legacy on-prem infrastructure to a containerized Google Cloud architecture. We need a comprehensive security and cost audit before go-live.', 'In Progress', -2880],
                ['Chloe Bennett', 'cbennett@pulsemedia.agency', '+1 (555) 987-6543', 'Digital Marketing', 'Seeking an experienced agency partner to structure a data-driven inbound conversion funnel, technical SEO optimization, and automated lifecycle email sequences.', 'Completed', -4320],
                ['David Sterling', 'david@sterlinglogistics.com', '+1 (555) 654-3210', 'Other Services', 'Inquiring about custom CRM integration and webhook bridging between our ERP system and customer portal. Looking forward to discussing feasibility and milestones.', 'Pending', -300],
                ['Sarah Jenkins', 'sjenkins@apexcreative.co', '+1 (555) 789-0123', 'Web Development', 'We need a high-performance customer portal where clients can submit and track design briefs with file upload capabilities and approval workflows.', 'Pending', -480]
            ];

            $insertInq = $pdo->prepare("INSERT INTO inquiries (name, email, phone, service, message, status, ip_address, created_at) VALUES (?, ?, ?, ?, ?, ?, '127.0.0.1', DATE_ADD(NOW(), INTERVAL ? MINUTE))");
            foreach ($samples as $s) {
                $insertInq->execute([$s[0], $s[1], $s[2], $s[3], $s[4], $s[5], $s[6]]);
            }
            $messages[] = ['type' => 'success', 'text' => "Populated " . count($samples) . " realistic client inquiries across all status states (Pending, In Progress, Completed)."];
        }

        $status = 'completed';
    } catch (Exception $e) {
        $messages[] = ['type' => 'danger', 'text' => 'Error during initialization: ' . $e->getMessage()];
        $status = 'error';
    }
}

// Environmental diagnostics
$diagnostics = [
    'PHP Version' => [
        'status' => version_compare(PHP_VERSION, '8.0.0', '>='),
        'value'  => PHP_VERSION . (version_compare(PHP_VERSION, '8.0.0', '>=') ? ' (Supported)' : ' (PHP 8.0+ recommended)')
    ],
    'PDO Extension' => [
        'status' => extension_loaded('pdo'),
        'value'  => extension_loaded('pdo') ? 'Installed & Enabled' : 'Missing'
    ],
    'PDO MySQL Driver' => [
        'status' => extension_loaded('pdo_mysql'),
        'value'  => extension_loaded('pdo_mysql') ? 'Installed & Enabled' : 'Missing'
    ],
    'JSON Extension' => [
        'status' => extension_loaded('json'),
        'value'  => extension_loaded('json') ? 'Installed & Enabled' : 'Missing'
    ],
    'Session Support' => [
        'status' => function_exists('session_start'),
        'value'  => function_exists('session_start') ? 'Enabled' : 'Disabled'
    ],
    'Database Connection' => [
        'status' => false,
        'value'  => 'Checking...'
    ]
];

try {
    $testPdo = getDatabaseConnection(false);
    $diagnostics['Database Connection'] = [
        'status' => true,
        'value'  => 'Connected to MySQL server on ' . DB_HOST . ':' . DB_PORT
    ];
} catch (Exception $e) {
    $diagnostics['Database Connection'] = [
        'status' => false,
        'value'  => 'Failed to connect (' . $e->getMessage() . ')'
    ];
}

$dbReady = isDatabaseReady();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Inquiro - Setup & Diagnostics Wizard</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
    <style>
        :root {
            --primary: #635BFF;
            --primary-hover: #5247E6;
            --navy: #101828;
            --surface: #FFFFFF;
            --bg: #F7F8FC;
            --border: #E4E7EC;
            --text-main: #1D2939;
            --text-muted: #667085;
        }
        body {
            font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
            background-color: var(--bg);
            color: var(--text-main);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 40px 20px;
        }
        .setup-card {
            background: var(--surface);
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(16, 24, 40, 0.08), 0 1px 3px rgba(16, 24, 40, 0.05);
            border: 1px solid var(--border);
            max-width: 680px;
            width: 100%;
            overflow: hidden;
        }
        .setup-header {
            background: linear-gradient(135deg, #101828 0%, #1A2234 100%);
            color: #fff;
            padding: 36px 40px;
            position: relative;
        }
        .setup-header::after {
            content: '';
            position: absolute;
            top: 0; right: 0; bottom: 0; left: 0;
            background: radial-gradient(circle at 90% 10%, rgba(99, 91, 255, 0.35), transparent 60%);
            pointer-events: none;
        }
        .brand-badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(8px);
            padding: 6px 14px;
            border-radius: 100px;
            font-size: 0.825rem;
            font-weight: 600;
            color: #E0EAFF;
            margin-bottom: 16px;
            border: 1px solid rgba(255, 255, 255, 0.15);
        }
        .brand-icon {
            width: 20px;
            height: 20px;
            fill: #635BFF;
        }
        .setup-body {
            padding: 36px 40px;
        }
        .diag-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 12px 16px;
            border-radius: 10px;
            background: #F9FAFB;
            margin-bottom: 8px;
            border: 1px solid var(--border);
            font-size: 0.9rem;
        }
        .btn-brand {
            background: var(--primary);
            color: #fff;
            border: none;
            padding: 12px 24px;
            border-radius: 10px;
            font-weight: 600;
            font-size: 0.95rem;
            transition: all 0.2s ease;
            box-shadow: 0 4px 12px rgba(99, 91, 255, 0.25);
        }
        .btn-brand:hover {
            background: var(--primary-hover);
            color: #fff;
            transform: translateY(-1px);
            box-shadow: 0 6px 16px rgba(99, 91, 255, 0.35);
        }
        .btn-outline-custom {
            border: 1px solid var(--border);
            color: var(--text-main);
            padding: 12px 24px;
            border-radius: 10px;
            font-weight: 600;
            background: #fff;
            transition: all 0.2s;
        }
        .btn-outline-custom:hover {
            background: #F9FAFB;
            border-color: #D0D5DD;
        }
        .cred-box {
            background: #F8F9FC;
            border: 1px dashed #635BFF;
            border-radius: 12px;
            padding: 16px 20px;
            margin: 20px 0;
        }
    </style>
</head>
<body>

<div class="setup-card">
    <div class="setup-header">
        <div class="brand-badge">
            <svg class="brand-icon" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="#635BFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
            </svg>
            Inquiro Architecture Utility
        </div>
        <h2 class="fw-bold mb-2 text-white">Database Setup & Diagnostics</h2>
        <p class="text-white-50 mb-0">Automated environment checks and database initialization for local XAMPP environment.</p>
    </div>

    <div class="setup-body">
        <?php if (!empty($messages)): ?>
            <div class="mb-4">
                <?php foreach ($messages as $msg): ?>
                    <div class="alert alert-<?= $msg['type'] ?> d-flex align-items-center gap-2 py-2 px-3 mb-2" role="alert">
                        <i class="bi <?= $msg['type'] === 'success' ? 'bi-check-circle-fill' : ($msg['type'] === 'info' ? 'bi-info-circle-fill' : 'bi-exclamation-triangle-fill') ?>"></i>
                        <div><?= $msg['text'] ?></div>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <h5 class="fw-bold mb-3">System & Server Diagnostics</h5>
        <div class="mb-4">
            <?php foreach ($diagnostics as $name => $diag): ?>
                <div class="diag-item">
                    <span class="text-muted fw-medium"><?= $name ?></span>
                    <span class="d-flex align-items-center gap-2">
                        <span class="fw-semibold text-<?= $diag['status'] ? 'success' : 'danger' ?>"><?= $diag['value'] ?></span>
                        <i class="bi <?= $diag['status'] ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger' ?>"></i>
                    </span>
                </div>
            <?php endforeach; ?>
        </div>

        <div class="cred-box">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <h6 class="fw-bold text-primary mb-0"><i class="bi bi-shield-lock-fill me-1"></i> Default Administrator Credentials</h6>
                <span class="badge bg-primary">Pre-Configured</span>
            </div>
            <div class="small text-muted mb-2">These credentials are configured by the initializer script and ready for use:</div>
            <div class="row g-2 text-secondary font-monospace small">
                <div class="col-sm-6">
                    <div class="p-2 bg-white rounded border">
                        <span class="text-muted">Email:</span> <strong>admin@inquiro.com</strong>
                    </div>
                </div>
                <div class="col-sm-6">
                    <div class="p-2 bg-white rounded border">
                        <span class="text-muted">Password:</span> <strong>AdminPassword@123</strong>
                    </div>
                </div>
            </div>
        </div>

        <form method="POST" action="setup.php" class="mt-4">
            <div class="d-flex flex-wrap gap-3">
                <button type="submit" name="run_setup" value="1" class="btn btn-brand flex-grow-1">
                    <i class="bi bi-lightning-charge-fill me-2"></i>
                    <?= $dbReady ? 'Re-Initialize / Seed Database' : 'Initialize Database Now' ?>
                </button>
                <a href="index.php" class="btn btn-outline-custom">
                    <i class="bi bi-globe me-2"></i> Client Landing Page
                </a>
                <a href="admin/login.php" class="btn btn-outline-custom">
                    <i class="bi bi-person-lock me-2"></i> Admin Portal
                </a>
            </div>
        </form>

        <div class="mt-4 pt-3 border-top text-center text-muted small">
            Database: <code><?= DB_NAME ?></code> &bull; Host: <code><?= DB_HOST ?>:<?= DB_PORT ?></code> &bull; User: <code><?= DB_USER ?></code>
        </div>
    </div>
</div>

</body>
</html>

