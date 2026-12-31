/* ==========================================
   MANARE5 - MAIN JAVASCRIPT (FIXED)
   With Landing Animation Controller
   ========================================== */

'use strict';

// ==========================================
// Landing Animation Controller
// ==========================================
class LandingAnimationController {
    constructor() {
        this.loader = document.getElementById('landingLoader');
        this.body = document.body;
        this.init();
    }
    
    init() {
        // Prevent scrolling during landing animation
        this.body.style.overflow = 'hidden';
        
        // Start fade out after animation completes (2.5 seconds total)
        setTimeout(() => {
            this.fadeOutLoader();
        }, 2500);
    }
    
    fadeOutLoader() {
        // Add fade-out class
        this.loader.classList.add('fade-out');
        
        // After fade completes, remove loader and show main content
        setTimeout(() => {
            // Remove loader from DOM
            this.loader.remove();
            
            // Remove loading class from body
            this.body.classList.remove('loading');
            
            // Enable scrolling
            this.body.style.overflow = 'auto';
            
            // Trigger main page animations
            this.revealMainContent();
        }, 800); // Match CSS fade-out duration
    }
    
    revealMainContent() {
        // Fade in main content
        const navbar = document.querySelector('.navbar');
        const hero = document.querySelector('.hero');
        const sections = document.querySelectorAll('.section, .stats-section');
        
        if (navbar) {
            navbar.style.transition = 'opacity 0.6s ease';
            navbar.style.opacity = '1';
        }
        
        if (hero) {
            hero.style.transition = 'opacity 0.8s ease 0.2s';
            hero.style.opacity = '1';
        }
        
        sections.forEach((section, index) => {
            section.style.transition = `opacity 0.6s ease ${0.4 + (index * 0.1)}s`;
            section.style.opacity = '1';
        });
    }
}

// ==========================================
// SECURITY: Input Sanitization
// ==========================================
const SecurityUtils = {
    sanitizeInput(input) {
        if (typeof input !== 'string') return '';
        const temp = document.createElement('div');
        temp.textContent = input;
        return temp.innerHTML;
    },
    
    validateEmail(email) {
        const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(email) && email.length <= 254;
    },
    
    validatePhone(phone) {
        const phoneRegex = /^(\+27|0)[0-9]{9}$/;
        return phoneRegex.test(phone.replace(/\s+/g, ''));
    },
    
    validateText(text, maxLength = 500) {
        const sanitized = this.sanitizeInput(text);
        
        if (sanitized.length === 0) {
            return { valid: false, sanitized: '', error: 'Field is required' };
        }
        
        if (sanitized.length > maxLength) {
            return { valid: false, sanitized: '', error: `Maximum ${maxLength} characters allowed` };
        }
        
        return { valid: true, sanitized, error: null };
    }
};

// ==========================================
// SECURITY: Rate Limiting
// ==========================================
const RateLimiter = {
    submissions: new Map(),
    
    checkLimit(identifier, maxAttempts = 3, windowMs = 60000) {
        const now = Date.now();
        const userAttempts = this.submissions.get(identifier) || [];
        const recentAttempts = userAttempts.filter(timestamp => now - timestamp < windowMs);
        
        if (recentAttempts.length >= maxAttempts) {
            const oldestAttempt = Math.min(...recentAttempts);
            const remainingTime = Math.ceil((windowMs - (now - oldestAttempt)) / 1000);
            return { allowed: false, remainingTime };
        }
        
        recentAttempts.push(now);
        this.submissions.set(identifier, recentAttempts);
        
        return { allowed: true, remainingTime: 0 };
    },
    
    reset(identifier) {
        this.submissions.delete(identifier);
    }
};

// ==========================================
// Navigation
// ==========================================
class Navigation {
    constructor() {
        this.navbar = document.getElementById('navbar');
        this.navToggle = document.getElementById('navToggle');
        this.navMenu = document.getElementById('navMenu');
        this.navLinks = document.querySelectorAll('.nav-link');
        
        this.init();
    }
    
