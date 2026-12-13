/**
 * Inquiro - Administrator Console JavaScript Controller
 * Handles Asynchronous Data Fetching, Modal Lifecycle, Status Updates & Deletions
 */

document.addEventListener('DOMContentLoaded', () => {
    initSidebarControls();
    initThemeSwitcher();
});

/**
 * Global CSRF Token Retrieval Helper
 */
function getCsrfToken() {
    const input = document.getElementById('globalCsrfToken');
    return input ? input.value : '';
}

/**
 * Mobile Sidebar Drawer & Overlay Handlers
 */
function initSidebarControls() {
    const sidebar = document.getElementById('dashboardSidebar');
    const openBtn = document.getElementById('sidebarOpenBtn');
    const closeBtn = document.getElementById('sidebarCloseBtn');
    const backdrop = document.getElementById('sidebarBackdrop');

    if (!sidebar) return;

    function openSidebar() {
        sidebar.classList.add('show');
        if (backdrop) backdrop.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
        sidebar.classList.remove('show');
        if (backdrop) backdrop.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (openBtn) openBtn.addEventListener('click', openSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if (backdrop) backdrop.addEventListener('click', closeSidebar);
}

/**
 * Dark / Light Theme Toggle Controller
 */
function initThemeSwitcher() {
    const themeSwitch = document.getElementById('themeSwitch');
    const themeIcon = document.getElementById('themeIcon');
    const currentTheme = localStorage.getItem('inquiro_theme') || 'light';

    if (themeSwitch) {
        themeSwitch.checked = (currentTheme === 'dark');
        if (themeIcon) {
            themeIcon.className = currentTheme === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
        }

        themeSwitch.addEventListener('change', () => {
            const newTheme = themeSwitch.checked ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            if (newTheme === 'dark') {
                document.documentElement.setAttribute('data-bs-theme', 'dark');
            } else {
                document.documentElement.removeAttribute('data-bs-theme');
            }
            localStorage.setItem('inquiro_theme', newTheme);
            if (themeIcon) {
                themeIcon.className = newTheme === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
            }
        });
    }
}

/**
 * Quick Search shortcut from topbar
 */
function executeQuickSearch(query) {
    const url = new URL(window.location.href);
    if (query.trim() !== '') {
        url.searchParams.set('search', query.trim());
    } else {
        url.searchParams.delete('search');
    }
    url.searchParams.set('page', '1');
    window.location.href = url.toString();
}

/**
 * Fetch and Display Full Inquiry Details in Modal
 *
 * @param {number} id
 */
async function openInquiryModal(id) {
    const modalEl = document.getElementById('viewInquiryModal');
    if (!modalEl) return;

    const bsModal = new bootstrap.Modal(modalEl);
    const spinner = document.getElementById('modalLoadingSpinner');
    const content = document.getElementById('modalDetailContent');

    // Reset view
    if (spinner) spinner.classList.remove('d-none');
    if (content) content.classList.add('d-none');
    bsModal.show();

    try {
        const response = await fetch(`view-inquiry.php?id=${encodeURIComponent(id)}`, {
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Accept': 'application/json'
            }
        });

        const result = await response.json();

        if (response.ok && result.success) {
            const inq = result.data;

            // Populate fields
            document.getElementById('modalTicketId').textContent = inq.ticket_id;
            document.getElementById('modalCustomerName').textContent = inq.name;
            document.getElementById('modalAvatar').textContent = inq.name.trim().substring(0, 2).toUpperCase();
            document.getElementById('modalCustomerEmail').textContent = inq.email;
            document.getElementById('modalEmailLink').href = `mailto:${inq.email}`;
            document.getElementById('modalCustomerPhone').textContent = inq.phone;
            document.getElementById('modalPhoneLink').href = `tel:${inq.phone.replace(/[^0-9+]/g, '')}`;

            // Status Badge
            const badge = document.getElementById('modalStatusBadge');
            badge.className = `badge ${inq.status_meta.badge_class}`;
            badge.textContent = inq.status;

            document.getElementById('modalSubmittedDate').textContent = inq.formatted_date;
            document.getElementById('modalServiceName').textContent = inq.service;
            document.getElementById('modalMessageText').textContent = inq.message;
            document.getElementById('modalClientIp').textContent = inq.ip_address || '127.0.0.1';
            document.getElementById('modalUpdatedAt').textContent = inq.updated_at ? inq.updated_at : inq.formatted_date;

            // Status dropdown in modal
            const statusSelect = document.getElementById('modalStatusSelect');
            if (statusSelect) statusSelect.value = inq.status;
            document.getElementById('modalInquiryId').value = inq.id;

            // Set delete trigger target
            const deleteBtn = document.getElementById('modalDeleteTriggerBtn');
            if (deleteBtn) {
                deleteBtn.onclick = () => {
                    bsModal.hide();
                    setTimeout(() => {
                        openDeleteModal(inq.id, inq.ticket_id, inq.name);
                    }, 350);
                };
            }

            // Show content
            if (spinner) spinner.classList.add('d-none');
            if (content) content.classList.remove('d-none');
        } else {
            alert(result.message || 'Could not load inquiry details.');
            bsModal.hide();
        }
    } catch (e) {
        console.error('Error fetching inquiry:', e);
        alert('An unexpected error occurred while communicating with the server.');
        bsModal.hide();
    }
}

/**
 * Save Status Change from inside the Detail Modal
 */
async function saveStatusFromModal() {
    const id = document.getElementById('modalInquiryId').value;
    const select = document.getElementById('modalStatusSelect');
    const newStatus = select ? select.value : '';
    const btn = document.getElementById('modalUpdateStatusBtn');

    if (!id || !newStatus) return;

    btn.disabled = true;
    btn.textContent = 'Saving...';

    await executeStatusUpdate(id, newStatus, () => {
        // Update modal badge
        const badge = document.getElementById('modalStatusBadge');
        if (badge) {
            badge.className = `badge badge-${newStatus.toLowerCase().replace(' ', '-')}`;
            badge.textContent = newStatus;
        }
    });

    btn.disabled = false;
    btn.textContent = 'Update';
}

/**
 * Quick status update directly from table dropdown
 *
 * @param {number} id
 * @param {string} newStatus
 */
async function quickUpdateStatus(id, newStatus) {
    await executeStatusUpdate(id, newStatus);
}

/**
 * Core status update dispatcher
 *
 * @param {number} id
 * @param {string} newStatus
 * @param {Function} [callback]
 */
async function executeStatusUpdate(id, newStatus, callback) {
    try {
        const formData = new FormData();
        formData.append('id', id);
        formData.append('status', newStatus);
        formData.append('csrf_token', getCsrfToken());

        const response = await fetch('update-status.php', {
            method: 'POST',
            body: formData,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Accept': 'application/json'
            }
        });

        const result = await response.json();

        if (response.ok && result.success) {
            showToast('success', result.message);

            // Update row badge on the table
            const row = document.getElementById(`inquiry-row-${id}`);
            if (row) {
                const badgeBtn = row.querySelector('.badge-status-btn');
                if (badgeBtn) {
                    badgeBtn.className = `badge-status-btn ${result.data.status_meta.badge_class} dropdown-toggle`;
                    const dot = badgeBtn.querySelector('.status-dot');
                    if (dot) dot.style.backgroundColor = result.data.status_meta.dot;
                    const text = badgeBtn.querySelector('.status-text');
                    if (text) text.textContent = result.data.status;
                }
            }

            // Update KPI metric numbers if returned
            if (result.data?.stats) {
                updateKpiCounters(result.data.stats);
            }

            if (typeof callback === 'function') {
                callback(result.data);
            }
        } else {
            showToast('error', result.message || 'Status update failed.');
        }
    } catch (e) {
        console.error('Status update error:', e);
        showToast('error', 'Network error during status update.');
    }
}

