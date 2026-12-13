<?php
/**
 * Inquiro - Administrator Logout Handler
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

// Record logout in audit log if admin was logged in
if (isLoggedIn()) {
    try {
        $pdo = getDatabaseConnection();
        $admin = getCurrentAdmin();
        logActivity($pdo, $admin['id'] ?? null, 'logout', 'Admin signed out securely');
    } catch (Exception $e) {
        // Continue logout even if logging fails
    }
}

// Destroy session and cookies
logoutAdmin();

// Set flash message for login screen
setFlashMessage('success', 'You have been logged out securely.');
header('Location: login.php');
exit;

