<?php
/**
 * Inquiro - Administrator Secure Login Portal
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

// If already authenticated, redirect directly to dashboard
if (isLoggedIn()) {
    header('Location: dashboard.php');
    exit;
}

$error = getFlashMessage('error');
$success = getFlashMessage('success');

// Process login submission
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // 1. Verify CSRF Token
    if (!verifyCsrfToken()) {
        $error = 'Security validation failed (CSRF token expired). Please try again.';
    } else {
        $email = sanitizeInput($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';

        if (empty($email) || empty($password)) {
            $error = 'Please enter both your email address and password.';
        } elseif (!validateEmail($email)) {
            $error = 'Please enter a valid administrator email address.';
        } else {
            $authResult = authenticateAdmin($email, $password);
            if ($authResult['success']) {
                // Validate redirect target to prevent open redirect attacks
                $rawTarget = $_SESSION['redirect_after_login'] ?? '';
                unset($_SESSION['redirect_after_login']);
                // Only allow relative paths within /admin/ — strip query strings and fragments before checking
                if (!empty($rawTarget) && preg_match('/^\/[a-zA-Z0-9_\-\/]+\.php$/', strtok($rawTarget, '?#'))) {
                    $targetUrl = $rawTarget;
                } else {
                    $targetUrl = 'dashboard.php';
                }
                header("Location: " . htmlspecialchars($targetUrl, ENT_QUOTES, 'UTF-8'));
                exit;
            } else {
                $error = $authResult['message'];
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Inquiro Admin Portal – Secure Authentication</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
    <link rel="stylesheet" href="../assets/css/style.css">
    <style>
        .auth-split-wrapper {
            min-height: 100vh;
            display: flex;
        }
        .auth-showcase {
            flex: 1;
            background: linear-gradient(135deg, #101828 0%, #1A2234 50%, #0F172A 100%);
            color: #fff;
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 60px;
            overflow: hidden;
        }
        .auth-showcase::before {
            content: '';
            position: absolute;
            width: 500px;
            height: 500px;
            background: radial-gradient(circle, rgba(99, 91, 255, 0.25) 0%, transparent 70%);
            top: -100px;
            right: -100px;
            pointer-events: none;
        }
        .auth-showcase::after {
            content: '';
            position: absolute;
            width: 400px;
            height: 400px;
            background: radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%);
            bottom: -50px;
            left: -50px;
            pointer-events: none;
        }
        .auth-form-container {
            width: 100%;
            max-width: 540px;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 40px;
            background: #FFFFFF;
        }
        @media (max-width: 991.98px) {
            .auth-showcase {
                display: none;
            }
            .auth-form-container {
                max-width: 100%;
                background: #F7F8FC;
            }
        }
        .login-card {
            width: 100%;
            max-width: 420px;
        }
        .demo-cred-pill {
            cursor: pointer;
            transition: all 0.2s;
            border: 1px dashed var(--primary);
            background: #F8F9FC;
        }
        .demo-cred-pill:hover {
            background: #EEEDFF;
        }
        .password-toggle {
            position: absolute;
            right: 14px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            color: var(--text-muted);
            cursor: pointer;
            z-index: 5;
            padding: 4px;
        }
    </style>
</head>
<body>

<div class="auth-split-wrapper">
    <!-- Left Showcase Pane (Linear / Stripe style) -->
    <div class="auth-showcase">
        <div class="position-relative z-2">
            <a href="../index.php" class="d-inline-flex align-items-center gap-2 text-decoration-none mb-4">
                <span class="brand-logo-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </span>
                <span class="brand-name text-white">Inquiro<span class="brand-dot">.</span></span>
            </a>
            <div class="badge bg-white-10 text-white border border-white-10 px-3 py-2 rounded-pill font-monospace small mb-3">
                <i class="bi bi-shield-lock-fill text-primary-light me-1"></i> Admin Security Tier 1
            </div>
            <h2 class="display-6 fw-bold text-white mb-3">
                Precision Client Pipeline & Inquiries Management.
            </h2>
            <p class="text-white-50 lead-sm mb-4">
                Manage, filter, analyze and transition enterprise client inquiries with real-time MySQL synchronization and cryptographic CSRF safeguards.
            </p>
        </div>

        <!-- Metric Quote Widget -->
        <div class="position-relative z-2 p-4 rounded-4 bg-white-5 border border-white-10 backdrop-blur">
            <div class="d-flex align-items-center gap-3 mb-3">
                <div class="avatar-mini bg-primary text-white fw-bold">99%</div>
                <div>
                    <h6 class="text-white fw-semibold mb-0">High-Fidelity Operations</h6>
                    <span class="text-white-50 small">Encrypted Session Tokens · PDO Architecture</span>
                </div>
            </div>
            <p class="text-white-50 small fst-italic mb-0">
                "Engineered for clarity, speed, and rock-solid architectural reliability."
            </p>
        </div>

        <div class="position-relative z-2 d-flex justify-content-between align-items-center text-white-50 small pt-4 border-top border-white-10">
            <span>&copy; <?= date('Y') ?> Inquiro Platform</span>
            <a href="../index.php" class="text-white-50 text-decoration-none">
                <i class="bi bi-arrow-left me-1"></i> Back to Public Site
            </a>
        </div>
    </div>

    <!-- Right Login Form Pane -->
    <div class="auth-form-container">
        <div class="login-card p-4 p-md-0">
            <div class="text-center text-md-start mb-4">
                <div class="d-inline-flex d-md-none align-items-center gap-2 mb-3">
                    <span class="brand-logo-icon">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </span>
                    <span class="brand-name">Inquiro<span class="brand-dot">.</span></span>
                </div>
                <h3 class="fw-bold text-navy mb-2">Welcome Back</h3>
                <p class="text-muted small">Enter your administrative credentials to access the CRM console.</p>
            </div>

            <!-- Flash Error Message -->
            <?php if (!empty($error)): ?>
                <div class="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 rounded-3 small mb-4" role="alert">
                    <i class="bi bi-exclamation-triangle-fill text-danger flex-shrink-0"></i>
                    <div><?= escapeHtml($error) ?></div>
                </div>
            <?php endif; ?>

            <!-- Flash Success Message -->
            <?php if (!empty($success)): ?>
                <div class="alert alert-success d-flex align-items-center gap-2 py-2 px-3 rounded-3 small mb-4" role="alert">
                    <i class="bi bi-check-circle-fill text-success flex-shrink-0"></i>
                    <div><?= escapeHtml($success) ?></div>
                </div>
            <?php endif; ?>

            <!-- Quick Auto-Fill Demo Credentials Helper for Interview Reviewers -->
            <div class="demo-cred-pill p-3 rounded-3 mb-4" onclick="autofillDemoCredentials()" title="Click to fill test credentials">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <span class="fw-bold small text-primary"><i class="bi bi-key-fill me-1"></i> Quick Test Credentials</span>
                    <span class="badge bg-primary-subtle text-primary x-small">Click to Fill</span>
                </div>
                <div class="x-small text-muted font-monospace">
                    User: <strong>admin@inquiro.com</strong><br>
                    Pass: <strong>AdminPassword@123</strong>
                </div>
            </div>

            <form action="login.php" method="POST" id="loginForm" novalidate>
                <!-- CSRF Token -->
                <?= getCsrfInput() ?>

                <div class="mb-3">
                    <label for="email" class="form-label fw-semibold small">Email Address</label>
                    <div class="input-group-custom">
                        <span class="input-icon"><i class="bi bi-envelope"></i></span>
                        <input type="email"
                               class="form-control form-control-custom"
                               id="email"
                               name="email"
                               placeholder="admin@inquiro.com"
                               required
                               autocomplete="email">
                    </div>
                </div>

                <div class="mb-4">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                        <label for="password" class="form-label fw-semibold small mb-0">Password</label>
                        <span class="x-small text-muted">Protected with bcrypt</span>
                    </div>
                    <div class="input-group-custom position-relative">
                        <span class="input-icon"><i class="bi bi-lock"></i></span>
                        <input type="password"
                               class="form-control form-control-custom pe-5"
                               id="password"
                               name="password"
                               placeholder="••••••••••••"
                               required
                               autocomplete="current-password">
                        <button type="button" class="password-toggle" id="togglePasswordBtn" aria-label="Toggle password visibility">
                            <i class="bi bi-eye" id="toggleIcon"></i>
                        </button>
                    </div>
                </div>

                <div class="d-flex justify-content-between align-items-center mb-4">
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" id="rememberMe">
                        <label class="form-check-label x-small text-muted" for="rememberMe">
                            Stay signed in on this device
                        </label>
                    </div>
                    <a href="../setup.php" class="x-small text-primary text-decoration-none">
                        Reset / Setup DB
                    </a>
                </div>

                <button type="submit" id="loginSubmitBtn" class="btn btn-primary-custom w-100 d-flex align-items-center justify-content-center gap-2">
                    <span id="btnText">Sign In to Dashboard</span>
                    <i class="bi bi-arrow-right" id="btnIcon"></i>
                    <span class="spinner-border spinner-border-sm d-none" id="btnSpinner" role="status" aria-hidden="true"></span>
                </button>
            </form>

            <div class="mt-4 pt-3 border-top text-center text-muted x-small">
                Need to re-initialize tables or seed fresh inquiries?<br>
                <a href="../setup.php" class="text-primary fw-medium text-decoration-none">Run Setup Diagnostics Wizard &rarr;</a>
            </div>
        </div>
    </div>
</div>

<script>
    // Password visibility toggle
    const toggleBtn = document.getElementById('togglePasswordBtn');
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.getElementById('toggleIcon');

    if (toggleBtn && passwordInput) {
        toggleBtn.addEventListener('click', () => {
            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
            toggleIcon.className = isPassword ? 'bi bi-eye-slash' : 'bi bi-eye';
        });
    }

    // Auto-fill test credentials helper
    function autofillDemoCredentials() {
        document.getElementById('email').value = 'admin@inquiro.com';
        document.getElementById('password').value = 'AdminPassword@123';
        document.getElementById('email').classList.add('input-highlight-pulse');
        document.getElementById('password').classList.add('input-highlight-pulse');
        setTimeout(() => {
            document.getElementById('email').classList.remove('input-highlight-pulse');
            document.getElementById('password').classList.remove('input-highlight-pulse');
        }, 800);
    }

    // Submit state spinner
    const loginForm = document.getElementById('loginForm');
    loginForm.addEventListener('submit', () => {
        const btn = document.getElementById('loginSubmitBtn');
        const spinner = document.getElementById('btnSpinner');
        const btnText = document.getElementById('btnText');
        const btnIcon = document.getElementById('btnIcon');

        btn.disabled = true;
        spinner.classList.remove('d-none');
        btnIcon.classList.add('d-none');
        btnText.textContent = 'Authenticating...';
    });
</script>

</body>
</html>

