<?php
/**
 * Inquiro - Dedicated Inquiries Management Screen
 */

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/csrf.php';
require_once __DIR__ . '/../includes/functions.php';
require_once __DIR__ . '/../includes/auth.php';

requireLogin('login.php');

$pdo = getDatabaseConnection();
$stats = getDashboardStats($pdo);
$sidebarStats = $stats;

// Handle Filters & Pagination
$search  = sanitizeInput($_GET['search'] ?? '');
$status  = sanitizeInput($_GET['status'] ?? '');
$service = sanitizeInput($_GET['service'] ?? '');
$sort    = sanitizeInput($_GET['sort'] ?? 'newest');
$page    = max(1, (int)($_GET['page'] ?? 1));
$perPage = 12;
$offset  = ($page - 1) * $perPage;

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

// Count total
$stmtCount = $pdo->prepare("SELECT COUNT(*) FROM inquiries" . $whereSql);
$stmtCount->execute($params);
$totalRecords = (int)$stmtCount->fetchColumn();
$totalPages = max(1, ceil($totalRecords / $perPage));

// Sort
$orderBy = "created_at DESC";
if ($sort === 'oldest') $orderBy = "created_at ASC";
elseif ($sort === 'name_asc') $orderBy = "name ASC";
elseif ($sort === 'name_desc') $orderBy = "name DESC";

// Fetch inquiries
$sql = "SELECT id, name, email, phone, service, message, status, ip_address, created_at, updated_at
        FROM inquiries
        $whereSql
        ORDER BY $orderBy
        LIMIT :limit OFFSET :offset";

$stmt = $pdo->prepare($sql);
foreach ($params as $k => $v) {
    $stmt->bindValue($k, $v);
}
$stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
$stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();
$inquiries = $stmt->fetchAll();

$servicesList = getAvailableServices();

$activeMenu = 'inquiries';
if ($status === 'Pending') $activeMenu = 'pending';
elseif ($status === 'In Progress') $activeMenu = 'in_progress';
elseif ($status === 'Completed') $activeMenu = 'completed';

$pageTitle = ($status ? $status . ' Inquiries' : 'All Inquiries');

require_once __DIR__ . '/../includes/admin-header.php';
require_once __DIR__ . '/../includes/admin-sidebar.php';
?>

