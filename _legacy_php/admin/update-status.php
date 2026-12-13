<?php
/**
 * Inquiro - API: Update Inquiry Status
 * Secure status change controller with CSRF verification and audit logging
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

// Authentication guard
requireLogin('login.php');

// Strictly enforce POST method
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Invalid request method. POST required.', [], 405);
}

// Enforce CSRF verification
if (!verifyCsrfToken()) {
    jsonResponse(false, 'CSRF token validation failed. Please refresh your session.', [], 403);
}

$id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);
$status = sanitizeInput($_POST['status'] ?? '');

if (!$id) {
    jsonResponse(false, 'Invalid inquiry identifier.', [], 400);
}

$allowedStatuses = getAllowedStatuses();
if (!in_array($status, $allowedStatuses, true)) {
    jsonResponse(false, 'Invalid status specified. Allowed values: ' . implode(', ', $allowedStatuses), [], 422);
}

try {
    $pdo = getDatabaseConnection();

    // Verify record exists first
    $stmtCheck = $pdo->prepare("SELECT id, name, status FROM inquiries WHERE id = :id LIMIT 1");
    $stmtCheck->execute([':id' => $id]);
    $existing = $stmtCheck->fetch();

    if (!$existing) {
        jsonResponse(false, 'Inquiry not found.', [], 404);
    }

    $oldStatus = $existing['status'];

    // Update status
    $stmtUpdate = $pdo->prepare("UPDATE inquiries SET status = :status, updated_at = NOW() WHERE id = :id");
    $stmtUpdate->execute([
        ':status' => $status,
        ':id'     => $id
    ]);

    // Record audit log
    $admin = getCurrentAdmin();
    logActivity($pdo, $admin['id'] ?? null, 'status_updated', "Inquiry #$id ({$existing['name']}) status changed from '$oldStatus' to '$status'");

    // Fetch updated real-time stats directly from MySQL
    $updatedStats = getDashboardStats($pdo);
    $statusMeta = getStatusMeta($status);

    jsonResponse(true, "Inquiry #INQ-" . str_pad((string)$id, 4, '0', STR_PAD_LEFT) . " status updated to $status.", [
        'id'          => $id,
        'status'      => $status,
        'status_meta' => $statusMeta,
        'stats'       => $updatedStats
    ]);

} catch (PDOException $e) {
    error_log("Failed to update status for inquiry #$id: " . $e->getMessage());
    jsonResponse(false, 'Database error while updating inquiry status.', [], 500);
}

