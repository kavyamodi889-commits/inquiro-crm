<?php
/**
 * Inquiro - Premium Client Inquiry Management System
 * Customer-Facing Landing Page
 */

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/csrf.php';
require_once __DIR__ . '/includes/functions.php';

$pageTitle = 'Inquiro – Every Inquiry Deserves a Better Experience';
$services = getAvailableServices();

// Retrieve flash message if submitted via traditional POST redirect
$flashSuccess = getFlashMessage('success');
$flashError = getFlashMessage('error');
$submittedTicketId = $_SESSION['last_submitted_id'] ?? null;
unset($_SESSION['last_submitted_id']);

require_once __DIR__ . '/includes/header.php';
?>

<main>
    <!-- ===================================================================
         HERO SECTION
         =================================================================== -->
    <section id="hero" class="hero-section position-relative overflow-hidden">
        <!-- Ambient Background Glows -->
        <div class="hero-glow hero-glow-1"></div>
        <div class="hero-glow hero-glow-2"></div>

        <div class="container position-relative z-2">
            <div class="row align-items-center g-5 py-5">
                <!-- Left Hero Content -->
                <div class="col-lg-6 hero-text-col">
                    <div class="hero-badge mb-3">
                        <span class="badge-dot"></span>
                        <span>Enterprise Inquiry & Workflow Pipeline</span>
                    </div>

                    <h1 class="hero-headline display-4 fw-bold text-navy mb-4">
                        Every Inquiry Deserves a <span class="gradient-text">Better Experience</span>.
                    </h1>

                    <p class="hero-subhead text-muted lead mb-4 pe-lg-4">
                        Connect with our team through a simple, transparent and professional inquiry management experience. From initial brief to project delivery, every request is tracked and treated with utmost priority.
                    </p>

                    <div class="d-flex flex-wrap align-items-center gap-3 hero-actions mb-5">
                        <a href="#inquiry-section" class="btn btn-primary-custom btn-lg">
                            <i class="bi bi-send-fill me-2"></i> Submit an Inquiry
                        </a>
                        <a href="#services" class="btn btn-outline-custom btn-lg">
                            <i class="bi bi-grid-3x3-gap-fill me-2"></i> Explore Services
                        </a>
                    </div>

                    <!-- Trust Stats Bar -->
                    <div class="hero-trust-strip pt-3 border-top border-light-subtle d-flex flex-wrap gap-4 text-muted small">
                        <div class="d-flex align-items-center gap-2">
                            <i class="bi bi-clock-history text-primary fs-5"></i>
                            <div>
                                <span class="fw-bold text-dark d-block">&lt; 2 Hours</span>
                                <span>Average First Response</span>
                            </div>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <i class="bi bi-shield-check text-success fs-5"></i>
                            <div>
                                <span class="fw-bold text-dark d-block">100% Encrypted</span>
                                <span>Strict Data Privacy</span>
                            </div>
                        </div>
                        <div class="d-flex align-items-center gap-2">
                            <i class="bi bi-stars text-warning fs-5"></i>
                            <div>
                                <span class="fw-bold text-dark d-block">99.8% SLA</span>
                                <span>Client Satisfaction</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Right Hero Preview Card (SaaS Linear/Stripe inspired mockup) -->
                <div class="col-lg-6 hero-visual-col">
                    <div class="hero-preview-window shadow-2xl">
                        <!-- Window Titlebar -->
                        <div class="window-topbar d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                            <div class="d-flex align-items-center gap-2">
                                <span class="win-circle win-close"></span>
                                <span class="win-circle win-min"></span>
                                <span class="win-circle win-max"></span>
                            </div>
                            <div class="win-title small font-monospace text-muted">
                                <i class="bi bi-lock-fill me-1"></i> inquiro.internal/crm/live-stream
                            </div>
                            <div class="d-flex align-items-center gap-1">
                                <span class="badge bg-success-subtle text-success small rounded-pill">
                                    <span class="live-dot me-1"></span> Live Sync
                                </span>
                            </div>
                        </div>

                        <!-- Card Body: Interactive Mini Preview -->
                        <div class="window-inner p-4">
                            <!-- Header Info -->
                            <div class="d-flex align-items-center justify-content-between mb-3 pb-3 border-bottom">
                                <div>
                                    <h6 class="fw-bold mb-1">Incoming Inquiries Pipeline</h6>
                                    <p class="small text-muted mb-0">Direct MySQL backend synchronization</p>
                                </div>
                                <span class="badge bg-primary text-white rounded-pill px-3 py-1 font-monospace">
                                    Active SLA
                                </span>
                            </div>

                            <!-- Sample Live Items -->
                            <div class="mini-inquiry-list d-flex flex-column gap-3">
                                <div class="mini-inquiry-item p-3 rounded-3 border bg-white shadow-xs">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <div class="d-flex align-items-center gap-2">
                                            <span class="avatar-mini bg-primary-subtle text-primary fw-bold">ER</span>
                                            <span class="fw-semibold small">Elena Rostova</span>
                                        </div>
                                        <span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">
                                            Pending
                                        </span>
                                    </div>
                                    <div class="small text-muted text-truncate mb-2">Web Development · Revamp B2B SaaS website with headless CMS</div>
                                    <div class="d-flex justify-content-between text-muted x-small">
                                        <span><i class="bi bi-clock me-1"></i> 45 mins ago</span>
                                        <span>Priority: High</span>
                                    </div>
                                </div>

                                <div class="mini-inquiry-item p-3 rounded-3 border bg-white shadow-xs">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <div class="d-flex align-items-center gap-2">
                                            <span class="avatar-mini bg-info-subtle text-info-emphasis fw-bold">MV</span>
                                            <span class="fw-semibold small">Marcus Vance</span>
                                        </div>
                                        <span class="badge bg-info-subtle text-info-emphasis border border-info-subtle">
                                            In Progress
                                        </span>
                                    </div>
                                    <div class="small text-muted text-truncate mb-2">UI/UX Design · Multi-tenant analytics dashboard design tokens</div>
                                    <div class="d-flex justify-content-between text-muted x-small">
                                        <span><i class="bi bi-clock me-1"></i> 3 hours ago</span>
                                        <span>Lead: Senior Designer</span>
                                    </div>
                                </div>

                                <div class="mini-inquiry-item p-3 rounded-3 border bg-white shadow-xs">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <div class="d-flex align-items-center gap-2">
                                            <span class="avatar-mini bg-success-subtle text-success fw-bold">SC</span>
                                            <span class="fw-semibold small">Sophia Chen</span>
                                        </div>
                                        <span class="badge bg-success-subtle text-success border border-success-subtle">
                                            Completed
                                        </span>
                                    </div>
                                    <div class="small text-muted text-truncate mb-2">Software Development · Resilient microservices & queue integration</div>
                                    <div class="d-flex justify-content-between text-muted x-small">
                                        <span><i class="bi bi-check2-circle text-success me-1"></i> Resolved & Onboarded</span>
                                        <span>1 day ago</span>
                                    </div>
                                </div>
                            </div>

                            <!-- Footer Status -->
                            <div class="d-flex justify-content-between align-items-center mt-3 pt-3 border-top x-small text-muted">
                                <span><i class="bi bi-database-check text-success me-1"></i> Real-time PDO transactions</span>
                                <span>CSRF Token Protected</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ===================================================================
         SERVICES SECTION
         =================================================================== -->
    <section id="services" class="py-5 bg-white border-top border-bottom">
        <div class="container py-4">
            <div class="text-center max-w-700 mx-auto mb-5 section-heading-block">
                <span class="section-kicker">Tailored Solutions</span>
                <h2 class="display-6 fw-bold text-navy mb-3">Enterprise-Grade Services</h2>
                <p class="text-muted lead-sm">
                    Select a specialization to fast-track your inquiry directly to our dedicated practice leaders.
                </p>
            </div>

            <div class="row g-4">
                <!-- Service 1: Web Development -->
                <div class="col-lg-4 col-md-6">
                    <div class="service-card h-100 p-4 rounded-4" data-service="Web Development">
                        <div class="service-icon-box bg-indigo-subtle text-indigo mb-3">
                            <i class="bi bi-code-slash"></i>
                        </div>
                        <h5 class="fw-bold mb-2">Web Development</h5>
                        <p class="text-muted small mb-4">
                            High-velocity, performant web applications, custom customer portals, e-commerce platforms, and scalable headless architectures.
                        </p>
                        <ul class="service-bullets list-unstyled small text-muted mb-4">
                            <li><i class="bi bi-check2 text-primary me-2"></i> Modern Responsive Frontends</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Robust PHP/MySQL & REST APIs</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Performance & Core Web Vitals</li>
                        </ul>
                        <button class="btn btn-service-select w-100 btn-sm" onclick="selectServiceForInquiry('Web Development')">
                            Inquire for Web Dev <i class="bi bi-arrow-right-short"></i>
                        </button>
                    </div>
                </div>

                <!-- Service 2: Software Development -->
                <div class="col-lg-4 col-md-6">
                    <div class="service-card h-100 p-4 rounded-4" data-service="Software Development">
                        <div class="service-icon-box bg-purple-subtle text-purple mb-3">
                            <i class="bi bi-cpu"></i>
                        </div>
                        <h5 class="fw-bold mb-2">Software Development</h5>
                        <p class="text-muted small mb-4">
                            Custom business workflows, enterprise software architectures, backend microservices, and reliable integration middleware.
                        </p>
                        <ul class="service-bullets list-unstyled small text-muted mb-4">
                            <li><i class="bi bi-check2 text-primary me-2"></i> Modular Architecture Design</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Database Engineering & Tuning</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Secure RBAC & Auth Systems</li>
                        </ul>
                        <button class="btn btn-service-select w-100 btn-sm" onclick="selectServiceForInquiry('Software Development')">
                            Inquire for Software <i class="bi bi-arrow-right-short"></i>
                        </button>
                    </div>
                </div>

                <!-- Service 3: UI/UX Design -->
                <div class="col-lg-4 col-md-6">
                    <div class="service-card h-100 p-4 rounded-4" data-service="UI/UX Design">
                        <div class="service-icon-box bg-blue-subtle text-blue mb-3">
                            <i class="bi bi-palette"></i>
                        </div>
                        <h5 class="fw-bold mb-2">UI/UX Design</h5>
                        <p class="text-muted small mb-4">
                            Stripe and Linear-caliber interface design, complete design systems, interactive prototypes, and usability testing.
                        </p>
                        <ul class="service-bullets list-unstyled small text-muted mb-4">
                            <li><i class="bi bi-check2 text-primary me-2"></i> SaaS Dashboards & Workflows</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Figma Component Libraries</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Accessibility (WCAG 2.1 AA)</li>
                        </ul>
                        <button class="btn btn-service-select w-100 btn-sm" onclick="selectServiceForInquiry('UI/UX Design')">
                            Inquire for Design <i class="bi bi-arrow-right-short"></i>
                        </button>
                    </div>
                </div>

                <!-- Service 4: Digital Marketing -->
                <div class="col-lg-4 col-md-6">
                    <div class="service-card h-100 p-4 rounded-4" data-service="Digital Marketing">
                        <div class="service-icon-box bg-emerald-subtle text-emerald mb-3">
                            <i class="bi bi-graph-up-arrow"></i>
                        </div>
                        <h5 class="fw-bold mb-2">Digital Marketing</h5>
                        <p class="text-muted small mb-4">
                            Targeted inbound lead generation, technical SEO, conversion rate optimization (CRO), and automated attribution funnels.
                        </p>
                        <ul class="service-bullets list-unstyled small text-muted mb-4">
                            <li><i class="bi bi-check2 text-primary me-2"></i> Search Engine Dominance</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Funnel & CRO Optimization</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Marketing Automation</li>
                        </ul>
                        <button class="btn btn-service-select w-100 btn-sm" onclick="selectServiceForInquiry('Digital Marketing')">
                            Inquire for Marketing <i class="bi bi-arrow-right-short"></i>
                        </button>
                    </div>
                </div>

                <!-- Service 5: IT Consulting -->
                <div class="col-lg-4 col-md-6">
                    <div class="service-card h-100 p-4 rounded-4" data-service="IT Consulting">
                        <div class="service-icon-box bg-amber-subtle text-amber mb-3">
                            <i class="bi bi-shield-lock"></i>
                        </div>
                        <h5 class="fw-bold mb-2">IT Consulting</h5>
                        <p class="text-muted small mb-4">
                            Cloud migration strategies, DevSecOps pipelines, infrastructure audits, and cybersecurity vulnerability assessments.
                        </p>
                        <ul class="service-bullets list-unstyled small text-muted mb-4">
                            <li><i class="bi bi-check2 text-primary me-2"></i> Cloud Cost & Scale Planning</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Security & Compliance Review</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Disaster Recovery Setup</li>
                        </ul>
                        <button class="btn btn-service-select w-100 btn-sm" onclick="selectServiceForInquiry('IT Consulting')">
                            Inquire for Consulting <i class="bi bi-arrow-right-short"></i>
                        </button>
                    </div>
                </div>

                <!-- Service 6: Other Services -->
                <div class="col-lg-4 col-md-6">
                    <div class="service-card h-100 p-4 rounded-4" data-service="Other Services">
                        <div class="service-icon-box bg-slate-subtle text-slate mb-3">
                            <i class="bi bi-sliders"></i>
                        </div>
                        <h5 class="fw-bold mb-2">Other Services</h5>
                        <p class="text-muted small mb-4">
                            Have unique requirements, technical debt remediation, API bridging, or a dedicated team staffing request? Let's talk.
                        </p>
                        <ul class="service-bullets list-unstyled small text-muted mb-4">
                            <li><i class="bi bi-check2 text-primary me-2"></i> Custom Integration Audits</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Technical Retainers</li>
                            <li><i class="bi bi-check2 text-primary me-2"></i> Bespoke Engineering Scopes</li>
                        </ul>
                        <button class="btn btn-service-select w-100 btn-sm" onclick="selectServiceForInquiry('Other Services')">
                            Inquire Custom Scope <i class="bi bi-arrow-right-short"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ===================================================================
         HOW IT WORKS SECTION
         =================================================================== -->
    <section id="how-it-works" class="py-5 bg-light-soft position-relative">
        <div class="container py-4">
            <div class="text-center max-w-700 mx-auto mb-5 section-heading-block">
                <span class="section-kicker">Simple & Transparent</span>
                <h2 class="display-6 fw-bold text-navy mb-3">How Your Inquiry Moves Forward</h2>
                <p class="text-muted lead-sm">
                    A three-stage streamlined process to ensure zero ambiguity and maximum momentum.
                </p>
            </div>

            <div class="row g-4 align-items-stretch">
                <!-- Step 1 -->
                <div class="col-md-4">
                    <div class="step-card h-100 p-4 rounded-4 bg-white border position-relative">
                        <div class="step-number-badge">01</div>
                        <div class="step-icon text-primary mb-3">
                            <i class="bi bi-envelope-arrow-up-fill fs-2"></i>
                        </div>
                        <h5 class="fw-bold mb-2">Submit Your Inquiry</h5>
                        <p class="text-muted small mb-0">
                            Fill out our concise, structured inquiry form with your primary objectives, timeline, and preferred service domain.
                        </p>
                    </div>
                </div>

                <!-- Step 2 -->
                <div class="col-md-4">
                    <div class="step-card h-100 p-4 rounded-4 bg-white border position-relative">
                        <div class="step-number-badge">02</div>
                        <div class="step-icon text-primary mb-3">
                            <i class="bi bi-person-lines-fill fs-2"></i>
                        </div>
                        <h5 class="fw-bold mb-2">Our Team Reviews</h5>
                        <p class="text-muted small mb-0">
                            Our technical leads review requirements, assess architectural feasibility, and formulate tailored recommendations.
                        </p>
                    </div>
                </div>

                <!-- Step 3 -->
                <div class="col-md-4">
                    <div class="step-card h-100 p-4 rounded-4 bg-white border position-relative">
                        <div class="step-number-badge">03</div>
                        <div class="step-icon text-primary mb-3">
                            <i class="bi bi-arrow-repeat fs-2"></i>
                        </div>
                        <h5 class="fw-bold mb-2">Direct Engagement</h5>
                        <p class="text-muted small mb-0">
                            Our team transitions your inquiry to In Progress, provides structured milestones, and schedules a technical consultation.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- ===================================================================
         INQUIRY FORM SECTION
         =================================================================== -->
    <section id="inquiry-section" class="py-5 position-relative overflow-hidden">
        <div class="container py-4">
            <div class="row justify-content-center">
                <div class="col-lg-8 col-xl-7">
                    <!-- Heading -->
                    <div class="text-center mb-4 section-heading-block">
                        <span class="section-kicker">Start the Conversation</span>
                        <h2 class="display-6 fw-bold text-navy mb-2">Send Us Your Inquiry</h2>
                        <p class="text-muted">
                            Complete the fields below and our engineering team will get back to you promptly.
                        </p>
                    </div>

                    <!-- Server Alert Notification (for classic submit fallback) -->
                    <?php if (!empty($flashSuccess)): ?>
                        <div class="alert alert-success alert-dismissible fade show d-flex align-items-center gap-3 p-3 rounded-3 mb-4 shadow-sm" role="alert">
                            <i class="bi bi-check-circle-fill fs-4 text-success flex-shrink-0"></i>
                            <div>
                                <h6 class="alert-heading fw-bold mb-1">Inquiry Successfully Submitted!</h6>
                                <p class="mb-0 small"><?= escapeHtml($flashSuccess) ?></p>
                                <?php if ($submittedTicketId): ?>
                                    <div class="mt-2 small font-monospace">Reference ID: <strong>#INQ-<?= str_pad((string)$submittedTicketId, 4, '0', STR_PAD_LEFT) ?></strong></div>
                                <?php endif; ?>
                            </div>
                            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                        </div>
                    <?php endif; ?>

                    <?php if (!empty($flashError)): ?>
                        <div class="alert alert-danger alert-dismissible fade show d-flex align-items-center gap-3 p-3 rounded-3 mb-4 shadow-sm" role="alert">
                            <i class="bi bi-exclamation-triangle-fill fs-4 text-danger flex-shrink-0"></i>
                            <div>
                                <h6 class="alert-heading fw-bold mb-1">Submission Error</h6>
                                <p class="mb-0 small"><?= escapeHtml($flashError) ?></p>
                            </div>
                            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                        </div>
                    <?php endif; ?>

                    <!-- Dynamic Success Card (Shown upon successful AJAX submission) -->
                    <div id="inquirySuccessCard" class="card form-success-card shadow-xl rounded-4 p-4 p-md-5 text-center d-none">
                        <div class="success-icon-wrap mx-auto mb-3">
                            <i class="bi bi-check-lg"></i>
                        </div>
                        <h3 class="fw-bold text-navy mb-2">Inquiry Received Successfully!</h3>
                        <p class="text-muted mb-4 max-w-500 mx-auto">
                            Thank you, <span id="successClientName" class="fw-semibold text-dark"></span>. Your inquiry has been securely stored in our management system. A member of our technical staff will reach out to you within our SLA window.
                        </p>
                        <div class="ticket-pill-box d-inline-flex align-items-center justify-content-center gap-2 p-2 px-3 rounded-pill bg-light border mx-auto mb-4 font-monospace small">
                            <span class="text-muted">Ticket Reference:</span>
                            <span id="successTicketId" class="fw-bold text-primary">#INQ-0000</span>
                        </div>
                        <div>
                            <button type="button" class="btn btn-outline-custom" onclick="resetInquiryForm()">
                                <i class="bi bi-plus-circle me-2"></i> Submit Another Inquiry
                            </button>
                        </div>
                    </div>

                    <!-- Main Inquiry Form Card -->
                    <div id="inquiryFormCard" class="card inquiry-form-card shadow-xl rounded-4 border-0 p-4 p-md-5">
                        <form id="inquiryForm" action="submit-inquiry.php" method="POST" novalidate>
                            <!-- CSRF Protection Token -->
                            <?= getCsrfInput() ?>

                            <!-- Honeypot anti-bot trap (hidden) -->
                            <div class="d-none">
                                <label for="inquiro_hp">Leave empty</label>
                                <input type="text" name="inquiro_hp" id="inquiro_hp" tabindex="-1" autocomplete="off">
                            </div>

                            <div class="row g-3">
                                <!-- Full Name -->
                                <div class="col-md-12">
                                    <label for="name" class="form-label fw-semibold">
                                        Full Name <span class="text-danger">*</span>
                                    </label>
                                    <div class="input-group-custom">
                                        <span class="input-icon"><i class="bi bi-person"></i></span>
                                        <input type="text"
                                               class="form-control form-control-custom"
                                               id="name"
                                               name="name"
                                               placeholder="e.g. Alex Henderson"
                                               required
                                               minlength="2"
                                               maxlength="150"
                                               autocomplete="name">
                                    </div>
                                    <div class="invalid-feedback-custom" id="nameFeedback"></div>
                                </div>

                                <!-- Email Address -->
                                <div class="col-md-6">
                                    <label for="email" class="form-label fw-semibold">
                                        Email Address <span class="text-danger">*</span>
                                    </label>
                                    <div class="input-group-custom">
                                        <span class="input-icon"><i class="bi bi-envelope"></i></span>
                                        <input type="email"
                                               class="form-control form-control-custom"
                                               id="email"
                                               name="email"
                                               placeholder="alex@company.com"
                                               required
                                               maxlength="191"
                                               autocomplete="email">
                                    </div>
                                    <div class="invalid-feedback-custom" id="emailFeedback"></div>
                                </div>

                                <!-- Phone Number -->
                                <div class="col-md-6">
                                    <label for="phone" class="form-label fw-semibold">
                                        Phone Number <span class="text-danger">*</span>
                                    </label>
                                    <div class="input-group-custom">
                                        <span class="input-icon"><i class="bi bi-telephone"></i></span>
                                        <input type="tel"
                                               class="form-control form-control-custom"
                                               id="phone"
                                               name="phone"
                                               placeholder="+1 (555) 000-0000"
                                               required
                                               minlength="7"
                                               maxlength="20"
                                               autocomplete="tel">
                                    </div>
                                    <div class="invalid-feedback-custom" id="phoneFeedback"></div>
                                </div>

                                <!-- Service Selection -->
                                <div class="col-md-12">
                                    <label for="service" class="form-label fw-semibold">
                                        Service Selection <span class="text-danger">*</span>
                                    </label>
                                    <div class="input-group-custom">
                                        <span class="input-icon"><i class="bi bi-briefcase"></i></span>
                                        <select class="form-select form-control-custom" id="service" name="service" required>
                                            <option value="" disabled selected>Select the service you need assistance with...</option>
                                            <?php foreach ($services as $serviceName => $serviceDesc): ?>
                                                <option value="<?= escapeHtml($serviceName) ?>">
                                                    <?= escapeHtml($serviceName) ?> – <?= escapeHtml($serviceDesc) ?>
                                                </option>
                                            <?php endforeach; ?>
                                        </select>
                                    </div>
                                    <div class="invalid-feedback-custom" id="serviceFeedback"></div>
                                </div>

                                <!-- Detailed Message -->
                                <div class="col-md-12">
                                    <div class="d-flex justify-content-between align-items-center mb-1">
                                        <label for="message" class="form-label fw-semibold mb-0">
                                            Project Brief or Message <span class="text-danger">*</span>
                                        </label>
                                        <span class="char-counter small text-muted" id="charCounter">0 / 2000</span>
                                    </div>
                                    <div class="input-group-custom textarea-wrap">
                                        <textarea class="form-control form-control-custom"
                                                  id="message"
                                                  name="message"
                                                  rows="5"
                                                  placeholder="Tell us about your project goals, scope, requirements, or target timeline (minimum 10 characters)..."
                                                  required
                                                  minlength="10"
                                                  maxlength="2000"></textarea>
                                    </div>
                                    <div class="invalid-feedback-custom" id="messageFeedback"></div>
                                </div>

                                <!-- Security Assurance Notice -->
                                <div class="col-md-12">
                                    <div class="form-privacy-note d-flex align-items-center gap-2 text-muted x-small">
                                        <i class="bi bi-shield-lock-fill text-primary"></i>
                                        <span>Your information is protected with PDO prepared statements and never shared.</span>
                                    </div>
                                </div>

                                <!-- Submit Button -->
                                <div class="col-md-12 mt-4">
                                    <button type="submit" id="submitBtn" class="btn btn-primary-custom w-100 btn-lg d-flex align-items-center justify-content-center gap-2">
                                        <span class="btn-text">Submit Inquiry</span>
                                        <i class="bi bi-arrow-right btn-icon"></i>
                                        <span class="spinner-border spinner-border-sm d-none" role="status" aria-hidden="true"></span>
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </section>
</main>

<?php require_once __DIR__ . '/includes/footer.php'; ?>

