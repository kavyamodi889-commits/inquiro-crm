<?php
/**
 * Inquiro - Public Footer Template
 */
?>
    <!-- Footer Section -->
    <footer id="contact" class="footer-inquiro">
        <div class="container">
            <div class="row g-4 mb-5">
                <!-- Col 1: Brand Info -->
                <div class="col-lg-4 col-md-6">
                    <div class="footer-brand d-flex align-items-center gap-2 mb-3">
                        <span class="brand-logo-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </span>
                        <span class="brand-name text-white">Inquiro<span class="brand-dot">.</span></span>
                    </div>
                    <p class="text-white-50 mb-4 pe-lg-4">
                        A modern, transparent client inquiry and CRM infrastructure designed to deliver exceptional responsiveness, rigorous privacy, and seamless communication.
                    </p>
                    <div class="d-flex align-items-center gap-3 social-links">
                        <span class="social-icon" title="Twitter / X"><i class="bi bi-twitter-x"></i></span>
                        <span class="social-icon" title="LinkedIn"><i class="bi bi-linkedin"></i></span>
                        <span class="social-icon" title="GitHub"><i class="bi bi-github"></i></span>
                        <span class="social-icon" title="Discord"><i class="bi bi-discord"></i></span>
                    </div>
                </div>

                <!-- Col 2: Services -->
                <div class="col-lg-2 col-md-6 col-6">
                    <h6 class="text-white fw-bold mb-3">Services</h6>
                    <ul class="list-unstyled footer-nav-list">
                        <li><a href="#services" data-service-select="Web Development">Web Development</a></li>
                        <li><a href="#services" data-service-select="Software Development">Software Systems</a></li>
                        <li><a href="#services" data-service-select="UI/UX Design">UI/UX Design</a></li>
                        <li><a href="#services" data-service-select="Digital Marketing">Growth & SEO</a></li>
                        <li><a href="#services" data-service-select="IT Consulting">Cloud Consulting</a></li>
                    </ul>
                </div>

                <!-- Col 3: Navigation -->
                <div class="col-lg-2 col-md-6 col-6">
                    <h6 class="text-white fw-bold mb-3">Platform</h6>
                    <ul class="list-unstyled footer-nav-list">
                        <li><a href="#hero">Overview</a></li>
                        <li><a href="#how-it-works">How It Works</a></li>
                        <li><a href="#inquiry-section">Submit Inquiry</a></li>
                        <li><a href="admin/login.php">Admin Login</a></li>
                        <li><a href="setup.php">System Diagnostics</a></li>
                    </ul>
                </div>

                <!-- Col 4: Trust & SLA -->
                <div class="col-lg-4 col-md-6">
                    <div class="footer-trust-card p-3 rounded-4">
                        <div class="d-flex align-items-center gap-2 mb-2">
                            <span class="live-pulse"></span>
                            <span class="fw-semibold text-white small">Direct Communication SLA</span>
                        </div>
                        <p class="small text-white-50 mb-3">
                            All legitimate client inquiries are registered directly in our secure MySQL database with encrypted audit logs and dispatched for immediate review.
                        </p>
                        <div class="d-flex align-items-center justify-content-between pt-2 border-top border-secondary-subtle">
                            <span class="small text-white-50">Support Availability</span>
                            <span class="badge bg-success-subtle text-success border border-success-subtle">Mon - Fri · 24h SLA</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Bottom Line -->
            <div class="footer-bottom pt-4 border-top border-white-10 d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 text-white-50 small">
                <div>
                    &copy; <?= date('Y') ?> Inquiro Platform. Built for Technical Evaluation & Production CRM.
                </div>
                <div class="d-flex align-items-center gap-4">
                    <span class="text-white-50">Confidential Client Architecture</span>
                    <a href="admin/login.php" class="text-primary-light text-decoration-none">
                        <i class="bi bi-lock-fill me-1"></i> Staff Administration
                    </a>
                </div>
            </div>
        </div>
    </footer>

    <!-- Bootstrap 5.3 JS Bundle -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/js/bootstrap.bundle.min.js"></script>
    <!-- GSAP for Micro-Interactions & Entrance Sequences -->
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>

    <!-- Custom Client-Side Scripts -->
    <script src="assets/js/validation.js"></script>
    <script src="assets/js/main.js"></script>
</body>
</html>

