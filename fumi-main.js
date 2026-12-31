/**
 * LIGWA ADVISORY SERVICES - MAIN JAVASCRIPT
 * Professional, performance-optimized interactions
 */

// ========== LOADING SCREEN ==========
/**
 * Handles the initial page load animation
 * Shows logo animation, then fades out loading screen
 */
window.addEventListener('load', () => {
    const loadingScreen = document.getElementById('loadingScreen');
    
    // Wait for logo animation to complete (2 seconds), then fade out
    setTimeout(() => {
        loadingScreen.classList.add('hidden');
        
        // Remove from DOM after fade completes
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 600);
    }, 2000);
});

// ========== NAVIGATION ==========
/**
 * Handles navigation scroll behavior and mobile menu
 */
const navbar = document.getElementById('navbar');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');
let lastScroll = 0;

// Navbar scroll effect - adds shadow and changes background on scroll
window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
});

// Mobile menu toggle
if (navToggle) {
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Prevent body scroll when menu is open
        document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });
}

// Close mobile menu when clicking a link
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target) && navMenu.classList.contains('active')) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
});

// ========== SMOOTH SCROLLING ==========
/**
 * Enables smooth scrolling for anchor links
 */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        
        // Only prevent default if it's a valid hash link
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            const target = document.querySelector(href);
            const offsetTop = target.offsetTop - 80; // Account for fixed navbar
            
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    });
});

// ========== ACTIVE NAV LINK ==========
/**
 * Updates active navigation link based on scroll position
 */
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const scrollPosition = window.pageYOffset + 150;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
        
        if (navLink && scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
            navLink.classList.add('active');
        }
    });
}

window.addEventListener('scroll', updateActiveNavLink);

// ========== RESIZE HANDLER ==========
/**
 * Handles window resize events
 * Resets mobile menu state on desktop
 */
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        if (window.innerWidth > 768) {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    }, 250);
});

// ========== PERFORMANCE OPTIMIZATIONS ==========
/**
 * Throttle function to limit event handler execution
 * @param {Function} func - Function to throttle
 * @param {number} wait - Wait time in milliseconds
 */
function throttle(func, wait) {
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

// Apply throttling to scroll events
window.addEventListener('scroll', throttle(() => {
    updateActiveNavLink();
}, 100));

// ========== CONSOLE MESSAGE ==========
/**
 * Professional console message
 */
console.log(
    '%cLigwa Advisory Services',
    'color: #8B4513; font-size: 24px; font-weight: bold; font-family: Georgia, serif;'
);
console.log(
    '%cProfessional Forensic & Advisory Excellence',
    'color: #4A90A4; font-size: 14px; font-family: sans-serif;'
);

// ========== PREVENT FOUC (Flash of Unstyled Content) ==========
document.documentElement.style.visibility = 'visible';