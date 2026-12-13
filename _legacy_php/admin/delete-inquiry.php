<?php
/**
 * Inquiro - API: Secure Delete Inquiry Controller
 * Requires Admin Auth, POST Method, and Cryptographic CSRF Verification
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

// Authentication guard
requireLogin('login.php');

// Explicitly block GET requests to adhere strictly to non-destructive web standards
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Destructive actions are prohibited via GET requests. POST method required.', [], 405);
}

// Enforce CSRF verification
if (!verifyCsrfToken()) {
    jsonResponse(false, 'CSRF token verification failed or session expired.', [], 403);
}

$id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);

if (!$id) {
    jsonResponse(false, 'Invalid inquiry ID specified for deletion.', [], 400);
}

try {
    $pdo = getDatabaseConnection();

    // Verify record exists before deletion
    $stmtCheck = $pdo->prepare("SELECT id, name, email FROM inquiries WHERE id = :id LIMIT 1");
    $stmtCheck->execute([':id' => $id]);
    $inquiry = $stmtCheck->fetch();

    if (!$inquiry) {
        jsonResponse(false, 'Inquiry does not exist or has already been deleted.', [], 404);
    }

    // Execute deletion with prepared statement
    $stmtDelete = $pdo->prepare("DELETE FROM inquiries WHERE id = :id");
    $stmtDelete->execute([':id' => $id]);

    // Record administrative activity
    $admin = getCurrentAdmin();
    logActivity($pdo, $admin['id'] ?? null, 'inquiry_deleted', "Deleted inquiry #$id from {$inquiry['name']} ({$inquiry['email']})");

    // Fetch updated real-time dashboard statistics directly from MySQL
    $updatedStats = getDashboardStats($pdo);

    jsonResponse(true, "Inquiry #INQ-" . str_pad((string)$id, 4, '0', STR_PAD_LEFT) . " permanently deleted.", [
        'id'    => $id,
        'stats' => $updatedStats
    ]);

} catch (PDOException $e) {
    error_log("Failed to delete inquiry #$id: " . $e->getMessage());
    jsonResponse(false, 'A database error occurred while deleting the inquiry.', [], 500);
}

