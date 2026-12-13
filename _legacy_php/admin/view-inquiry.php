<?php
/**
 * Inquiro - API: View Inquiry Details
 * Endpoint returns inquiry information for admin inspection modal
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

// Authentication guard
requireLogin('login.php');

$id = filter_var($_GET['id'] ?? $_POST['id'] ?? null, FILTER_VALIDATE_INT);

if (!$id) {
    jsonResponse(false, 'Invalid inquiry ID specified.', [], 400);
}

try {
    $pdo = getDatabaseConnection();
    $stmt = $pdo->prepare("SELECT id, name, email, phone, service, message, status, ip_address, created_at, updated_at FROM inquiries WHERE id = :id LIMIT 1");
    $stmt->execute([':id' => $id]);
    $inquiry = $stmt->fetch();

    if (!$inquiry) {
        jsonResponse(false, 'Inquiry not found or may have been deleted.', [], 404);
    }

    $inquiry['ticket_id'] = '#INQ-' . str_pad((string)$inquiry['id'], 4, '0', STR_PAD_LEFT);
    $inquiry['formatted_date'] = formatDate($inquiry['created_at']);
    $inquiry['time_ago'] = timeAgo($inquiry['created_at']);
    $inquiry['status_meta'] = getStatusMeta($inquiry['status']);

    jsonResponse(true, 'Inquiry retrieved successfully.', $inquiry);

} catch (PDOException $e) {
    error_log("Error retrieving inquiry #$id: " . $e->getMessage());
    jsonResponse(false, 'Database error while fetching inquiry details.', [], 500);
}