    init() {
        // Use passive listener for scroll performance
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    this.handleScroll();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
        
        if (this.navToggle) {
            this.navToggle.addEventListener('click', () => this.toggleMenu());
        }
        
        this.navLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 968) {
                    this.closeMenu();
                }
            });
        });
        
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 968 && 
                !e.target.closest('.nav-menu') && 
                !e.target.closest('.nav-toggle')) {
                this.closeMenu();
            }
        });
    }
    
    handleScroll() {
        if (window.scrollY > 100) {
            this.navbar.classList.add('scrolled');
        } else {
            this.navbar.classList.remove('scrolled');
        }
    }
    
    toggleMenu() {
        this.navMenu.classList.toggle('active');
        this.navToggle.classList.toggle('active');
        
        const spans = this.navToggle.querySelectorAll('span');
        if (this.navMenu.classList.contains('active')) {
            spans[0].style.transform = 'rotate(45deg) translate(8px, 8px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(8px, -8px)';
        } else {
            spans[0].style.transform = 'none';
            spans[1].style.opacity = '1';
            spans[2].style.transform = 'none';
        }
    }
    
    closeMenu() {
        this.navMenu.classList.remove('active');
        this.navToggle.classList.remove('active');
        
        const spans = this.navToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
    }
}

// ==========================================
// Form Handler
// ==========================================
class FormHandler {
    constructor() {
        this.forms = document.querySelectorAll('form[data-form]');
        this.init();
    }
    
    init() {
        this.forms.forEach(form => {
            form.addEventListener('submit', (e) => this.handleSubmit(e));
            
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.addEventListener('blur', () => this.validateField(input));
            });
        });
    }
    
    validateField(field) {
        const value = field.value.trim();
        const type = field.type;
        const required = field.hasAttribute('required');
        let isValid = true;
        let errorMessage = '';
        
        this.clearFieldError(field);
        
        if (required && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        }
        
        if (value && isValid) {
            switch (type) {
                case 'email':
                    if (!SecurityUtils.validateEmail(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid email address';
                    }
                    break;
                    
                case 'tel':
                    if (!SecurityUtils.validatePhone(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid phone number';
                    }
                    break;
                    
                case 'text':
                case 'textarea':
                    const maxLength = parseInt(field.getAttribute('maxlength')) || 500;
                    const validation = SecurityUtils.validateText(value, maxLength);
                    if (!validation.valid) {
                        isValid = false;
                        errorMessage = validation.error;
                    }
                    break;
            }
        }
        
        if (!isValid) {
            this.showFieldError(field, errorMessage);
        }
        
        return isValid;
    }
    
    showFieldError(field, message) {
        field.classList.add('error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error';
        errorDiv.textContent = message;
        
        field.parentNode.appendChild(errorDiv);
    }
    
    clearFieldError(field) {
        field.classList.remove('error');
        const errorDiv = field.parentNode.querySelector('.field-error');
        if (errorDiv) {
            errorDiv.remove();
        }
    }
    
    async handleSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const submitButton = form.querySelector('button[type="submit"]');
        
        const identifier = 'form_submission';
        const rateCheck = RateLimiter.checkLimit(identifier, 3, 60000);
        
        if (!rateCheck.allowed) {
            this.showFormMessage(form, `Too many attempts. Please wait ${rateCheck.remainingTime} seconds.`, 'error');
            return;
        }
        
        const inputs = form.querySelectorAll('input[required], textarea[required], select[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });
        
        if (!isValid) {
            this.showFormMessage(form, 'Please correct the errors above', 'error');
            return;
        }
        
        const formData = new FormData(form);
        const sanitizedData = {};
        
        for (let [key, value] of formData.entries()) {
            sanitizedData[key] = SecurityUtils.sanitizeInput(value);
        }
        
        submitButton.disabled = true;
        submitButton.textContent = 'Sending...';
        
        try {
            await this.simulateSubmission(sanitizedData);
            
            this.showFormMessage(form, 'Thank you! Your message has been sent successfully.', 'success');
            form.reset();
            
            RateLimiter.reset(identifier);
            
        } catch (error) {
            console.error('Form submission error:', error);
            this.showFormMessage(form, 'An error occurred. Please try again later.', 'error');
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = 'Submit Inquiry';
        }
    }
    
    simulateSubmission(data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Form data:', data);
                resolve();
            }, 1500);
        });
    }
    
    showFormMessage(form, message, type) {
        const existingMessage = form.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `form-message form-message-${type}`;
        messageDiv.textContent = message;
        
        form.insertBefore(messageDiv, form.firstChild);
        
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }
}

// ==========================================
// Smooth Scroll
// ==========================================
class SmoothScroll {
    constructor() {
        this.init();
    }
    
    init() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                
                if (href === '#' || href === '') return;
                
                e.preventDefault();
                
                const target = document.querySelector(href);
                if (target) {
                    const offsetTop = target.offsetTop - 80;
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
}

// ==========================================
// Initialize
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    new Navigation();
    new FormHandler();
    new SmoothScroll();
    
    console.log('Manare5 website initialized');
});