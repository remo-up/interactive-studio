/* ==========================================
   MANARE5 - OPTIMIZED SCROLL ANIMATIONS
   High-performance, 60fps smooth animations
   
   PERFORMANCE FEATURES:
   - Intersection Observer API (no scroll listeners)
   - GPU acceleration via CSS transforms
   - Passive event listeners
   - RequestAnimationFrame for smooth updates
   - Debounced resize handlers
   ========================================== */

'use strict';

// ==========================================
// Utility: Check for reduced motion preference
// ==========================================
function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// ==========================================
// Main Scroll Animation Controller
// ==========================================
class ScrollAnimations {
    constructor() {
        // Early exit if user prefers reduced motion
        if (prefersReducedMotion()) {
            this.disableAllAnimations();
            return;
        }
        
        // Configuration
        this.config = {
            threshold: 0.1,              // Trigger when 10% visible
            rootMargin: '0px 0px -10% 0px'  // Start slightly before entering viewport
        };
        
        // Get all elements to animate
        this.elements = {
            reveal: document.querySelectorAll('.scroll-reveal'),
            slideLeft: document.querySelectorAll('.slide-in-left'),
            slideRight: document.querySelectorAll('.slide-in-right'),
            fadeIn: document.querySelectorAll('.fade-in'),
            scaleIn: document.querySelectorAll('.scale-in')
        };
        
        // Track animated elements to prevent re-animation
        this.animated = new WeakSet();
        
        // Initialize
        this.init();
    }
    
    init() {
        // Create single observer for all animation types
        this.observer = new IntersectionObserver(
            (entries) => this.handleIntersection(entries),
            this.config
        );
        
        // Observe all elements
        this.observeAllElements();
        
        console.log('✓ Scroll animations initialized');
    }
    
    observeAllElements() {
        // Observe all animation types with single observer for better performance
        Object.values(this.elements).forEach(collection => {
            collection.forEach(element => {
                // Add initial GPU acceleration hint
                element.style.transform = 'translateZ(0)';
                this.observer.observe(element);
            });
        });
    }
    
    handleIntersection(entries) {
        // Use requestAnimationFrame for smooth animation triggering
        window.requestAnimationFrame(() => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.animated.has(entry.target)) {
                    this.revealElement(entry.target);
                    this.animated.add(entry.target);
                    
                    // Stop observing after animation (performance optimization)
                    this.observer.unobserve(entry.target);
                }
            });
        });
    }
    
    revealElement(element) {
        // Small delay for natural feel
        setTimeout(() => {
            element.classList.add('revealed');
            
            // Clean up will-change after animation completes
            setTimeout(() => {
                element.style.willChange = 'auto';
            }, 600);
        }, 50);
    }
    
    disableAllAnimations() {
        // Instantly show all elements without animation
        Object.values(this.elements).forEach(collection => {
            collection.forEach(element => {
                element.classList.add('revealed');
                element.style.opacity = '1';
                element.style.transform = 'none';
            });
        });
        
        console.log('✓ Animations disabled (reduced motion preference)');
    }
}

// ==========================================
// Smooth Scroll for Anchor Links
// ==========================================
class SmoothScroller {
    constructor() {
        this.init();
    }
    
    init() {
        // Skip if reduced motion is preferred
        if (prefersReducedMotion()) return;
        
        // Add smooth scroll behavior to anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', (e) => {
                const href = anchor.getAttribute('href');
                
                // Skip empty hashes
                if (!href || href === '#') return;
                
                const target = document.querySelector(href);
                if (!target) return;
                
                e.preventDefault();
                
                // Smooth scroll to target with offset for fixed navbar
                const offsetTop = target.offsetTop - 100;
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            });
        });
    }
}

// ==========================================
// Parallax Effect (Subtle, Performance-Optimized)
// ==========================================
class ParallaxEffect {
    constructor() {
        this.elements = document.querySelectorAll('[data-parallax]');
        if (this.elements.length === 0) return;
        
        // Skip if reduced motion or mobile
        if (prefersReducedMotion() || window.innerWidth < 768) return;
        
        this.ticking = false;
        this.init();
    }
    
