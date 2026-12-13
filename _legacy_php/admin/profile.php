<?php
/**
 * Inquiro - Administrator Profile & Security Settings
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

// Authentication guard
requireLogin('login.php');

$currentAdmin = getCurrentAdmin();
$adminId = $currentAdmin['id'];
$pdo = getDatabaseConnection();

$success = getFlashMessage('success');
$error = getFlashMessage('error');

// Handle Profile Information Update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action_update_profile'])) {
    if (!verifyCsrfToken()) {
        $error = 'Security verification failed (CSRF token expired).';
    } else {
        $name = sanitizeInput($_POST['name'] ?? '');
        $email = sanitizeInput($_POST['email'] ?? '');

        if (empty($name) || empty($email)) {
            $error = 'Name and email address are required.';
        } elseif (!validateEmail($email)) {
            $error = 'Please enter a valid email address.';
        } else {
            // Check if email already used by another admin
            $stmtCheck = $pdo->prepare("SELECT id FROM admins WHERE email = :email AND id != :id");
            $stmtCheck->execute([':email' => $email, ':id' => $adminId]);
            if ($stmtCheck->fetch()) {
                $error = 'This email address is already registered to another administrator.';
            } else {
                $stmtUp = $pdo->prepare("UPDATE admins SET name = :name, email = :email, updated_at = NOW() WHERE id = :id");
                $stmtUp->execute([':name' => $name, ':email' => $email, ':id' => $adminId]);

                $_SESSION['admin_name'] = $name;
                $_SESSION['admin_email'] = $email;

                logActivity($pdo, $adminId, 'profile_updated', "Admin profile details updated");
                setFlashMessage('success', 'Profile information updated successfully.');
                header('Location: profile.php');
                exit;
            }
        }
    }
}

// Handle Password Change
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action_change_password'])) {
    if (!verifyCsrfToken()) {
        $error = 'Security verification failed (CSRF token expired).';
    } else {
        $currentPassword = $_POST['current_password'] ?? '';
        $newPassword = $_POST['new_password'] ?? '';
        $confirmPassword = $_POST['confirm_password'] ?? '';

        if (empty($currentPassword) || empty($newPassword) || empty($confirmPassword)) {
            $error = 'All password fields are required.';
        } elseif ($newPassword !== $confirmPassword) {
            $error = 'The new password and confirmation password do not match.';
        } elseif (strlen($newPassword) < 8) {
            $error = 'The new password must be at least 8 characters long.';
        } else {
            // Verify current password
            $stmtAdmin = $pdo->prepare("SELECT password FROM admins WHERE id = :id");
            $stmtAdmin->execute([':id' => $adminId]);
            $hash = $stmtAdmin->fetchColumn();

            if (!password_verify($currentPassword, $hash)) {
                $error = 'Your existing password is incorrect.';
            } else {
                $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
                $stmtPass = $pdo->prepare("UPDATE admins SET password = :password, updated_at = NOW() WHERE id = :id");
                $stmtPass->execute([':password' => $newHash, ':id' => $adminId]);

                logActivity($pdo, $adminId, 'password_changed', "Admin password was changed successfully");
                setFlashMessage('success', 'Password successfully updated.');
                header('Location: profile.php');
                exit;
            }
        }
    }
}

// Fetch current admin database record
$stmtAdminData = $pdo->prepare("SELECT name, email, role, created_at, updated_at FROM admins WHERE id = :id");
$stmtAdminData->execute([':id' => $adminId]);
$adminProfile = $stmtAdminData->fetch();

// Fetch recent activity logs
$stmtLogs = $pdo->prepare("SELECT action, details, ip_address, created_at FROM activity_logs WHERE admin_id = :id ORDER BY created_at DESC LIMIT 6");
$stmtLogs->execute([':id' => $adminId]);
$recentLogs = $stmtLogs->fetchAll();

$pageTitle = 'Admin Profile & Security';
$activeMenu = 'profile';

require_once __DIR__ . '/../includes/admin-header.php';
require_once __DIR__ . '/../includes/admin-sidebar.php';
?>

<!-- Main Content Wrapper -->
<div class="dashboard-main-content">
    <div class="content-container">
        <!-- Breadcrumb & Title -->
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
            <div>
                <nav aria-label="breadcrumb">
                    <ol class="breadcrumb mb-1 small">
                        <li class="breadcrumb-item"><a href="dashboard.php" class="text-decoration-none">Dashboard</a></li>
                        <li class="breadcrumb-item active" aria-current="page">Profile & Security</li>
                    </ol>
                </nav>
                <h2 class="fw-bold mb-0">Administrator Settings</h2>
            </div>
            <a href="dashboard.php" class="btn btn-outline-custom btn-sm">
                <i class="bi bi-arrow-left me-1"></i> Back to Dashboard
            </a>
        </div>

        <?php if (!empty($success)): ?>
            <div class="alert alert-success d-flex align-items-center gap-2 py-2 px-3 rounded-3 small mb-4">
                <i class="bi bi-check-circle-fill text-success flex-shrink-0"></i>
                <div><?= escapeHtml($success) ?></div>
            </div>
        <?php endif; ?>

        <?php if (!empty($error)): ?>
            <div class="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 rounded-3 small mb-4">
                <i class="bi bi-exclamation-triangle-fill text-danger flex-shrink-0"></i>
                <div><?= escapeHtml($error) ?></div>
            </div>
        <?php endif; ?>

        <div class="row g-4">
            <!-- Col 1: Profile Information -->
            <div class="col-lg-6">
                <div class="card p-4 rounded-4 border shadow-xs h-100">
                    <div class="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
                        <div class="avatar-large bg-primary text-white fw-bold">
                            <?= strtoupper(substr($adminProfile['name'] ?? 'AD', 0, 2)) ?>
                        </div>
                        <div>
                            <h5 class="fw-bold mb-1"><?= escapeHtml($adminProfile['name']) ?></h5>
                            <span class="badge bg-primary-subtle text-primary border border-primary-subtle">
                                <?= escapeHtml($adminProfile['role']) ?>
                            </span>
                        </div>
                    </div>

                    <h6 class="fw-bold mb-3">General Information</h6>
                    <form method="POST" action="profile.php">
                        <?= getCsrfInput() ?>
                        <input type="hidden" name="action_update_profile" value="1">

                        <div class="mb-3">
                            <label class="form-label small fw-semibold">Display Name</label>
                            <input type="text" name="name" class="form-control form-control-custom" value="<?= escapeHtml($adminProfile['name']) ?>" required>
                        </div>

                        <div class="mb-3">
                            <label class="form-label small fw-semibold">Email Address</label>
                            <input type="email" name="email" class="form-control form-control-custom" value="<?= escapeHtml($adminProfile['email']) ?>" required>
                        </div>

                        <div class="mb-4">
                            <label class="form-label small fw-semibold text-muted">Account Registered</label>
                            <input type="text" class="form-control form-control-custom bg-light" value="<?= formatDate($adminProfile['created_at']) ?>" readonly disabled>
                        </div>

                        <button type="submit" class="btn btn-primary-custom btn-sm">
                            <i class="bi bi-check2 me-1"></i> Save Profile Details
                        </button>
                    </form>
                </div>
            </div>

            <!-- Col 2: Change Password -->
            <div class="col-lg-6">
                <div class="card p-4 rounded-4 border shadow-xs h-100">
                    <div class="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom">
                        <i class="bi bi-shield-lock-fill text-primary fs-4"></i>
                        <div>
                            <h5 class="fw-bold mb-0">Security & Credentials</h5>
                            <span class="text-muted small">Update your administrative access password</span>
                        </div>
                    </div>

                    <form method="POST" action="profile.php">
                        <?= getCsrfInput() ?>
                        <input type="hidden" name="action_change_password" value="1">

                        <div class="mb-3">
                            <label class="form-label small fw-semibold">Current Password</label>
                            <input type="password" name="current_password" class="form-control form-control-custom" placeholder="••••••••••••" required>
                        </div>

                        <div class="mb-3">
                            <label class="form-label small fw-semibold">New Password (min 8 chars)</label>
                            <input type="password" name="new_password" class="form-control form-control-custom" placeholder="••••••••••••" minlength="8" required>
                        </div>

                        <div class="mb-4">
                            <label class="form-label small fw-semibold">Confirm New Password</label>
                            <input type="password" name="confirm_password" class="form-control form-control-custom" placeholder="••••••••••••" minlength="8" required>
                        </div>

                        <button type="submit" class="btn btn-primary-custom btn-sm">
                            <i class="bi bi-key-fill me-1"></i> Update Password
                        </button>
                    </form>
                </div>
            </div>

            <!-- Col 3: Activity Logs -->
            <div class="col-12">
                <div class="card p-4 rounded-4 border shadow-xs">
                    <h6 class="fw-bold mb-3 d-flex align-items-center gap-2">
                        <i class="bi bi-clock-history text-muted"></i>
                        Recent Activity Log for This Admin
                    </h6>

                    <?php if (empty($recentLogs)): ?>
                        <div class="text-muted small p-3 text-center bg-light rounded-3">No activity logs recorded yet.</div>
                    <?php else: ?>
                        <div class="table-responsive">
                            <table class="table table-sm align-middle text-nowrap mb-0 small">
                                <thead>
                                    <tr class="text-muted">
                                        <th>Action</th>
                                        <th>Details</th>
                                        <th>IP Address</th>
                                        <th>Timestamp</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <?php foreach ($recentLogs as $log): ?>
                                        <tr>
                                            <td>
                                                <span class="badge bg-light text-dark border font-monospace">
                                                    <?= escapeHtml($log['action']) ?>
                                                </span>
                                            </td>
                                            <td class="text-muted"><?= escapeHtml($log['details']) ?></td>
                                            <td><code><?= escapeHtml($log['ip_address']) ?></code></td>
                                            <td class="text-muted"><?= formatDate($log['created_at']) ?></td>
                                        </tr>
                                    <?php endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </div>
</div>

<?php require_once __DIR__ . '/../includes/admin-footer.php'; ?>

