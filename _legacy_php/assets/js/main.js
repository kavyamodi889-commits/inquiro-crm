/**
 * Inquiro - Public Experience & Micro-Interactions Controller
 */

document.addEventListener('DOMContentLoaded', () => {
    initNavbarScroll();
    initSmoothScroll();
    initServiceCardClicks();
    initAnimations();
});

/**
 * Handle navbar styling changes on page scroll
 */
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar-wrapper');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 20) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    }, { passive: true });
}

/**
 * Enhanced smooth scrolling with proper offset for fixed header
 */
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (targetId === '#' || !targetId) return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });

                // Close mobile navbar if open
                const navbarCollapse = document.getElementById('navbarMain');
                if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                    const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                    if (bsCollapse) bsCollapse.hide();
                }
            }
        });
    });
}

/**
 * Allow clicking on footer links or cards to pre-select service in form
 */
function initServiceCardClicks() {
    document.querySelectorAll('[data-service-select]').forEach(el => {
        el.addEventListener('click', (e) => {
            e.preventDefault();
            const serviceName = el.getAttribute('data-service-select');
            selectServiceForInquiry(serviceName);
        });
    });
}

/**
 * Programmatically selects service in form and scrolls smoothly
 *
 * @param {string} serviceName
 */
window.selectServiceForInquiry = function(serviceName) {
    const serviceSelect = document.getElementById('service');
    const inquirySection = document.getElementById('inquiry-section');

    if (serviceSelect && serviceName) {
        // Find matching option
        for (let i = 0; i < serviceSelect.options.length; i++) {
            if (serviceSelect.options[i].value === serviceName) {
                serviceSelect.selectedIndex = i;
                serviceSelect.classList.remove('is-invalid');
                serviceSelect.classList.add('is-valid');
                break;
            }
        }

        // Highlight briefly
        serviceSelect.classList.add('input-highlight-pulse');
        setTimeout(() => {
            serviceSelect.classList.remove('input-highlight-pulse');
        }, 1200);
    }

    if (inquirySection) {
        const headerOffset = 90;
        const targetTop = inquirySection.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        window.scrollTo({
            top: targetTop,
            behavior: 'smooth'
        });
    }
};

/**
 * Entrance and micro-interaction animations
 */
function initAnimations() {
    // Check if user prefers reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Use GSAP if available
    if (typeof gsap !== 'undefined') {
        // Register ScrollTrigger if available
        if (typeof ScrollTrigger !== 'undefined') {
            gsap.registerPlugin(ScrollTrigger);

            // Stagger hero elements
            gsap.from('.hero-badge, .hero-headline, .hero-subhead, .hero-actions, .hero-trust-strip', {
                opacity: 0,
                y: 25,
                duration: 0.8,
                stagger: 0.15,
                ease: 'power3.out'
            });

            // Hero visual preview window entrance
            gsap.from('.hero-preview-window', {
                opacity: 0,
                y: 40,
                scale: 0.96,
                duration: 1,
                delay: 0.2,
                ease: 'power3.out'
            });

            // Services cards reveal
            gsap.from('.service-card', {
                scrollTrigger: {
                    trigger: '#services',
                    start: 'top 80%',
                },
                opacity: 0,
                y: 30,
                duration: 0.6,
                stagger: 0.1,
                ease: 'power2.out'
            });

            // Steps reveal
            gsap.from('.step-card', {
                scrollTrigger: {
                    trigger: '#how-it-works',
                    start: 'top 80%',
                },
                opacity: 0,
                y: 30,
                duration: 0.7,
                stagger: 0.15,
                ease: 'power2.out'
            });
        }
    }
}