    init() {
        // Use passive event listener for better scroll performance
        window.addEventListener('scroll', () => this.requestTick(), { passive: true });
        console.log('✓ Parallax effects initialized');
    }
    
    requestTick() {
        if (!this.ticking) {
            window.requestAnimationFrame(() => this.update());
            this.ticking = true;
        }
    }
    
    update() {
        const scrolled = window.pageYOffset;
        
        this.elements.forEach(element => {
            const speed = parseFloat(element.getAttribute('data-parallax')) || 0.5;
            const rect = element.getBoundingClientRect();
            
            // Only apply parallax to elements in viewport
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                const yPos = -(scrolled * speed);
                element.style.transform = `translateY(${yPos}px) translateZ(0)`;
            }
        });
        
        this.ticking = false;
    }
}

// ==========================================
// Page Load Animation
// ==========================================
class PageLoader {
    constructor() {
        this.init();
    }
    
    init() {
        // Fade in body on load
        window.addEventListener('load', () => {
            document.body.style.opacity = '1';
        });
    }
}

// ==========================================
// Number Counter Animation
// ==========================================
class NumberCounter {
    constructor() {
        this.counters = document.querySelectorAll('[data-count], .stat-number[data-target]');
        if (this.counters.length === 0) return;
        
        this.animated = new WeakSet();
        this.init();
    }
    
    init() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !this.animated.has(entry.target)) {
                    this.animateCounter(entry.target);
                    this.animated.add(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.5
        });
        
        this.counters.forEach(counter => observer.observe(counter));
    }
    
    animateCounter(element) {
        const targetStr = element.getAttribute('data-count') || element.getAttribute('data-target');
        const target = parseInt(targetStr);
        
        if (isNaN(target)) return;
        
        const duration = 2000; // 2 seconds
        const increment = target / (duration / 16); // 60fps
        let current = 0;
        
        const updateNumber = () => {
            current += increment;
            
            if (current < target) {
                element.textContent = Math.floor(current);
                requestAnimationFrame(updateNumber);
            } else {
                element.textContent = target;
            }
        };
        
        updateNumber();
    }
}

// ==========================================
// Debounce Utility for Performance
// ==========================================
function debounce(func, wait = 100) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ==========================================
// Window Resize Handler (Debounced)
// ==========================================
class ResizeHandler {
    constructor() {
        this.init();
    }
    
    init() {
        const handleResize = debounce(() => {
            // Re-calculate viewport-dependent animations
            const vh = window.innerHeight * 0.01;
            document.documentElement.style.setProperty('--vh', `${vh}px`);
        }, 150);
        
        window.addEventListener('resize', handleResize, { passive: true });
        handleResize(); // Initial call
    }
}

// ==========================================
// Performance Monitor (Development Only)
// ==========================================
class PerformanceMonitor {
    constructor() {
        // Only in development
        if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
            return;
        }
        
        this.init();
    }
    
    init() {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = window.performance.timing;
                const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
                const renderTime = perfData.domComplete - perfData.domLoading;
                
                console.log('═══════════════════════════════════════');
                console.log('📊 PERFORMANCE METRICS');
                console.log('═══════════════════════════════════════');
                console.log(`⏱️  Page Load: ${pageLoadTime}ms`);
                console.log(`🎨 Render Time: ${renderTime}ms`);
                console.log(`✓  Animations: ${prefersReducedMotion() ? 'Disabled (user pref)' : 'Enabled'}`);
                console.log('═══════════════════════════════════════');
            }, 0);
        });
    }
}

// ==========================================
// Initialize All Animation Systems
// ==========================================
function initializeAnimations() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }
}

function initAll() {
    // Initialize all animation systems
    new ScrollAnimations();
    new SmoothScroller();
    new ParallaxEffect();
    new PageLoader();
    new NumberCounter();
    new ResizeHandler();
    new PerformanceMonitor();
    
    console.log('✓ All animation systems initialized');
}

// Start initialization
initializeAnimations();

// ==========================================
// Export for module use (if needed)
// ==========================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ScrollAnimations,
        SmoothScroller,
        ParallaxEffect,
        NumberCounter
    };
}