<div class="dashboard-main-content">
    <header class="dashboard-topbar d-flex align-items-center justify-content-between px-4 py-3 border-bottom">
        <div class="d-flex align-items-center gap-3">
            <button class="btn btn-sm btn-icon d-lg-none" id="sidebarOpenBtn" aria-label="Open sidebar">
                <i class="bi bi-list fs-4"></i>
            </button>
            <div>
                <h4 class="fw-bold mb-0"><?= escapeHtml($pageTitle) ?></h4>
                <span class="text-muted small">Manage, review, transition and filter client inquiries</span>
            </div>
        </div>

        <div class="d-flex align-items-center gap-2">
            <a href="export-csv.php?status=<?= urlencode($status) ?>&service=<?= urlencode($service) ?>&search=<?= urlencode($search) ?>"
               class="btn btn-outline-custom btn-sm d-flex align-items-center gap-2">
                <i class="bi bi-download"></i>
                <span class="d-none d-sm-inline">Export CSV</span>
            </a>
            <a href="dashboard.php" class="btn btn-primary-custom btn-sm">
                <i class="bi bi-grid-1x2-fill me-1"></i> Dashboard View
            </a>
        </div>
    </header>

    <div class="content-container">
        <!-- Filter Bar -->
        <section class="filter-card p-3 rounded-4 bg-surface border shadow-xs mb-4">
            <form method="GET" action="inquiries.php" class="row g-2 align-items-center">
                <div class="col-md-4">
                    <div class="input-group-custom">
                        <span class="input-icon"><i class="bi bi-search"></i></span>
                        <input type="text"
                               class="form-control form-control-custom form-control-sm"
                               name="search"
                               placeholder="Search customer, email, phone..."
                               value="<?= escapeHtml($search) ?>">
                    </div>
                </div>

                <div class="col-6 col-md-3">
                    <select class="form-select form-select-sm form-control-custom" name="status" onchange="this.form.submit()">
                        <option value="">All Statuses (<?= $stats['total'] ?>)</option>
                        <option value="Pending" <?= $status === 'Pending' ? 'selected' : '' ?>>Pending (<?= $stats['pending'] ?>)</option>
                        <option value="In Progress" <?= $status === 'In Progress' ? 'selected' : '' ?>>In Progress (<?= $stats['in_progress'] ?>)</option>
                        <option value="Completed" <?= $status === 'Completed' ? 'selected' : '' ?>>Completed (<?= $stats['completed'] ?>)</option>
                    </select>
                </div>

                <div class="col-6 col-md-3">
                    <select class="form-select form-select-sm form-control-custom" name="service" onchange="this.form.submit()">
                        <option value="">All Services</option>
                        <?php foreach ($servicesList as $sName => $sDesc): ?>
                            <option value="<?= escapeHtml($sName) ?>" <?= $service === $sName ? 'selected' : '' ?>>
                                <?= escapeHtml($sName) ?>
                            </option>
                        <?php endforeach; ?>
                    </select>
                </div>

                <div class="col-12 col-md-2 d-flex gap-2">
                    <select class="form-select form-select-sm form-control-custom" name="sort" onchange="this.form.submit()">
                        <option value="newest" <?= $sort === 'newest' ? 'selected' : '' ?>>Newest</option>
                        <option value="oldest" <?= $sort === 'oldest' ? 'selected' : '' ?>>Oldest</option>
                    </select>
                    <?php if ($search !== '' || $status !== '' || $service !== '' || $sort !== 'newest'): ?>
                        <a href="inquiries.php" class="btn btn-outline-custom btn-sm" title="Clear Filters">
                            <i class="bi bi-x-circle"></i>
                        </a>
                    <?php endif; ?>
                </div>
            </form>
        </section>

        <!-- Inquiries Table Card -->
        <section class="card border-0 rounded-4 bg-surface shadow-xs overflow-hidden mb-4">
            <div class="card-header bg-surface px-4 py-3 border-bottom d-flex align-items-center justify-content-between">
                <span class="fw-bold">Total Inquiries: <span class="badge bg-primary-subtle text-primary"><?= $totalRecords ?></span></span>
                <span class="text-muted small">Page <?= $page ?> of <?= $totalPages ?></span>
            </div>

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
                            <tr>
                                <td colspan="8" class="text-center py-5">
                                    <div class="empty-state-wrap max-w-500 mx-auto py-4">
                                        <i class="bi bi-inbox text-muted fs-1 mb-2"></i>
                                        <h5 class="fw-bold text-navy mb-1">No Inquiries Found</h5>
                                        <p class="text-muted small mb-3">No inquiry records match your selected criteria.</p>
                                        <a href="inquiries.php" class="btn btn-outline-custom btn-sm">Reset Filter</a>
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
                                    <td class="ps-4 font-monospace fw-bold text-primary small"><?= $ticketRef ?></td>
                                    <td>
                                        <div class="d-flex align-items-center gap-2">
                                            <div class="avatar-sm bg-primary-subtle text-primary fw-bold"><?= escapeHtml($initials) ?></div>
                                            <div class="fw-semibold text-dark"><?= escapeHtml($inq['name']) ?></div>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="small">
                                            <a href="mailto:<?= escapeHtml($inq['email']) ?>" class="text-decoration-none text-muted d-block text-truncate max-w-200"><?= escapeHtml($inq['email']) ?></a>
                                            <span class="text-muted font-monospace x-small"><?= escapeHtml($inq['phone']) ?></span>
                                        </div>
                                    </td>
                                    <td><span class="badge bg-light text-dark border"><?= escapeHtml($inq['service']) ?></span></td>
                                    <td><div class="text-muted small text-truncate max-w-260" title="<?= escapeHtml($inq['message']) ?>"><?= escapeHtml($inq['message']) ?></div></td>
                                    <td><div class="small text-muted"><?= timeAgo($inq['created_at']) ?></div></td>
                                    <td>
                                        <div class="dropdown">
                                            <button class="badge-status-btn <?= $statusMeta['badge_class'] ?> dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                                                <span class="status-dot" style="background-color: <?= $statusMeta['dot'] ?>"></span>
                                                <span class="status-text"><?= escapeHtml($inq['status']) ?></span>
                                            </button>
                                            <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-3 p-2 small">
                                                <li><a class="dropdown-item rounded-2" href="javascript:void(0)" onclick="quickUpdateStatus(<?= $inq['id'] ?>, 'Pending')">Pending</a></li>
                                                <li><a class="dropdown-item rounded-2" href="javascript:void(0)" onclick="quickUpdateStatus(<?= $inq['id'] ?>, 'In Progress')">In Progress</a></li>
                                                <li><a class="dropdown-item rounded-2" href="javascript:void(0)" onclick="quickUpdateStatus(<?= $inq['id'] ?>, 'Completed')">Completed</a></li>
                                            </ul>
                                        </div>
                                    </td>
                                    <td class="text-end pe-4">
                                        <div class="btn-group btn-group-sm">
                                            <button type="button" class="btn btn-action-view" onclick="openInquiryModal(<?= $inq['id'] ?>)" title="View Details">
                                                <i class="bi bi-eye"></i>
                                            </button>
                                            <button type="button" class="btn btn-action-delete" onclick="openDeleteModal(<?= $inq['id'] ?>, '<?= $ticketRef ?>', '<?= escapeHtml(addslashes($inq['name'])) ?>')" title="Delete Inquiry">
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

            <?php if ($totalPages > 1): ?>
                <div class="card-footer bg-surface px-4 py-3 border-top d-flex flex-column flex-sm-row align-items-center justify-content-between gap-3">
                    <div class="text-muted small">Showing <?= min($totalRecords, $offset + 1) ?> to <?= min($totalRecords, $offset + $perPage) ?> of <?= $totalRecords ?> results</div>
                    <nav aria-label="Pagination">
                        <ul class="pagination pagination-sm m-0">
                            <li class="page-item <?= $page <= 1 ? 'disabled' : '' ?>">
                                <a class="page-link" href="?<?= http_build_query(array_merge($_GET, ['page' => $page - 1])) ?>"><i class="bi bi-chevron-left"></i></a>
                            </li>
                            <?php for ($p = 1; $p <= $totalPages; $p++): ?>
                                <li class="page-item <?= $p == $page ? 'active' : '' ?>">
                                    <a class="page-link" href="?<?= http_build_query(array_merge($_GET, ['page' => $p])) ?>"><?= $p ?></a>
                                </li>
                            <?php endfor; ?>
                            <li class="page-item <?= $page >= $totalPages ? 'disabled' : '' ?>">
                                <a class="page-link" href="?<?= http_build_query(array_merge($_GET, ['page' => $page + 1])) ?>"><i class="bi bi-chevron-right"></i></a>
                            </li>
                        </ul>
                    </nav>
                </div>
            <?php endif; ?>
        </section>
    </div>
</div>

<?php require_once __DIR__ . '/../includes/admin-footer.php'; ?>

