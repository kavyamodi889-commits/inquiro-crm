<?php
/**
 * Inquiro - Global Utility & Security Helper Functions
 */

require_once __DIR__ . '/../config/database.php';

/**
 * Sanitize raw string input for processing
 *
 * @param mixed $data
 * @return string
 */
function sanitizeInput($data): string {
    if (is_null($data)) return '';
    return trim(strip_tags((string)$data));
}

/**
 * Escape output safely for HTML rendering (XSS prevention)
 *
 * @param mixed $data
 * @return string
 */
function escapeHtml($data): string {
    if (is_null($data)) return '';
    return htmlspecialchars((string)$data, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Validate an email address format
 *
 * @param string $email
 * @return bool
 */
function validateEmail(string $email): bool {
    return (bool)filter_var($email, FILTER_VALIDATE_EMAIL) && strlen($email) <= 255;
}

/**
 * Validate a phone number (supports international, brackets, dashes, spaces, 7-20 chars)
 *
 * @param string $phone
 * @return bool
 */
function validatePhone(string $phone): bool {
    $clean = preg_replace('/[\s\-\(\)\+\.]/', '', $phone);
    return strlen($clean) >= 7 && strlen($clean) <= 18 && ctype_digit($clean);
}

/**
 * List of authorized service offerings
 *
 * @return array
 */
function getAvailableServices(): array {
    return [
        'Web Development'      => 'Custom web apps, responsive portals & e-commerce',
        'Software Development' => 'Scalable enterprise software, APIs & microservices',
        'UI/UX Design'         => 'Product strategy, modern UI design systems & prototypes',
        'Digital Marketing'    => 'SEO, brand performance, growth & conversion campaigns',
        'IT Consulting'        => 'Cloud infrastructure, architecture review & cybersecurity',
        'Other Services'       => 'Custom client inquiry or tailored technical solutions'
    ];
}

/**
 * Allowed inquiry status values
 *
 * @return array
 */
function getAllowedStatuses(): array {
    return ['Pending', 'In Progress', 'Completed'];
}

/**
 * Map inquiry status to CSS badge classes and color themes
 *
 * @param string $status
 * @return array ['class' => string, 'dot' => string, 'text' => string]
 */
function getStatusMeta(string $status): array {
    switch (trim($status)) {
        case 'In Progress':
            return [
                'badge_class' => 'badge-in-progress',
                'bg'          => '#EFF8FF',
                'color'       => '#175CD3',
                'dot'         => '#2E90FA',
                'label'       => 'In Progress'
            ];
        case 'Completed':
            return [
                'badge_class' => 'badge-completed',
                'bg'          => '#ECFDF3',
                'color'       => '#027A48',
                'dot'         => '#12B76A',
                'label'       => 'Completed'
            ];
        case 'Pending':
        default:
            return [
                'badge_class' => 'badge-pending',
                'bg'          => '#FFFAEB',
                'color'       => '#B54708',
                'dot'         => '#F79009',
                'label'       => 'Pending'
            ];
    }
}

/**
 * Set a session flash message
 *
 * @param string $type success|error|warning|info
 * @param string $message
 * @return void
 */
function setFlashMessage(string $type, string $message): void {
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    $_SESSION['flash_' . $type] = $message;
}

/**
 * Retrieve and clear flash message
 *
 * @param string $type
 * @return string|null
 */
function getFlashMessage(string $type): ?string {
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
    $key = 'flash_' . $type;
    if (isset($_SESSION[$key])) {
        $msg = $_SESSION[$key];
        unset($_SESSION[$key]);
        return $msg;
    }
    return null;
}

/**
 * Send a standardized JSON response
 *
 * @param bool $success
 * @param string $message
 * @param array $data
 * @param int $statusCode
 * @return void
 */
function jsonResponse(bool $success, string $message, array $data = [], int $statusCode = 200): void {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode([
        'success'   => $success,
        'message'   => $message,
        'data'      => $data,
        'timestamp' => time()
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Format a database datetime into human-friendly format
 *
 * @param string|null $datetime
 * @param bool $includeTime
 * @return string
 */
function formatDate(?string $datetime, bool $includeTime = true): string {
    if (empty($datetime)) return '—';
    try {
        $date = new DateTime($datetime);
        return $includeTime ? $date->format('M j, Y \a\t g:i A') : $date->format('M j, Y');
    } catch (Exception $e) {
        return (string)$datetime;
    }
}

/**
 * Format relative time (e.g., "5 mins ago", "2 days ago")
 *
 * @param string|null $datetime
 * @return string
 */
function timeAgo(?string $datetime): string {
    if (empty($datetime)) return '—';
    try {
        $time = strtotime($datetime);
        $diff = time() - $time;

        if ($diff < 60) {
            return 'Just now';
        } elseif ($diff < 3600) {
            $mins = floor($diff / 60);
            return $mins . ' min' . ($mins > 1 ? 's' : '') . ' ago';
        } elseif ($diff < 86400) {
            $hours = floor($diff / 3600);
            return $hours . ' hr' . ($hours > 1 ? 's' : '') . ' ago';
        } elseif ($diff < 2592000) {
            $days = floor($diff / 86400);
            return $days . ' day' . ($days > 1 ? 's' : '') . ' ago';
        } else {
            return date('M j, Y', $time);
        }
    } catch (Exception $e) {
        return (string)$datetime;
    }
}

/**
 * Calculate dynamic real-time dashboard statistics directly from MySQL
 *
 * @param PDO $pdo
 * @return array
 */
function getDashboardStats(PDO $pdo): array {
    $stats = [
        'total'       => 0,
        'pending'     => 0,
        'in_progress' => 0,
        'completed'   => 0
    ];

    try {
        // Run group by query to get counts efficiently in one roundtrip
        $stmt = $pdo->query("SELECT status, COUNT(*) as count FROM inquiries GROUP BY status");
        while ($row = $stmt->fetch()) {
            $status = $row['status'];
            $count = (int)$row['count'];
            $stats['total'] += $count;

            if ($status === 'Pending') {
                $stats['pending'] = $count;
            } elseif ($status === 'In Progress') {
                $stats['in_progress'] = $count;
            } elseif ($status === 'Completed') {
                $stats['completed'] = $count;
            }
        }
    } catch (Exception $e) {
        error_log("Failed to fetch dashboard stats: " . $e->getMessage());
    }

    return $stats;
}

/**
 * Record an administrative activity log entry
 *
 * @param PDO $pdo
 * @param int|null $adminId
 * @param string $action
 * @param string $details
 * @return void
 */
function logActivity(PDO $pdo, ?int $adminId, string $action, string $details): void {
    try {
        $stmt = $pdo->prepare("INSERT INTO activity_logs (admin_id, action, details, ip_address, created_at) VALUES (:admin_id, :action, :details, :ip, NOW())");
        $stmt->execute([
            ':admin_id' => $adminId,
            ':action'   => $action,
            ':details'  => $details,
            ':ip'       => $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1'
        ]);
    } catch (Exception $e) {
        // Non-blocking log failure
    }
}

