<?php
/**
 * Inquiro - Administrator Console Footer & Modal Registry
 */
?>
    </div> <!-- Close .dashboard-wrapper -->

    <!-- Hidden Global CSRF Token for JavaScript Fetch calls -->
    <input type="hidden" id="globalCsrfToken" value="<?= escapeHtml(generateCsrfToken()) ?>">

    <!-- ===================================================================
         VIEW INQUIRY DETAILS MODAL
         =================================================================== -->
    <div class="modal fade" id="viewInquiryModal" tabindex="-1" aria-labelledby="viewInquiryModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content border-0 shadow-2xl rounded-4 overflow-hidden">
                <div class="modal-header px-4 py-3 border-bottom bg-light">
                    <div class="d-flex align-items-center gap-2">
                        <span class="badge bg-primary-subtle text-primary border border-primary-subtle font-monospace" id="modalTicketId">
                            #INQ-0000
                        </span>
                        <h5 class="modal-title fw-bold mb-0" id="viewInquiryModalLabel">Client Inquiry Details</h5>
                    </div>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body p-4">
                    <!-- Loading Skeleton State -->
                    <div id="modalLoadingSpinner" class="text-center py-5">
                        <div class="spinner-border text-primary" role="status">
                            <span class="visually-hidden">Loading inquiry details...</span>
                        </div>
                        <p class="text-muted small mt-2">Retrieving inquiry from database...</p>
                    </div>

                    <!-- Detail Content (Populated via JS) -->
                    <div id="modalDetailContent" class="d-none">
                        <!-- Customer Overview Bar -->
                        <div class="p-3 rounded-3 bg-subtle border mb-4">
                            <div class="row g-3 align-items-center">
                                <div class="col-md-7">
                                    <div class="d-flex align-items-center gap-3">
                                        <div class="avatar-large bg-primary text-white fw-bold" id="modalAvatar">
                                            CL
                                        </div>
                                        <div>
                                            <h5 class="fw-bold mb-1" id="modalCustomerName">Customer Name</h5>
                                            <div class="d-flex flex-wrap gap-2 text-muted small">
                                                <a href="#" id="modalEmailLink" class="text-decoration-none text-muted">
                                                    <i class="bi bi-envelope me-1"></i> <span id="modalCustomerEmail">email@domain.com</span>
                                                </a>
                                                <span class="text-light-subtle">|</span>
                                                <a href="#" id="modalPhoneLink" class="text-decoration-none text-muted">
                                                    <i class="bi bi-telephone me-1"></i> <span id="modalCustomerPhone">+1 (555) 000-0000</span>
                                                </a>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-5 text-md-end">
                                    <span class="badge" id="modalStatusBadge">Pending</span>
                                    <div class="x-small text-muted mt-1" id="modalSubmittedDate">Nov 17, 2026 at 10:00 AM</div>
                                </div>
                            </div>
                        </div>

                        <!-- Service Category -->
                        <div class="mb-3">
                            <label class="text-muted small fw-bold text-uppercase letter-spacing-1 mb-1">Service Requested</label>
                            <div class="p-2 px-3 rounded-2 bg-light border d-inline-flex align-items-center gap-2 fw-semibold" id="modalServiceTag">
                                <i class="bi bi-tag-fill text-primary"></i> <span id="modalServiceName">Web Development</span>
                            </div>
                        </div>

                        <!-- Project Brief / Message -->
                        <div class="mb-4">
                            <label class="text-muted small fw-bold text-uppercase letter-spacing-1 mb-1">Full Project Brief</label>
                            <div class="p-3 rounded-3 bg-light border message-full-box" id="modalMessageText">
                                Full message body will be rendered here safely.
                            </div>
                        </div>

                        <!-- Technical Meta Info -->
                        <div class="d-flex flex-wrap justify-content-between align-items-center p-2 px-3 rounded-2 bg-subtle border x-small text-muted mb-4">
                            <span><i class="bi bi-broadcast me-1"></i> Client IP: <code id="modalClientIp">127.0.0.1</code></span>
                            <span><i class="bi bi-clock-history me-1"></i> Last Updated: <span id="modalUpdatedAt">Just now</span></span>
                        </div>

                        <!-- Status Management Controller inside Modal -->
                        <div class="status-updater-card p-3 rounded-3 border">
                            <div class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                                <div>
                                    <h6 class="fw-bold mb-1">Change Inquiry Status</h6>
                                    <span class="text-muted small">Select a new status to transition this inquiry</span>
                                </div>
                                <div class="d-flex align-items-center gap-2">
                                    <input type="hidden" id="modalInquiryId" value="">
                                    <select class="form-select form-select-sm fw-semibold" id="modalStatusSelect" style="width: auto;">
                                        <option value="Pending">Pending</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                    <button type="button" class="btn btn-primary-custom btn-sm" id="modalUpdateStatusBtn" onclick="saveStatusFromModal()">
                                        Update
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer px-4 py-3 bg-light border-top d-flex justify-content-between">
                    <button type="button" class="btn btn-outline-danger btn-sm" id="modalDeleteTriggerBtn" onclick="triggerDeleteFromModal()">
                        <i class="bi bi-trash3 me-1"></i> Delete Inquiry
                    </button>
                    <button type="button" class="btn btn-outline-custom btn-sm" data-bs-dismiss="modal">
                        Close
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- ===================================================================
         SECURE DELETE CONFIRMATION MODAL
         =================================================================== -->
    <div class="modal fade" id="deleteInquiryModal" tabindex="-1" aria-labelledby="deleteInquiryModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content border-0 shadow-2xl rounded-4 overflow-hidden">
                <div class="modal-body p-4 text-center">
                    <div class="delete-icon-wrap mx-auto mb-3">
                        <i class="bi bi-exclamation-triangle-fill"></i>
                    </div>
                    <h4 class="fw-bold text-navy mb-2" id="deleteInquiryModalLabel">Confirm Deletion</h4>
                    <p class="text-muted small mb-3">
                        Are you sure you want to permanently delete inquiry <strong id="deleteTicketRef" class="text-dark">#INQ-0000</strong> from <strong id="deleteClientName" class="text-dark">Client</strong>?
                    </p>
                    <div class="alert alert-warning py-2 px-3 rounded-3 text-start small mb-4">
                        <i class="bi bi-info-circle me-1"></i> This action cannot be undone. All correspondence and message history for this inquiry will be permanently erased from MySQL.
                    </div>
                    <input type="hidden" id="deleteTargetId" value="">
                    <div class="d-flex justify-content-center gap-3">
                        <button type="button" class="btn btn-outline-custom" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-danger" id="confirmDeleteBtn" onclick="executeDeleteInquiry()">
                            <span class="btn-text">Yes, Delete Inquiry</span>
                            <span class="spinner-border spinner-border-sm d-none" role="status" aria-hidden="true"></span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Toast Notification Container (Top Right) -->
    <div class="toast-container position-fixed top-0 end-0 p-3" id="toastContainer" style="z-index: 1090;"></div>

    <!-- Bootstrap 5.3 JS Bundle -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>

    <!-- Admin Dashboard JS Controller -->
    <script src="../assets/js/dashboard.js"></script>
</body>
</html>