/**
 * Open Delete Confirmation Modal
 *
 * @param {number} id
 * @param {string} ticketRef
 * @param {string} customerName
 */
function openDeleteModal(id, ticketRef, customerName) {
    const modalEl = document.getElementById('deleteInquiryModal');
    if (!modalEl) return;

    document.getElementById('deleteTargetId').value = id;
    document.getElementById('deleteTicketRef').textContent = ticketRef;
    document.getElementById('deleteClientName').textContent = customerName;

    const bsModal = new bootstrap.Modal(modalEl);
    bsModal.show();
}

/**
 * Perform safe inquiry deletion via POST request
 */
async function executeDeleteInquiry() {
    const id = document.getElementById('deleteTargetId').value;
    const btn = document.getElementById('confirmDeleteBtn');
    const modalEl = document.getElementById('deleteInquiryModal');

    if (!id) return;

    const spinner = btn.querySelector('.spinner-border');
    const btnText = btn.querySelector('.btn-text');

    btn.disabled = true;
    if (spinner) spinner.classList.remove('d-none');
    if (btnText) btnText.textContent = 'Deleting...';

    try {
        const formData = new FormData();
        formData.append('id', id);
        formData.append('csrf_token', getCsrfToken());

        const response = await fetch('delete-inquiry.php', {
            method: 'POST',
            body: formData,
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'Accept': 'application/json'
            }
        });

        const result = await response.json();

        if (response.ok && result.success) {
            // Close modal
            const bsModal = bootstrap.Modal.getInstance(modalEl);
            if (bsModal) bsModal.hide();

            showToast('success', result.message);

            // Remove table row with smooth animation
            const row = document.getElementById(`inquiry-row-${id}`);
            if (row) {
                row.style.transition = 'all 0.35s ease';
                row.style.opacity = '0';
                row.style.transform = 'translateX(20px)';
                setTimeout(() => {
                    row.remove();
                    // Check if table is now empty
                    const tbody = document.getElementById('inquiriesTableBody');
                    if (tbody && tbody.querySelectorAll('.inquiry-row').length === 0) {
                        window.location.reload();
                    }
                }, 350);
            }

            // Update KPI metric numbers
            if (result.data?.stats) {
                updateKpiCounters(result.data.stats);
            }
        } else {
            showToast('error', result.message || 'Deletion failed.');
        }
    } catch (e) {
        console.error('Delete error:', e);
        showToast('error', 'Network error during inquiry deletion.');
    } finally {
        btn.disabled = false;
        if (spinner) spinner.classList.add('d-none');
        if (btnText) btnText.textContent = 'Yes, Delete Inquiry';
    }
}

