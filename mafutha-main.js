/* =================================================================
   Mafutha Logistics & Transport - JavaScript (DSV-inspired polish)
   ================================================================= */

(function () {
  "use strict";

  // =================================================================
  // Helpers
  // =================================================================

  const header = document.getElementById("header");
  const utilityBar = document.querySelector(".utility-bar");

  function getFixedOffset() {
    const headerH = header ? header.offsetHeight : 0;
    const utilH = utilityBar ? utilityBar.offsetHeight : 0;
    return headerH + utilH;
  }

  // =================================================================
  // Mobile Navigation Toggle
  // =================================================================

  const mobileMenuToggle = document.querySelector(".mobile-menu-toggle");
  const navMobile = document.querySelector(".nav-mobile");
  const navMobileLinks = document.querySelectorAll(".nav-mobile a");

  if (mobileMenuToggle && navMobile) {
    mobileMenuToggle.addEventListener("click", function () {
      const isExpanded = this.getAttribute("aria-expanded") === "true";
      this.setAttribute("aria-expanded", String(!isExpanded));
      navMobile.classList.toggle("active");

      // Prevent body scroll when menu is open
      document.body.style.overflow = !isExpanded ? "hidden" : "";
    });

    // Close mobile menu when clicking a link
    navMobileLinks.forEach((link) => {
      link.addEventListener("click", function () {
        mobileMenuToggle.setAttribute("aria-expanded", "false");
        navMobile.classList.remove("active");
        document.body.style.overflow = "";
      });
    });

    // Close mobile menu on ESC key
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navMobile.classList.contains("active")) {
        mobileMenuToggle.setAttribute("aria-expanded", "false");
        navMobile.classList.remove("active");
        document.body.style.overflow = "";
        mobileMenuToggle.focus();
      }
    });
  }

  // =================================================================
  // Sticky Header on Scroll
  // =================================================================

  window.addEventListener("scroll", function () {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    if (header) {
      header.classList.toggle("scrolled", scrollTop > 50);
    }
  });

  // =================================================================
  // Smooth Scrolling for Anchor Links (accounts for Utility Bar + Header)
  // =================================================================

  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      const href = this.getAttribute("href");

      // Ignore links that are just "#"
      if (!href || href === "#" || href === "#!") {
        e.preventDefault();
        return;
      }

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();

      const fixedOffset = getFixedOffset();
      const targetPosition =
        target.getBoundingClientRect().top + window.pageYOffset - fixedOffset - 16;

      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });

      // Update URL without jumping
      history.pushState(null, "", href);

      // Set focus to target for accessibility
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });

  // =================================================================
  // Scroll Reveal Animation (IntersectionObserver)
  // =================================================================

  const observerOptions = {
    threshold: 0.12,
    rootMargin: "0px 0px -60px 0px",
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, observerOptions);

  const animatedElements = document.querySelectorAll(
    ".service-card, .value-card, .team-card, .gallery-item, .services-note, .contact-card"
  );

  animatedElements.forEach((el) => {
    el.classList.add("fade-in");
    observer.observe(el);
  });

  // =================================================================
  // Quote Form Validation and Submission (simulated)
  // =================================================================

  const quoteForm = document.getElementById("quoteForm");
  const formSuccess = document.getElementById("formSuccess");
  const resetFormBtn = document.getElementById("resetForm");

  if (quoteForm) {
    const formInputs = {
      name: quoteForm.querySelector("#name"),
      email: quoteForm.querySelector("#email"),
      phone: quoteForm.querySelector("#phone"),
      service: quoteForm.querySelector("#service"),
      pickup: quoteForm.querySelector("#pickup"),
    };

    Object.keys(formInputs).forEach((key) => {
      const input = formInputs[key];
      if (!input) return;

      input.addEventListener("blur", function () {
        validateField(key, input);
      });

      input.addEventListener("input", function () {
        const errorElement = document.getElementById(`${key}-error`);
        if (errorElement && errorElement.classList.contains("visible")) {
          input.classList.remove("error");
          errorElement.classList.remove("visible");
          errorElement.textContent = "";
        }
      });
    });

    quoteForm.addEventListener("submit", function (e) {
      e.preventDefault();

      let isValid = true;
      Object.keys(formInputs).forEach((key) => {
        const input = formInputs[key];
        if (input && !validateField(key, input)) isValid = false;
      });

      if (isValid) {
        console.log("Quote form submitted (simulated).");
        if (formSuccess) {
          formSuccess.classList.add("visible");
          formSuccess.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } else {
        const firstError = quoteForm.querySelector(".error");
        if (firstError) {
          firstError.scrollIntoView({ behavior: "smooth", block: "center" });
          firstError.focus();
        }
      }
    });

    if (resetFormBtn && formSuccess) {
      resetFormBtn.addEventListener("click", function () {
        formSuccess.classList.remove("visible");
        quoteForm.reset();

        Object.keys(formInputs).forEach((key) => {
          const input = formInputs[key];
          const errorElement = document.getElementById(`${key}-error`);
          if (input) input.classList.remove("error");
          if (errorElement) {
            errorElement.classList.remove("visible");
            errorElement.textContent = "";
          }
        });
      });
    }
  }

  function validateField(fieldName, input) {
    const value = String(input.value || "").trim();
    const errorElement = document.getElementById(`${fieldName}-error`);
    let errorMessage = "";

    if (!errorElement) return true;

    switch (fieldName) {
      case "name":
        if (!value) errorMessage = "Name is required";
        else if (value.length < 2) errorMessage = "Name must be at least 2 characters";
        break;

      case "email":
        if (!value) errorMessage = "Email is required";
        else if (!isValidEmail(value)) errorMessage = "Please enter a valid email address";
        break;

      case "phone":
        if (!value) errorMessage = "Phone number is required";
        else if (!isValidPhone(value)) errorMessage = "Please enter a valid phone number";
        break;

      case "service":
        if (!value) errorMessage = "Please select a service";
        break;

      case "pickup":
        if (!value) errorMessage = "Pickup location is required";
        break;
    }

    if (errorMessage) {
      input.classList.add("error");
      errorElement.textContent = errorMessage;
      errorElement.classList.add("visible");
      return false;
    }

    input.classList.remove("error");
    errorElement.classList.remove("visible");
    errorElement.textContent = "";
    return true;
  }

  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  function isValidPhone(phone) {
    const digitsOnly = phone.replace(/\D/g, "");
    return digitsOnly.length >= 10 && digitsOnly.length <= 15;
  }

  // =================================================================
  // Handle External Links
  // =================================================================

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    const rel = link.getAttribute("rel") || "";
    if (!rel.includes("noopener")) link.setAttribute("rel", (rel + " noopener").trim());
  });

  // =================================================================
  // Focus Trap for Mobile Menu (Accessibility)
  // =================================================================

  function trapFocus(element) {
    const focusableElements = element.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select'
    );
    if (!focusableElements.length) return;

    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    element.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    });
  }

  if (navMobile) trapFocus(navMobile);

  // =================================================================
  // Quote Form Handling
  // =================================================================

  // =================================================================
  // Current Year in Footer
  // =================================================================

  const yearElements = document.querySelectorAll(".current-year");
  const currentYear = new Date().getFullYear();
  yearElements.forEach((el) => (el.textContent = String(currentYear)));

  // =================================================================
  // Smooth Animations with Intersection Observer (GPU Optimized)
  // =================================================================

  // Configuration for animation observers
  const observerConfig = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
  };

  // Create intersection observer for animations
  const animationObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Add animation classes based on element type
        const element = entry.target;

        if (
          element.classList.contains("service-card") ||
          element.classList.contains("team-card") ||
          element.classList.contains("value-card")
        ) {
          element.style.opacity = "1";
          element.style.animation = "slideInUp 600ms ease-out";
        } else if (element.classList.contains("gallery-item")) {
          element.style.animation = "fadeIn 600ms ease-out";
        }

        // Stop observing once animated
        animationObserver.unobserve(element);
      }
    });
  }, observerConfig);

  // Observe elements that should animate on scroll
  const extraAnimatedElements = document.querySelectorAll(
    ".service-card, .team-card, .value-card, .gallery-item, .feature-card"
  );
  extraAnimatedElements.forEach((element) => {
    element.style.opacity = "0";
    element.style.willChange = "transform, opacity";
    animationObserver.observe(element);
  });

  // Animate hero and sections on page load
  const pageLoadElements = document.querySelectorAll(".hero, .section-title");
  pageLoadElements.forEach((element) => {
    element.style.animation = "fadeIn 800ms ease-out";
  });

  // Add parallax effect to hero section
  const heroSection = document.querySelector(".hero");
  const heroBackground = document.querySelector(".hero-background img");

  if (heroBackground) {
    window.addEventListener("scroll", function () {
      const scrollTop = window.pageYOffset;
      const heroElement = document.querySelector(".hero");
      const heroRect = heroElement.getBoundingClientRect();

      if (heroRect.bottom > 0) {
        const parallaxOffset = scrollTop * 0.5;
        heroBackground.style.transform = `translateY(${parallaxOffset}px)`;
      }
    });
  }

  // Add hover effect to feature cards
  const featureCards = document.querySelectorAll(".feature-card");
  featureCards.forEach((card) => {
    card.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-8px)";
    });
    card.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0)";
    });
  });

  // Scroll animation for stat items
  const statItems = document.querySelectorAll(".stat-animated");
  statItems.forEach((item) => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.animation = "bounce-in 800ms cubic-bezier(0.68, -0.55, 0.265, 1.55)";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    observer.observe(item);
  });
})();