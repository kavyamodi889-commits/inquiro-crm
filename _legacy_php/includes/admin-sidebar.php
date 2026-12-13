<?php
/**
 * Inquiro - Administrator Sidebar Navigation
 */

$activeMenu = $activeMenu ?? 'dashboard';
$sidebarStats = $sidebarStats ?? ['total' => 0, 'pending' => 0, 'in_progress' => 0, 'completed' => 0];
?>
<!-- Mobile Sidebar Overlay Backdrop -->
<div class="sidebar-backdrop" id="sidebarBackdrop"></div>

<!-- Left Sidebar Navigation -->
<aside class="dashboard-sidebar" id="dashboardSidebar">
    <!-- Brand / Logo Area -->
    <div class="sidebar-header d-flex align-items-center justify-content-between">
        <a href="dashboard.php" class="sidebar-brand d-flex align-items-center gap-2 text-decoration-none">
            <span class="brand-logo-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </span>
            <div class="d-flex flex-column">
                <span class="brand-name">Inquiro<span class="brand-dot">.</span></span>
                <span class="sidebar-tagline">CRM Console</span>
            </div>
        </a>

        <!-- Mobile Close Button -->
        <button class="btn btn-sm btn-icon d-lg-none" id="sidebarCloseBtn" aria-label="Close sidebar">
            <i class="bi bi-x-lg"></i>
        </button>
    </div>

    <!-- Navigation Menu Items -->
    <div class="sidebar-nav-container">
        <div class="sidebar-section-title">Navigation</div>
        <ul class="sidebar-menu list-unstyled">
            <li class="menu-item">
                <a href="dashboard.php" class="menu-link <?= $activeMenu === 'dashboard' ? 'active' : '' ?>">
                    <i class="bi bi-grid-1x2-fill menu-icon"></i>
                    <span>Overview</span>
                </a>
            </li>
            <li class="menu-item">
                <a href="inquiries.php" class="menu-link <?= $activeMenu === 'inquiries' ? 'active' : '' ?>">
                    <i class="bi bi-inbox-fill menu-icon"></i>
                    <span>All Inquiries</span>
                    <?php if (!empty($sidebarStats['total'])): ?>
                        <span class="badge-count count-neutral"><?= $sidebarStats['total'] ?></span>
                    <?php endif; ?>
                </a>
            </li>
        </ul>

        <div class="sidebar-section-title">Status Pipelines</div>
        <ul class="sidebar-menu list-unstyled">
            <li class="menu-item">
                <a href="inquiries.php?status=Pending" class="menu-link <?= ($activeMenu === 'pending') ? 'active' : '' ?>">
                    <span class="status-indicator-dot dot-pending"></span>
                    <span>Pending</span>
                    <?php if (!empty($sidebarStats['pending'])): ?>
                        <span class="badge-count count-pending"><?= $sidebarStats['pending'] ?></span>
                    <?php endif; ?>
                </a>
            </li>
            <li class="menu-item">
                <a href="inquiries.php?status=In+Progress" class="menu-link <?= ($activeMenu === 'in_progress') ? 'active' : '' ?>">
                    <span class="status-indicator-dot dot-progress"></span>
                    <span>In Progress</span>
                    <?php if (!empty($sidebarStats['in_progress'])): ?>
                        <span class="badge-count count-progress"><?= $sidebarStats['in_progress'] ?></span>
                    <?php endif; ?>
                </a>
            </li>
            <li class="menu-item">
                <a href="inquiries.php?status=Completed" class="menu-link <?= ($activeMenu === 'completed') ? 'active' : '' ?>">
                    <span class="status-indicator-dot dot-completed"></span>
                    <span>Completed</span>
                    <?php if (!empty($sidebarStats['completed'])): ?>
                        <span class="badge-count count-completed"><?= $sidebarStats['completed'] ?></span>
                    <?php endif; ?>
                </a>
            </li>
        </ul>

        <div class="sidebar-section-title">Management</div>
        <ul class="sidebar-menu list-unstyled">
            <li class="menu-item">
                <a href="profile.php" class="menu-link <?= $activeMenu === 'profile' ? 'active' : '' ?>">
                    <i class="bi bi-person-gear menu-icon"></i>
                    <span>Admin Profile</span>
                </a>
            </li>
            <li class="menu-item">
                <a href="export-csv.php" class="menu-link" target="_blank">
                    <i class="bi bi-download menu-icon"></i>
                    <span>Export CSV</span>
                </a>
            </li>
            <li class="menu-item">
                <a href="../index.php" class="menu-link" target="_blank">
                    <i class="bi bi-arrow-up-right-square menu-icon"></i>
                    <span>Public Landing</span>
                </a>
            </li>
        </ul>
    </div>

    <!-- Sidebar Bottom Admin Pill & Controls -->
    <div class="sidebar-footer">
        <div class="d-flex align-items-center justify-content-between p-2 mb-2 rounded-3 bg-subtle">
            <span class="small text-muted d-flex align-items-center gap-2">
                <i class="bi bi-moon-stars" id="themeIcon"></i> Dark Theme
            </span>
            <div class="form-check form-switch m-0">
                <input class="form-check-input" type="checkbox" id="themeSwitch" aria-label="Toggle dark theme">
            </div>
        </div>

        <div class="admin-profile-pill d-flex align-items-center justify-content-between p-2 rounded-3">
            <div class="d-flex align-items-center gap-2 overflow-hidden">
                <div class="avatar-sm bg-primary text-white fw-bold">
                    <?= strtoupper(substr($adminUser['name'] ?? 'AD', 0, 2)) ?>
                </div>
                <div class="admin-info-text text-truncate">
                    <div class="admin-name text-truncate small fw-bold"><?= escapeHtml($adminUser['name'] ?? 'Admin') ?></div>
                    <div class="admin-role x-small text-muted"><?= escapeHtml($adminUser['role'] ?? 'Super Admin') ?></div>
                </div>
            </div>
            <a href="logout.php" class="btn-logout-icon" title="Sign Out">
                <i class="bi bi-box-arrow-right"></i>
            </a>
        </div>
    </div>
</aside>

