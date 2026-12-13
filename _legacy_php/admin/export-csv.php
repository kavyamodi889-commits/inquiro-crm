<?php
/**
 * Inquiro - Admin Feature: Export Inquiries to CSV
 * Supports filtered exporting with Excel-compatible UTF-8 BOM
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

// Authentication guard
requireLogin('login.php');

$search  = sanitizeInput($_GET['search'] ?? '');
$status  = sanitizeInput($_GET['status'] ?? '');
$service = sanitizeInput($_GET['service'] ?? '');

try {
    $pdo = getDatabaseConnection();

    $whereClauses = [];
    $params = [];

    if ($status !== '' && in_array($status, getAllowedStatuses(), true)) {
        $whereClauses[] = "status = :status";
        $params[':status'] = $status;
    }

    if ($service !== '') {
        $whereClauses[] = "service = :service";
        $params[':service'] = $service;
    }

    if ($search !== '') {
        $whereClauses[] = "(name LIKE :search_name OR email LIKE :search_email OR phone LIKE :search_phone OR message LIKE :search_msg)";
        $searchWildcard = "%" . $search . "%";
        $params[':search_name']  = $searchWildcard;
        $params[':search_email'] = $searchWildcard;
        $params[':search_phone'] = $searchWildcard;
        $params[':search_msg']   = $searchWildcard;
    }

    $sql = "SELECT id, name, email, phone, service, status, message, ip_address, created_at, updated_at FROM inquiries";
    if (!empty($whereClauses)) {
        $sql .= " WHERE " . implode(" AND ", $whereClauses);
    }
    $sql .= " ORDER BY created_at DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    // Set download headers
    $filename = "inquiro_inquiries_" . date('Y-m-d_His') . ".csv";
    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('Pragma: no-cache');
    header('Expires: 0');

    $output = fopen('php://output', 'w');

    // Output UTF-8 BOM so Microsoft Excel renders international characters and accents accurately
    fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));

    // CSV Header row
    fputcsv($output, [
        'Ticket ID',
        'Customer Name',
        'Email Address',
        'Phone Number',
        'Service Requested',
        'Status',
        'Message Brief',
        'Submitted At',
        'Last Updated At',
        'Client IP'
    ]);

    foreach ($rows as $row) {
        fputcsv($output, [
            '#INQ-' . str_pad((string)$row['id'], 4, '0', STR_PAD_LEFT),
            $row['name'],
            $row['email'],
            $row['phone'],
            $row['service'],
            $row['status'],
            $row['message'],
            $row['created_at'],
            $row['updated_at'],
            $row['ip_address']
        ]);
    }

    fclose($output);

    // Record activity log
    $admin = getCurrentAdmin();
    logActivity($pdo, $admin['id'] ?? null, 'export_csv', "Exported " . count($rows) . " inquiries to CSV");
    exit;

} catch (PDOException $e) {
    error_log("Failed to export inquiries: " . $e->getMessage());
    die("Export failed: " . $e->getMessage());
}

