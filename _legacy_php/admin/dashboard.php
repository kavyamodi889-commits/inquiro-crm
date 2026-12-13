<?php
/**
 * Inquiro - Executive CRM Administration Dashboard
 * Main management interface with real-time MySQL statistics, filtering, search and actions
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

// Enforce administrative login
requireLogin('login.php');

$pdo = getDatabaseConnection();

// Fetch live KPI statistics directly from MySQL
$stats = getDashboardStats($pdo);
$sidebarStats = $stats;

// Handle Filters & Pagination
$search  = sanitizeInput($_GET['search'] ?? '');
$status  = sanitizeInput($_GET['status'] ?? '');
$service = sanitizeInput($_GET['service'] ?? '');
$sort    = sanitizeInput($_GET['sort'] ?? 'newest');
$page    = max(1, (int)($_GET['page'] ?? 1));
$perPage = 10;
$offset  = ($page - 1) * $perPage;

// Build dynamic SQL query with PDO prepared statements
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

$whereSql = !empty($whereClauses) ? " WHERE " . implode(" AND ", $whereClauses) : "";

// Count total matching records for pagination
$countSql = "SELECT COUNT(*) FROM inquiries" . $whereSql;
$stmtCount = $pdo->prepare($countSql);
$stmtCount->execute($params);
$totalRecords = (int)$stmtCount->fetchColumn();
$totalPages = max(1, ceil($totalRecords / $perPage));

// Determine sort order safely
$orderBy = "created_at DESC";
if ($sort === 'oldest') {
    $orderBy = "created_at ASC";
} elseif ($sort === 'name_asc') {
    $orderBy = "name ASC";
} elseif ($sort === 'name_desc') {
    $orderBy = "name DESC";
}

// Fetch inquiries for the current page
$inquirySql = "SELECT id, name, email, phone, service, message, status, ip_address, created_at, updated_at
               FROM inquiries
               $whereSql
               ORDER BY $orderBy
               LIMIT :limit OFFSET :offset";

$stmtInquiries = $pdo->prepare($inquirySql);
foreach ($params as $key => $val) {
    $stmtInquiries->bindValue($key, $val);
}
$stmtInquiries->bindValue(':limit', $perPage, PDO::PARAM_INT);
$stmtInquiries->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmtInquiries->execute();
$inquiries = $stmtInquiries->fetchAll();

// Available services for the filter dropdown
$servicesList = getAvailableServices();

$pageTitle = 'Dashboard Overview';
$activeMenu = empty($status) ? 'dashboard' : strtolower(str_replace(' ', '_', $status));

require_once __DIR__ . '/../includes/admin-header.php';
require_once __DIR__ . '/../includes/admin-sidebar.php';
?>

<!-- Main Content Area -->
<div class="dashboard-main-content">
    <!-- Top Navigation Bar -->
    <header class="dashboard-topbar d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
        <div class="d-flex align-items-center gap-3">
            <button class="btn btn-sm btn-icon d-lg-none" id="sidebarOpenBtn" aria-label="Open sidebar">
                <i class="bi bi-list fs-4"></i>
            </button>
            <div>
                <h4 class="fw-bold mb-0">Client Inquiries Overview</h4>
                <span class="text-muted small">Live pipeline metrics and inbound requests</span>
            </div>
        </div>

        <div class="d-flex align-items-center gap-3">
            <!-- Search bar shortcut -->
            <div class="topbar-search d-none d-md-flex align-items-center">
                <i class="bi bi-search text-muted me-2"></i>
                <input type="text"
                       class="form-control form-control-sm border-0 bg-transparent"
                       placeholder="Quick search inquiries..."
                       id="topbarQuickSearch"
                       value="<?= escapeHtml($search) ?>"
                       onkeydown="if(event.key==='Enter') executeQuickSearch(this.value)">
            </div>

            <!-- Export CSV Button -->
            <a href="export-csv.php?status=<?= urlencode($status) ?>&service=<?= urlencode($service) ?>&search=<?= urlencode($search) ?>"
               class="btn btn-outline-custom btn-sm d-flex align-items-center gap-2"
               title="Export filtered records to CSV">
                <i class="bi bi-download"></i>
                <span class="d-none d-sm-inline">Export CSV</span>
            </a>

            <!-- Public Site Link -->
            <a href="../index.php" target="_blank" class="btn btn-ghost-nav btn-sm d-none d-sm-inline-flex align-items-center gap-1">
                <i class="bi bi-box-arrow-up-right"></i>
                <span>Public Site</span>
            </a>
        </div>
    </header>

    <!-- Content Container -->
    <div class="content-container">
        <!-- ===============================================================
             KPI METRIC CARDS (REAL MYSQL DATABASE QUERIES)
             =============================================================== -->
        <section class="kpi-grid mb-4">
            <div class="row g-3">
                <!-- Card 1: Total Inquiries -->
                <div class="col-sm-6 col-xl-3">
                    <div class="kpi-card p-4 rounded-4 bg-surface border shadow-xs h-100">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <span class="kpi-title text-muted small fw-semibold">Total Inquiries</span>
                            <div class="kpi-icon-box bg-indigo-subtle text-indigo">
                                <i class="bi bi-inbox-fill"></i>
                            </div>
                        </div>
                        <div class="d-flex align-items-baseline gap-2 mb-2">
                            <h2 class="kpi-number fw-bold mb-0" id="kpiTotal"><?= $stats['total'] ?></h2>
                            <span class="badge bg-light text-muted border font-monospace x-small">100% Volume</span>
                        </div>
                        <div class="kpi-footer x-small text-muted d-flex align-items-center justify-content-between">
                            <span>All-time submissions</span>
                            <a href="inquiries.php" class="text-primary text-decoration-none">View All &rarr;</a>
                        </div>
                    </div>
                </div>

                <!-- Card 2: Pending Inquiries -->
                <div class="col-sm-6 col-xl-3">
                    <div class="kpi-card p-4 rounded-4 bg-surface border shadow-xs h-100">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <span class="kpi-title text-muted small fw-semibold">Pending Review</span>
                            <div class="kpi-icon-box bg-amber-subtle text-amber">
                                <i class="bi bi-clock-history"></i>
                            </div>
                        </div>
                        <div class="d-flex align-items-baseline gap-2 mb-2">
                            <h2 class="kpi-number fw-bold mb-0 text-amber" id="kpiPending"><?= $stats['pending'] ?></h2>
                            <span class="badge bg-warning-subtle text-warning border border-warning-subtle x-small">
                                <?= $stats['total'] > 0 ? round(($stats['pending'] / $stats['total']) * 100) : 0 ?>% of total
                            </span>
                        </div>
                        <div class="kpi-footer x-small text-muted d-flex align-items-center justify-content-between">
                            <span>Requires initial action</span>
                            <a href="inquiries.php?status=Pending" class="text-amber text-decoration-none">Filter &rarr;</a>
                        </div>
                    </div>
                </div>

                <!-- Card 3: In Progress -->
                <div class="col-sm-6 col-xl-3">
                    <div class="kpi-card p-4 rounded-4 bg-surface border shadow-xs h-100">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <span class="kpi-title text-muted small fw-semibold">In Progress</span>
                            <div class="kpi-icon-box bg-blue-subtle text-blue">
                                <i class="bi bi-arrow-repeat"></i>
                            </div>
                        </div>
                        <div class="d-flex align-items-baseline gap-2 mb-2">
                            <h2 class="kpi-number fw-bold mb-0 text-blue" id="kpiProgress"><?= $stats['in_progress'] ?></h2>
                            <span class="badge bg-info-subtle text-info border border-info-subtle x-small">
                                <?= $stats['total'] > 0 ? round(($stats['in_progress'] / $stats['total']) * 100) : 0 ?>% active
                            </span>
                        </div>
                        <div class="kpi-footer x-small text-muted d-flex align-items-center justify-content-between">
                            <span>Team engaged</span>
                            <a href="inquiries.php?status=In+Progress" class="text-blue text-decoration-none">Filter &rarr;</a>
                        </div>
                    </div>
                </div>

                <!-- Card 4: Completed -->
                <div class="col-sm-6 col-xl-3">
                    <div class="kpi-card p-4 rounded-4 bg-surface border shadow-xs h-100">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <span class="kpi-title text-muted small fw-semibold">Completed</span>
                            <div class="kpi-icon-box bg-emerald-subtle text-emerald">
                                <i class="bi bi-check-circle-fill"></i>
                            </div>
                        </div>
                        <div class="d-flex align-items-baseline gap-2 mb-2">
                            <h2 class="kpi-number fw-bold mb-0 text-emerald" id="kpiCompleted"><?= $stats['completed'] ?></h2>
                            <span class="badge bg-success-subtle text-success border border-success-subtle x-small">
                                <?= $stats['total'] > 0 ? round(($stats['completed'] / $stats['total']) * 100) : 0 ?>% resolved
                            </span>
                        </div>
                        <div class="kpi-footer x-small text-muted d-flex align-items-center justify-content-between">
                            <span>Successfully resolved</span>
                            <a href="inquiries.php?status=Completed" class="text-emerald text-decoration-none">Filter &rarr;</a>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- ===============================================================
             FILTER & SEARCH CONTROLS
             =============================================================== -->
        <section class="filter-card p-3 rounded-4 bg-surface border shadow-xs mb-4">
            <form method="GET" action="dashboard.php" id="filterForm" class="row g-2 align-items-center">
                <!-- Search by name or email -->
                <div class="col-md-4 col-lg-4">
                    <div class="input-group-custom">
                        <span class="input-icon"><i class="bi bi-search"></i></span>
                        <input type="text"
                               class="form-control form-control-custom form-control-sm"
                               name="search"
                               id="tableSearchInput"
                               placeholder="Search customer name, email, phone..."
                               value="<?= escapeHtml($search) ?>">
                    </div>
                </div>

                <!-- Filter by status -->
                <div class="col-6 col-md-3 col-lg-2">
                    <select class="form-select form-select-sm form-control-custom" name="status" onchange="this.form.submit()">
                        <option value="">All Statuses</option>
                        <option value="Pending" <?= $status === 'Pending' ? 'selected' : '' ?>>Pending</option>
                        <option value="In Progress" <?= $status === 'In Progress' ? 'selected' : '' ?>>In Progress</option>
                        <option value="Completed" <?= $status === 'Completed' ? 'selected' : '' ?>>Completed</option>
                    </select>
                </div>

                <!-- Filter by service -->
                <div class="col-6 col-md-3 col-lg-3">
                    <select class="form-select form-select-sm form-control-custom" name="service" onchange="this.form.submit()">
                        <option value="">All Services</option>
                        <?php foreach ($servicesList as $sName => $sDesc): ?>
                            <option value="<?= escapeHtml($sName) ?>" <?= $service === $sName ? 'selected' : '' ?>>
                                <?= escapeHtml($sName) ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <!-- Sort Order -->
                <div class="col-6 col-md-2 col-lg-2">
                    <select class="form-select form-select-sm form-control-custom" name="sort" onchange="this.form.submit()">
                        <option value="newest" <?= $sort === 'newest' ? 'selected' : '' ?>>Newest First</option>
                        <option value="oldest" <?= $sort === 'oldest' ? 'selected' : '' ?>>Oldest First</option>
                        <option value="name_asc" <?= $sort === 'name_asc' ? 'selected' : '' ?>>Name (A-Z)</option>
                        <option value="name_desc" <?= $sort === 'name_desc' ? 'selected' : '' ?>>Name (Z-A)</option>
                    </select>
                </div>

                <!-- Action / Reset Buttons -->
                <div class="col-6 col-md-12 col-lg-1 d-flex gap-2">
                    <button type="submit" class="btn btn-primary-custom btn-sm w-100" title="Apply Filters">
                        <i class="bi bi-funnel-fill"></i>
                    </button>
                    <?php if ($search !== '' || $status !== '' || $service !== '' || $sort !== 'newest'): ?>
                        <a href="dashboard.php" class="btn btn-outline-custom btn-sm" title="Clear Filters">
                            <i class="bi bi-x-circle"></i>
                        </a>
                    <?php endif; ?>
                </div>
            </form>
        </section>

        <!-- ===============================================================
             INQUIRIES DATA TABLE SECTION
             =============================================================== -->
        <section class="card border-0 rounded-4 bg-surface shadow-xs overflow-hidden mb-4">
            <!-- Table Header Strip -->
            <div class="card-header bg-surface px-4 py-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div class="d-flex align-items-center gap-2">
                    <h5 class="fw-bold mb-0">Inquiries Pipeline</h5>
                    <span class="badge bg-primary-subtle text-primary border border-primary-subtle font-monospace">
                        <?= $totalRecords ?> <?= $totalRecords === 1 ? 'Record' : 'Records' ?>
                    </span>
                </div>
                <div class="text-muted small">
                    Page <?= $page ?> of <?= $totalPages ?>
                </div>
            </div>

            <!-- Table Container -->
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0 inquiry-data-table" id="inquiriesTable">
                    <thead class="table-light text-uppercase font-heading small text-muted">
                        <tr>
                            <th class="ps-4">Ticket</th>
                            <th>Customer</th>
                            <th>Contact</th>
                            <th>Service</th>
                            <th>Message Preview</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th class="text-end pe-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="inquiriesTableBody">
                        <?php if (empty($inquiries)): ?>
                            <!-- Empty State View -->
                            <tr>
                                <td colspan="8" class="text-center py-5">
                                    <div class="empty-state-wrap max-w-500 mx-auto py-4">
                                        <div class="empty-icon-box mx-auto mb-3">
                                            <i class="bi bi-search text-muted fs-2"></i>
                                        </div>
                                        <h5 class="fw-bold text-navy mb-1">No Inquiries Found</h5>
                                        <p class="text-muted small mb-3">
                                            <?= ($search !== '' || $status !== '' || $service !== '')
                                                ? 'No inquiries match your current search and filter criteria.'
                                                : 'No inquiries have been registered in the database yet.' ?>
                                        </p>
                                        <?php if ($search !== '' || $status !== '' || $service !== ''): ?>
                                            <a href="dashboard.php" class="btn btn-outline-custom btn-sm">
                                                <i class="bi bi-arrow-counterclockwise me-1"></i> Reset Filters
                                            </a>
                                        <?php else: ?>
                                            <a href="../setup.php" class="btn btn-primary-custom btn-sm">
                                                <i class="bi bi-lightning-charge-fill me-1"></i> Seed Sample Inquiries
                                            </a>
                                        <?php endif; ?>
                                    </div>
                                </td>
                            </tr>
                        <?php else: ?>
                            <?php foreach ($inquiries as $inq):
                                $statusMeta = getStatusMeta($inq['status']);
                                $ticketRef = '#INQ-' . str_pad((string)$inq['id'], 4, '0', STR_PAD_LEFT);
                                $initials = strtoupper(substr(trim($inq['name']), 0, 2));
                            ?>
                                <tr id="inquiry-row-<?= $inq['id'] ?>" class="inquiry-row">
                                    <!-- Ticket ID -->
                                    <td class="ps-4 font-monospace fw-bold text-primary small">
                                        <?= $ticketRef ?>
                                    </td>

                                    <!-- Customer Name -->
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="avatar-sm bg-primary-subtle text-primary fw-bold">
                                                <?= escapeHtml($initials) ?>
                                            </div>
                                            <div class="fw-semibold text-dark">
                                                <?= escapeHtml($inq['name']) ?>
                                            </div>
                                        </div>
                                    </td>

                                    <!-- Contact Info -->
                                    <td>
                                        <div class="small">
                                            <a href="mailto:<?= escapeHtml($inq['email']) ?>" class="text-decoration-none text-muted d-block text-truncate max-w-200">
                                                <i class="bi bi-envelope me-1 text-light-subtle"></i><?= escapeHtml($inq['email']) ?>
                                            </a>
                                            <span class="text-muted font-monospace x-small">
                                                <i class="bi bi-telephone me-1 text-light-subtle"></i><?= escapeHtml($inq['phone']) ?>
                                            </span>
                                        </div>
                                    </td>

                                    <!-- Service -->
                                    <td>
                                        <span class="badge bg-light text-dark border fw-medium small">
                                            <?= escapeHtml($inq['service']) ?>
                                        </span>
                                    </td>

                                    <!-- Message Preview -->
                                    <td>
                                        <div class="text-muted small text-truncate max-w-260" title="<?= escapeHtml($inq['message']) ?>">
                                            <?= escapeHtml($inq['message']) ?>
                                        </div>
                                    </td>

                                    <!-- Date -->
                                    <td>
                                        <div class="small text-muted" title="<?= formatDate($inq['created_at']) ?>">
                                            <?= timeAgo($inq['created_at']) ?>
                                        </div>
                                    </td>

                                    <!-- Status (Live interactive badge) -->
                                    <td>
                                        <div class="dropdown">
                                            <button class="badge-status-btn <?= $statusMeta['badge_class'] ?> dropdown-toggle"
                                                    type="button"
                                                    id="statusDrop-<?= $inq['id'] ?>"
                                                    data-bs-toggle="dropdown"
                                                    aria-expanded="false">
                                                <span class="status-dot" style="background-color: <?= $statusMeta['dot'] ?>"></span>
                                                <span class="status-text"><?= escapeHtml($inq['status']) ?></span>
                                            </button>
                                            <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-3 p-2 small" aria-labelledby="statusDrop-<?= $inq['id'] ?>">
                                                <li class="dropdown-header x-small text-muted">Change Status</li>
                                                <li>
                                                    <a class="dropdown-item rounded-2 d-flex align-items-center gap-2 <?= $inq['status'] === 'Pending' ? 'active' : '' ?>"
                                                       href="javascript:void(0)"
                                                       onclick="quickUpdateStatus(<?= $inq['id'] ?>, 'Pending')">
                                                        <span class="status-indicator-dot dot-pending"></span> Pending
                                                    </a>
                                                </li>
                                                <li>
                                                    <a class="dropdown-item rounded-2 d-flex align-items-center gap-2 <?= $inq['status'] === 'In Progress' ? 'active' : '' ?>"
                                                       href="javascript:void(0)"
                                                       onclick="quickUpdateStatus(<?= $inq['id'] ?>, 'In Progress')">
                                                        <span class="status-indicator-dot dot-progress"></span> In Progress
                                                    </a>
                                                </li>
                                                <li>
                                                    <a class="dropdown-item rounded-2 d-flex align-items-center gap-2 <?= $inq['status'] === 'Completed' ? 'active' : '' ?>"
                                                       href="javascript:void(0)"
                                                       onclick="quickUpdateStatus(<?= $inq['id'] ?>, 'Completed')">
                                                        <span class="status-indicator-dot dot-completed"></span> Completed
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </td>

                                    <!-- Actions -->
                                    <td class="text-end pe-4">
                                        <div class="btn-group btn-group-sm">
                                            <!-- View Details Button -->
                                            <button type="button"
                                                    class="btn btn-action-view"
                                                    title="View Full Details"
                                                    onclick="openInquiryModal(<?= $inq['id'] ?>)">
                                                <i class="bi bi-eye"></i>
                                            </button>

                                            <!-- Delete Button -->
                                            <button type="button"
                                                    class="btn btn-action-delete"
                                                    title="Delete Inquiry"
                                                    onclick="openDeleteModal(<?= $inq['id'] ?>, '<?= $ticketRef ?>', '<?= escapeHtml(addslashes($inq['name'])) ?>')">
                                                <i class="bi bi-trash3"></i>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </tbody>
                </table>
            </div>

            <!-- Dynamic Pagination Footer -->
            <?php if ($totalPages > 1): ?>
                <div class="card-footer bg-surface px-4 py-3 border-top d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
                    <div class="text-muted small">
                        Showing <span class="fw-semibold text-dark"><?= min($totalRecords, $offset + 1) ?></span> to <span class="fw-semibold text-dark"><?= min($totalRecords, $offset + $perPage) ?></span> of <span class="fw-semibold text-dark"><?= $totalRecords ?></span> results
                    </div>
                    <nav aria-label="Inquiries pagination">
                        <ul class="pagination pagination-sm m-0">
                            <!-- Previous Page -->
                            <li class="page-item <?= $page <= 1 ? 'disabled' : '' ?>">
                                <a class="page-link" href="?<?= http_build_query(array_merge($_GET, ['page' => $page - 1])) ?>">
                                    <i class="bi bi-chevron-left"></i>
                                </a>
                            </li>

                            <!-- Page Numbers -->
                            <?php for ($p = 1; $p <= $totalPages; $p++): ?>
                                <?php if ($p == 1 || $p == $totalPages || ($p >= $page - 1 && $p <= $page + 1)): ?>
                                    <li class="page-item <?= $p == $page ? 'active' : '' ?>">
                                        <a class="page-link" href="?<?= http_build_query(array_merge($_GET, ['page' => $p])) ?>">
                                            <?= $p ?>
                                        </a>
                                    </li>
                                <?php elseif ($p == $page - 2 || $p == $page + 2): ?>
                                    <li class="page-item disabled"><span class="page-link">&hellip;</span></li>
                                <?php endif; ?>
                            <?php endfor; ?>

                            <!-- Next Page -->
                            <li class="page-item <?= $page >= $totalPages ? 'disabled' : '' ?>">
                                <a class="page-link" href="?<?= http_build_query(array_merge($_GET, ['page' => $page + 1])) ?>">
                                    <i class="bi bi-chevron-right"></i>
                                </a>
                            </li>
                        </ul>
                    </nav>
                </div>
            <?php endif; ?>
        </section>
    </div>
</div>

<?php require_once __DIR__ . '/../includes/admin-footer.php'; ?>

