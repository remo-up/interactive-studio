/**
 * Zenkosi Advisory - Shared site behaviour
 * Analytics such as Google Analytics 4, Meta Pixel, or LinkedIn Insight Tag
 * can be added once the client provides tracking IDs.
 */

(function () {
    'use strict';

    // Developer credit link (PLG AFRIKA official website).
    const PLG_AFRIKA_URL = 'https://github.com/remo-up/interactive-studio';

    const WHATSAPP_NUMBER = '0000000000';
    const WHATSAPP_MESSAGE = 'Hello Zenkosi Advisory, I would like to find out more about your services.';

    const LINKEDIN_URL = 'https://www.linkedin.com/company/zenkosi-accounting-taxation-advisory/';

    // --- Mobile menu ---
    function initMobileMenu() {
        const toggle = document.getElementById('mobile-menu-toggle');
        const closeBtn = document.getElementById('mobile-menu-close');
        const menu = document.getElementById('mobile-menu');
        const overlay = document.getElementById('mobile-menu-overlay');

        if (!toggle || !menu) return;

        function openMenu() {
            menu.classList.add('is-open');
            overlay?.classList.remove('hidden');
            document.body.classList.add('menu-open');
            toggle.setAttribute('aria-expanded', 'true');
        }

        function closeMenu() {
            menu.classList.remove('is-open');
            overlay?.classList.add('hidden');
            document.body.classList.remove('menu-open');
            toggle.setAttribute('aria-expanded', 'false');
        }

        toggle.addEventListener('click', function () {
            if (menu.classList.contains('is-open')) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        closeBtn?.addEventListener('click', closeMenu);
        overlay?.addEventListener('click', closeMenu);

        menu.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && menu.classList.contains('is-open')) {
                closeMenu();
            }
        });
    }

    // --- Sticky header shadow ---
    function initStickyHeader() {
        const header = document.querySelector('header.site-header');
        if (!header) return;

        window.addEventListener('scroll', function () {
            if (window.scrollY > 50) {
                header.classList.add('shadow-md');
            } else {
                header.classList.remove('shadow-md');
            }
        });
    }

    // --- Button micro-interactions ---
    function initButtonEffects() {
        document.querySelectorAll('button, .btn-primary, .btn-secondary').forEach(function (button) {
            button.addEventListener('mousedown', function () {
                button.style.opacity = '0.8';
                button.style.transitionDuration = '200ms';
            });
            button.addEventListener('mouseup', function () {
                button.style.opacity = '1';
            });
        });
    }

    // --- Form field focus labels ---
    function initFormFocus() {
        document.querySelectorAll('input, select, textarea').forEach(function (el) {
            el.addEventListener('focus', function () {
                el.closest('.flex, div')?.querySelector('label')?.classList.add('text-secondary');
            });
            el.addEventListener('blur', function () {
                el.closest('.flex, div')?.querySelector('label')?.classList.remove('text-secondary');
            });
        });
    }

    // --- Validation helpers ---
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function showFieldError(field, message) {
        field.classList.add('form-field-error');
        let errorEl = field.parentElement.querySelector('.form-error');
        if (!errorEl) {
            errorEl = document.createElement('p');
            errorEl.className = 'form-error';
            errorEl.setAttribute('role', 'alert');
            field.parentElement.appendChild(errorEl);
        }
        errorEl.textContent = message;
    }

    function clearFieldError(field) {
        field.classList.remove('form-field-error');
        const errorEl = field.parentElement.querySelector('.form-error');
        if (errorEl) errorEl.remove();
    }

    function showFormSuccess(form, message) {
        let successEl = form.querySelector('.form-success');
        if (!successEl) {
            successEl = document.createElement('div');
            successEl.className = 'form-success';
            successEl.setAttribute('role', 'status');
            form.insertBefore(successEl, form.firstChild);
        }
        successEl.textContent = message;
        successEl.hidden = false;
    }

    // --- Enquiry form: prepares an email draft, with the selected service pre-populated ---
    const ENQUIRY_EMAIL = 'demo@example.org';

    function initEnquiryForm() {
        const form = document.getElementById('enquiry-form');
        if (!form) return;

        const select = form.querySelector('[name="service"]');
        const message = form.querySelector('[name="message"]');
        const status = form.querySelector('.form-status');
        const params = new URLSearchParams(window.location.search);

        const wanted = (params.get('service') || '').trim().toLowerCase();
        if (wanted && select) {
            Array.prototype.forEach.call(select.options, function (opt) {
                if (opt.value.toLowerCase() === wanted || opt.text.toLowerCase() === wanted) {
                    select.value = opt.value;
                }
            });
        }
        const topic = (params.get('topic') || '').trim();
        if (topic && message && !message.value) {
            message.value = 'I would like support with: ' + topic + '.\n\n';
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            const fields = ['name', 'email', 'service', 'message'].map(function (n) { return form.querySelector('[name="' + n + '"]'); });
            fields.forEach(clearFieldError);
            let valid = true;
            const name = fields[0], email = fields[1], service = fields[2], msg = fields[3];
            if (!name.value.trim()) { showFieldError(name, 'Please enter your name.'); valid = false; }
            if (!email.value.trim()) { showFieldError(email, 'Please enter your email address.'); valid = false; }
            else if (!isValidEmail(email.value.trim())) { showFieldError(email, 'Please enter a valid email address.'); valid = false; }
            if (!service.value) { showFieldError(service, 'Please choose what you need help with.'); valid = false; }
            if (!msg.value.trim()) { showFieldError(msg, 'Please tell us a little more.'); valid = false; }
            if (!valid) return;

            const business = form.querySelector('[name="business"]').value.trim() || 'Not provided';
            const body = 'Good day Zenkosi Advisory,\n\nMy name is ' + name.value.trim() +
                '.\nBusiness: ' + business +
                '\nEmail: ' + email.value.trim() +
                '\nService: ' + service.value +
                '\n\n' + msg.value.trim() +
                '\n\nKind regards,\n' + name.value.trim();
            
            if (status) {
                status.textContent = 'Demo only. Nothing sent.';
            }
        });
    }

    // --- Services mega menu ---
    function initServicesMenu() {
        const wrap = document.querySelector('.nav-dropdown');
        const btn = wrap && wrap.querySelector('.nav-dropdown__btn');
        const panel = document.getElementById('services-menu');
        if (!btn || !panel) return;
        let timer;

        function open() { clearTimeout(timer); panel.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
        function close() { panel.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
        function later() { clearTimeout(timer); timer = setTimeout(close, 160); }

        btn.addEventListener('click', function () { panel.classList.contains('is-open') ? close() : open(); });
        [wrap, panel].forEach(function (el) {
            el.addEventListener('mouseenter', open);
            el.addEventListener('mouseleave', later);
        });
        panel.addEventListener('focusin', open);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); } });
        document.addEventListener('click', function (e) { if (!wrap.contains(e.target) && !panel.contains(e.target)) close(); });
        panel.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
        window.addEventListener('scroll', function () { if (panel.classList.contains('is-open') && window.scrollY > 120) close(); }, { passive: true });
    }

    // --- Mobile drawer accordion ---
    function initAccordions() {
        document.querySelectorAll('[data-accordion]').forEach(function (btn) {
            const target = document.getElementById(btn.getAttribute('data-accordion'));
            if (!target) return;
            btn.addEventListener('click', function () {
                const open = btn.getAttribute('aria-expanded') !== 'true';
                btn.setAttribute('aria-expanded', String(open));
                target.hidden = !open;
            });
        });
    }

    // --- Services filter chips ---
    function initServiceFilter() {
        const chips = document.querySelectorAll('[data-filter]');
        if (!chips.length) return;
        chips.forEach(function (chip) {
            chip.addEventListener('click', function () {
                chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
                document.querySelectorAll('.svc-card[data-group]').forEach(function (card) {
                    card.hidden = chip.dataset.filter !== 'all' && card.dataset.group !== chip.dataset.filter;
                });
            });
        });
    }

    // --- Pause / resume decorative motion ---
    function initMotionToggle() {
        const btn = document.querySelector('.motion-toggle');
        const hero = document.querySelector('.hero-centered');
        if (!btn || !hero) return;
        btn.addEventListener('click', function () {
            const paused = hero.classList.toggle('is-paused');
            btn.setAttribute('aria-pressed', String(paused));
            btn.textContent = paused ? 'Resume motion' : 'Pause motion';
        });
    }

    // --- Scroll-reveal animations ---
    function initScrollReveal() {
        const targets = document.querySelectorAll(
            'main section > .max-w-container-max > div > h1, ' +
            'main section > .max-w-container-max > div > h2, ' +
            'main section > .max-w-container-max h2, ' +
            'main section > .max-w-container-max p, ' +
            'main .grid > a, main .grid > div, ' +
            'main .bento-item, main .ambient-card, main .glass-card'
        );

        if (!targets.length) return;

        if (!('IntersectionObserver' in window)) {
            targets.forEach(function (el) {
                el.classList.add('reveal', 'is-visible');
            });
            return;
        }

        const seen = new Set();
        const groups = new Map();

        targets.forEach(function (el) {
            if (seen.has(el)) return;
            seen.add(el);
            el.classList.add('reveal');

            const parent = el.parentElement;
            const index = groups.has(parent) ? groups.get(parent) : 0;
            groups.set(parent, index + 1);
            el.style.transitionDelay = Math.min(index * 90, 360) + 'ms';
        });

        const observer = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    el.classList.add('is-visible');
                    obs.unobserve(el);
                    // Clear the stagger delay once revealed so hover effects respond instantly
                    setTimeout(function () { el.style.transitionDelay = ''; }, 1200);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        targets.forEach(function (el) {
            observer.observe(el);
        });
    }

    // --- Scroll progress bar ---
    function initScrollProgress() {
        const bar = document.createElement('div');
        bar.className = 'scroll-progress';
        bar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(bar);

        let ticking = false;
        function update() {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.width = (max > 0 ? Math.min(window.scrollY / max, 1) * 100 : 0) + '%';
            ticking = false;
        }
        window.addEventListener('scroll', function () {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        }, { passive: true });
        update();
    }

    // --- WhatsApp floating button ---
    function initWhatsApp() {
        const a = document.createElement('a');
        a.className = 'whatsapp-float';
        a.href = '#demo-' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(WHATSAPP_MESSAGE);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.setAttribute('aria-label', 'Chat with Zenkosi Advisory on WhatsApp');
        a.innerHTML =
            '<span class="whatsapp-float__label">Chat with us</span>' +
            '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
        document.body.appendChild(a);
    }

    // --- Developer credit link ---
    function initCredit() {
        document.querySelectorAll('[data-plg-credit]').forEach(function (a) {
            if (PLG_AFRIKA_URL) {
                a.href = PLG_AFRIKA_URL;
            } else {
                a.removeAttribute('href');
                a.removeAttribute('target');
            }
        });
    }

    // --- Init on DOM ready ---
    document.addEventListener('DOMContentLoaded', function () {
        initMobileMenu();
        initCredit();
        initStickyHeader();
        initButtonEffects();
        initFormFocus();
        initEnquiryForm();
        initServicesMenu();
        initAccordions();
        initServiceFilter();
        initMotionToggle();
        initScrollReveal();
        initScrollProgress();
        initWhatsApp();
    });
})();
