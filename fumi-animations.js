/**
 * LIGWA ADVISORY SERVICES - SCROLL ANIMATIONS
 * Intersection Observer-based scroll reveal animations
 * Performance-optimized and accessible
 */

// ========== SCROLL REVEAL SETUP ==========
/**
 * Creates an Intersection Observer to trigger animations when elements enter viewport
 * Uses a threshold of 0.1 (10% visible) to trigger earlier for better UX
 */
const createScrollObserver = () => {
    const observerOptions = {
        root: null, // Use viewport as root
        rootMargin: '0px 0px -100px 0px', // Trigger 100px before element enters viewport
        threshold: 0.1 // Trigger when 10% of element is visible
    };
    
    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            // If element is intersecting (visible), reveal it
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                
                // Optional: Stop observing after reveal (one-time animation)
                // Uncomment the line below if you want animation to trigger only once
                // observer.unobserve(entry.target);
            } else {
                // Optional: Remove 'revealed' class when element leaves viewport
                // This makes the animation repeat when scrolling back up
                // Comment out if you want one-time animation only
                entry.target.classList.remove('revealed');
            }
        });
    }, observerOptions);
    
    return observer;
};

// ========== INITIALIZE SCROLL ANIMATIONS ==========
/**
 * Applies scroll reveal animations to all elements with .scroll-reveal class
 */
const initScrollAnimations = () => {
    const scrollObserver = createScrollObserver();
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    // Observe all elements that should animate on scroll
    revealElements.forEach(element => {
        scrollObserver.observe(element);
    });
};

// ========== STAT COUNTER ANIMATION ==========
/**
 * Animates numbers counting up when they become visible
 * Creates a smooth counting effect for statistics
 */
const animateStats = () => {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    const countUp = (element, target, duration = 2000) => {
        const start = 0;
        const increment = target / (duration / 16); // 60fps
        let current = start;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target + (element.textContent.includes('+') ? '+' : '') + 
                                    (element.textContent.includes('%') ? '%' : '');
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current) + (element.textContent.includes('+') ? '+' : '') + 
                                    (element.textContent.includes('%') ? '%' : '');
            }
        }, 16);
    };
    
    const statObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                const text = entry.target.textContent;
                const number = parseInt(text.replace(/\D/g, ''));
                
                entry.target.classList.add('counted');
                countUp(entry.target, number);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(stat => statObserver.observe(stat));
};

// ========== PARALLAX EFFECT (Subtle) ==========
/**
 * Creates a subtle parallax effect on scroll
 * Applied to hero background for depth
 */
const initParallax = () => {
    const parallaxElements = document.querySelectorAll('.hero-background');
    
    const handleParallax = () => {
        const scrolled = window.pageYOffset;
        
        parallaxElements.forEach(element => {
            const speed = 0.5; // Parallax speed (lower = slower)
            const yPos = -(scrolled * speed);
            element.style.transform = `translate3d(0, ${yPos}px, 0)`;
        });
    };
    
    // Only run parallax on devices that can handle it smoothly
    if (window.matchMedia('(min-width: 769px)').matches) {
        let ticking = false;
        
        window.addEventListener('scroll', () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    handleParallax();
                    ticking = false;
                });
                ticking = true;
            }
        });
    }
};

// ========== STAGGER ANIMATION FOR FEATURE ITEMS ==========
const initFeatureStagger = () => {
    const featureObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('revealed')) {
                // Add .revealed class to parent container
                entry.target.classList.add('revealed');
                
                // Optional: Also manually trigger each feature for backup
                const features = entry.target.querySelectorAll('.feature-item');
                features.forEach((feature, index) => {
                    setTimeout(() => {
                        feature.style.opacity = '1';
                        feature.style.transform = 'translateX(0)';
                    }, index * 100);
                });
            }
        });
    }, { threshold: 0.3 });
    
    const whyChooseContent = document.querySelector('.why-choose-content');
    if (whyChooseContent) {
        featureObserver.observe(whyChooseContent);
    }
};

// ========== SMOOTH BUTTON HOVER ==========
/**
 * Adds ripple effect to buttons on click
 */
const initButtonEffects = () => {
    const buttons = document.querySelectorAll('.btn');
    
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple');
            
            this.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
};

// ========== CHECK FOR REDUCED MOTION PREFERENCE ==========
/**
 * Respects user's motion preferences for accessibility
 * Disables animations if user prefers reduced motion
 */
const respectMotionPreference = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (prefersReducedMotion) {
        // Add class to body to override animations
        document.body.classList.add('reduce-motion');
        
        // Immediately reveal all scroll-reveal elements
        const revealElements = document.querySelectorAll('.scroll-reveal');
        revealElements.forEach(element => {
            element.classList.add('revealed');
        });
    }
};

// ========== INITIALIZE ALL ANIMATIONS ==========
/**
 * Main initialization function
 * Runs when DOM is fully loaded
 */
const initAnimations = () => {
    // Check motion preferences first
    respectMotionPreference();
    
    // Initialize scroll animations
    initScrollAnimations();
    
    // Initialize stat counter animations
    animateStats();
    
    // Initialize parallax effect (desktop only)
    initParallax();
    
    // Initialize feature stagger
    initFeatureStagger();
    
    // Initialize button effects
    initButtonEffects();
    
    console.log('%cAnimations initialized', 'color: #4A90A4; font-weight: bold;');
};

// ========== RUN ON DOM CONTENT LOADED ==========
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAnimations);
} else {
    // DOM is already loaded
    initAnimations();
}

// ========== EXPORT FOR DEBUGGING ==========
// Available in console for debugging: window.LigwaAnimations
window.LigwaAnimations = {
    init: initAnimations,
    createScrollObserver,
    animateStats,
    initParallax
};