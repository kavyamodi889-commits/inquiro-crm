<?php
/**
 * Inquiro - Client Inquiry Management System
 * Database Configuration & PDO Connection Handler
 */

// Strict error reporting for development, can be adjusted for production
error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

// Database configuration settings (Default XAMPP credentials)
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_NAME', getenv('DB_NAME') ?: 'client_inquiry_system');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') ?: '');
define('DB_CHARSET', 'utf8mb4');

/**
 * Returns a singleton PDO connection instance
 *
 * @param bool $selectDb Whether to connect directly to the database or host only (for setup)
 * @return PDO
 * @throws PDOException
 */
function getDatabaseConnection(bool $selectDb = true): PDO {
    static $pdo = null;

    if ($pdo !== null && $selectDb) {
        return $pdo;
    }

    $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";charset=" . DB_CHARSET;
    if ($selectDb) {
        $dsn .= ";dbname=" . DB_NAME;
    }

    $initCommandAttr = defined('Pdo\Mysql::ATTR_INIT_COMMAND')
        ? constant('Pdo\Mysql::ATTR_INIT_COMMAND')
        : (defined('PDO::MYSQL_ATTR_INIT_COMMAND') ? constant('PDO::MYSQL_ATTR_INIT_COMMAND') : 1002);

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
        $initCommandAttr             => "SET NAMES " . DB_CHARSET
    ];

    try {
        $connection = new PDO($dsn, DB_USER, DB_PASS, $options);
        if ($selectDb) {
            $pdo = $connection;
        }
        return $connection;
    } catch (PDOException $e) {
        // If access denied, try fallback password (e.g. '1234' or blank '')
        if ((int)$e->getCode() === 1045 || strpos($e->getMessage(), '1045') !== false) {
            $altPass = (DB_PASS === '') ? '1234' : '';
            try {
                $connection = new PDO($dsn, DB_USER, $altPass, $options);
                if ($selectDb) {
                    $pdo = $connection;
                }
                return $connection;
            } catch (PDOException $e2) {
                // Keep original exception for error logging
            }
        }
        // Log the actual error securely
        error_log("Database connection failed: " . $e->getMessage());
        throw $e;
    }
}

/**
 * Helper to check if the database exists and can be queried
 *
 * @return bool
 */
function isDatabaseReady(): bool {
    try {
        $pdo = getDatabaseConnection(true);
        $stmt = $pdo->query("SHOW TABLES LIKE 'inquiries'");
        return $stmt->rowCount() > 0;
    } catch (Exception $e) {
        return false;
    }
}

