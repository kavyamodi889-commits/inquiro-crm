<?php
/**
 * Inquiro - Public Inquiry Submission Handler
 * Handles both AJAX JSON requests and classic form POST submissions
 */

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/csrf.php';
require_once __DIR__ . '/includes/functions.php';

// Detect if this is an AJAX or Fetch request
$isAjax = (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest')
          || (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false)
          || (isset($_SERVER['CONTENT_TYPE']) && strpos($_SERVER['CONTENT_TYPE'], 'application/json') !== false);

// Only accept POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    if ($isAjax) {
        jsonResponse(false, 'Method not allowed. POST required.', [], 405);
    } else {
        header('Location: index.php');
        exit;
    }
}

// 1. Verify CSRF Token
if (!verifyCsrfToken()) {
    if ($isAjax) {
        jsonResponse(false, 'Security validation failed (CSRF token expired or invalid). Please reload the page.', [], 403);
    } else {
        setFlashMessage('error', 'Security verification failed. Please refresh the page and try again.');
        header('Location: index.php#inquiry-section');
        exit;
    }
}

// 2. Anti-bot honeypot check
if (!empty($_POST['inquiro_hp'])) {
    // Silently drop bot submissions
    if ($isAjax) {
        jsonResponse(true, 'Your inquiry has been submitted.', ['id' => 999]);
    } else {
        header('Location: index.php?success=1');
        exit;
    }
}

// 3. Extract and sanitize inputs
$name    = sanitizeInput($_POST['name'] ?? '');
$email   = sanitizeInput($_POST['email'] ?? '');
$phone   = sanitizeInput($_POST['phone'] ?? '');
$service = sanitizeInput($_POST['service'] ?? '');
$message = sanitizeInput($_POST['message'] ?? '');

$errors = [];

// Name validation
if (empty($name)) {
    $errors['name'] = 'Full name is required.';
} elseif (mb_strlen($name) < 2) {
    $errors['name'] = 'Name must be at least 2 characters.';
} elseif (mb_strlen($name) > 150) {
    $errors['name'] = 'Name cannot exceed 150 characters.';
}

// Email validation
if (empty($email)) {
    $errors['email'] = 'Email address is required.';
} elseif (!validateEmail($email)) {
    $errors['email'] = 'Please enter a valid email address.';
}

// Phone validation
if (empty($phone)) {
    $errors['phone'] = 'Phone number is required.';
} elseif (!validatePhone($phone)) {
    $errors['phone'] = 'Please enter a valid phone number (at least 7 digits).';
}

// Service validation
$availableServices = array_keys(getAvailableServices());
if (empty($service)) {
    $errors['service'] = 'Please select a service category.';
} elseif (!in_array($service, $availableServices, true)) {
    $errors['service'] = 'The selected service is not recognized.';
}

// Message validation
if (empty($message)) {
    $errors['message'] = 'Message is required.';
} elseif (mb_strlen($message) < 10) {
    $errors['message'] = 'Please provide more details (minimum 10 characters).';
} elseif (mb_strlen($message) > 2000) {
    $errors['message'] = 'Message cannot exceed 2000 characters.';
}

// Handle validation errors
if (!empty($errors)) {
    $firstError = reset($errors);
    if ($isAjax) {
        jsonResponse(false, $firstError, ['errors' => $errors], 422);
    } else {
        setFlashMessage('error', $firstError);
        header('Location: index.php#inquiry-section');
        exit;
    }
}

// 4. Database insertion with PDO prepared statement
try {
    $pdo = getDatabaseConnection();

    // Check for duplicate rapid submission (within 60 seconds with same email and message)
    $stmtDup = $pdo->prepare("SELECT id FROM inquiries WHERE email = :email AND message = :message AND created_at >= DATE_SUB(NOW(), INTERVAL 60 SECOND) LIMIT 1");
    $stmtDup->execute([':email' => $email, ':message' => $message]);
    if ($stmtDup->fetch()) {
        $msg = 'A duplicate inquiry was recently received from this email. Our team has already logged your request.';
        if ($isAjax) {
            jsonResponse(true, $msg, ['duplicate' => true]);
        } else {
            setFlashMessage('success', $msg);
            header('Location: index.php#inquiry-section');
            exit;
        }
    }

    $ipAddress = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';

    $stmt = $pdo->prepare("INSERT INTO inquiries (name, email, phone, service, message, status, ip_address, created_at) VALUES (:name, :email, :phone, :service, :message, 'Pending', :ip, NOW())");
    $stmt->execute([
        ':name'    => $name,
        ':email'   => $email,
        ':phone'   => $phone,
        ':service' => $service,
        ':message' => $message,
        ':ip'      => $ipAddress
    ]);

    $newInquiryId = (int)$pdo->lastInsertId();

    // Optionally record audit log
    logActivity($pdo, null, 'inquiry_submitted', "New inquiry #$newInquiryId submitted by $name ($email)");

    // Success response
    $successMessage = "Thank you! Your inquiry has been submitted successfully (Reference #INQ-" . str_pad((string)$newInquiryId, 4, '0', STR_PAD_LEFT) . ").";

    if ($isAjax) {
        jsonResponse(true, $successMessage, [
            'id'        => $newInquiryId,
            'name'      => $name,
            'ticket_id' => '#INQ-' . str_pad((string)$newInquiryId, 4, '0', STR_PAD_LEFT)
        ]);
    } else {
        setFlashMessage('success', $successMessage);
        $_SESSION['last_submitted_id'] = $newInquiryId;
        header('Location: index.php#inquiry-section');
        exit;
    }

} catch (PDOException $e) {
    error_log("Failed to insert inquiry: " . $e->getMessage());

    $errorMessage = 'A database error occurred while recording your inquiry. Please ensure the database is initialized at setup.php.';
    if ($isAjax) {
        jsonResponse(false, $errorMessage, [], 500);
    } else {
        setFlashMessage('error', $errorMessage);
        header('Location: index.php#inquiry-section');
        exit;
    }
}