/**
 * Dynamically update dashboard KPI cards without page reload
 *
 * @param {Object} stats
 */
function updateKpiCounters(stats) {
    const totalEl = document.getElementById('kpiTotal');
    const pendingEl = document.getElementById('kpiPending');
    const progressEl = document.getElementById('kpiProgress');
    const completedEl = document.getElementById('kpiCompleted');

    if (totalEl && stats.total !== undefined) totalEl.textContent = stats.total;
    if (pendingEl && stats.pending !== undefined) pendingEl.textContent = stats.pending;
    if (progressEl && stats.in_progress !== undefined) progressEl.textContent = stats.in_progress;
    if (completedEl && stats.completed !== undefined) completedEl.textContent = stats.completed;
}

/**
 * Toast Notification System (Stripe / Linear caliber floating alert)
 *
 * @param {'success'|'error'|'info'|'warning'} type
 * @param {string} message
 */
function showToast(type, message) {
    const container = document.getElementById('toastContainer');
    if (!container) {
        alert(message);
        return;
    }

    const toastId = 'toast-' + Date.now();
    const isSuccess = type === 'success';
    const bgClass = isSuccess ? 'bg-success text-white' : (type === 'error' ? 'bg-danger text-white' : 'bg-dark text-white');
    const iconClass = isSuccess ? 'bi-check-circle-fill' : (type === 'error' ? 'bi-exclamation-triangle-fill' : 'bi-info-circle-fill');

    const toastHtml = `
        <div id="${toastId}" class="toast align-items-center ${bgClass} border-0 shadow-lg rounded-3 mb-2" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2 small">
                    <i class="bi ${iconClass} fs-5"></i>
                    <div>${message}</div>
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;

    container.insertAdjacentHTML('beforeend', toastHtml);
    const toastEl = document.getElementById(toastId);
    if (toastEl) {
        const bsToast = new bootstrap.Toast(toastEl, { delay: 4000 });
        bsToast.show();
        toastEl.addEventListener('hidden.bs.toast', () => {
            toastEl.remove();
        });
    }
}

