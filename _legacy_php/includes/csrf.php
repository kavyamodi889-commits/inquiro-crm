<?php
/**
 * Inquiro - CSRF Protection Module
 * Provides cryptographically secure Cross-Site Request Forgery defenses
 */

if (session_status() === PHP_SESSION_NONE) {
    // Ensure session options are secure
    ini_set('session.cookie_httponly', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_samesite', 'Lax');
    session_start();
}

/**
 * Generate or retrieve an active CSRF token for the current session
 *
 * @return string
 */
function generateCsrfToken(): string {
    if (empty($_SESSION['csrf_token']) || empty($_SESSION['csrf_token_time'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        $_SESSION['csrf_token_time'] = time();
    }
    
    // Rotate token if older than 4 hours
    if (time() - $_SESSION['csrf_token_time'] > 14400) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        $_SESSION['csrf_token_time'] = time();
    }
    
    return $_SESSION['csrf_token'];
}

/**
 * Render a hidden HTML input containing the CSRF token
 *
 * @return string
 */
function getCsrfInput(): string {
    $token = htmlspecialchars(generateCsrfToken(), ENT_QUOTES, 'UTF-8');
    return '<input type="hidden" name="csrf_token" value="' . $token . '">';
}

/**
 * Verify submitted CSRF token against session token
 *
 * @param string|null $token Submitted token; if null, auto-retrieves from $_POST or HTTP headers
 * @return bool
 */
function verifyCsrfToken(?string $token = null): bool {
    if ($token === null) {
        if (!empty($_POST['csrf_token'])) {
            $token = $_POST['csrf_token'];
        } elseif (!empty($_SERVER['HTTP_X_CSRF_TOKEN'])) {
            $token = $_SERVER['HTTP_X_CSRF_TOKEN'];
        } else {
            // Check raw JSON body if request is application/json
            $input = json_decode(file_get_contents('php://input'), true);
            if (is_array($input) && !empty($input['csrf_token'])) {
                $token = $input['csrf_token'];
            }
        }
    }

    if (empty($token) || empty($_SESSION['csrf_token'])) {
        return false;
    }

    return hash_equals($_SESSION['csrf_token'], (string)$token);
}

/**
 * Strict validation guard that halts execution on CSRF failure
 *
 * @param bool $isAjax
 * @return void
 */
function requireCsrfToken(bool $isAjax = false): void {
    if (!verifyCsrfToken()) {
        if ($isAjax || (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest')) {
            header('Content-Type: application/json; charset=UTF-8');
            http_response_code(403);
            echo json_encode([
                'success' => false,
                'message' => 'CSRF verification failed or security token expired. Please reload the page and try again.'
            ]);
            exit;
        } else {
            http_response_code(403);
            die('Invalid or expired security token. Please return to the previous page and refresh.');
        }
    }
}

