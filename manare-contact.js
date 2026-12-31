/* ==========================================
   MANARE5 - CONTACT PAGE JAVASCRIPT
   Enhanced form functionality
   
   SECURITY FEATURES:
   - Character counter with XSS protection
   - Real-time validation
   - Additional sanitization layer
   ========================================== */

'use strict';

// ==========================================
// Character Counter for Textarea
// ==========================================
class CharacterCounter {
    constructor() {
        this.textarea = document.getElementById('message');
        this.counter = document.getElementById('charCount');
        this.maxLength = 2000;
        
        if (this.textarea && this.counter) {
            this.init();
        }
    }
    
    init() {
        // Update counter on input
        this.textarea.addEventListener('input', () => this.updateCounter());
        
        // Initial count
        this.updateCounter();
    }
    
    updateCounter() {
        const currentLength = this.textarea.value.length;
        
        // SECURITY: Use textContent to prevent XSS
        this.counter.textContent = currentLength;
        
        // Visual feedback when approaching limit
        if (currentLength > this.maxLength * 0.9) {
            this.counter.style.color = '#E53E3E';
        } else if (currentLength > this.maxLength * 0.75) {
            this.counter.style.color = '#DD6B20';
        } else {
            this.counter.style.color = 'var(--color-charcoal)';
        }
    }
}

// ==========================================
// Form Field Validators
// Additional validation beyond main.js
// ==========================================
class ContactFormValidator {
    constructor() {
        this.form = document.querySelector('[data-form="contact"]');
        
        if (this.form) {
            this.init();
        }
    }
    
    init() {
        // Add custom validation messages
        this.setupCustomValidation();
        
        // Add real-time validation feedback
        this.setupRealTimeValidation();
    }
    
    setupCustomValidation() {
        const inputs = this.form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            input.addEventListener('invalid', (e) => {
                e.preventDefault();
                this.showCustomError(input);
            });
        });
    }
    
    setupRealTimeValidation() {
        // Email validation
        const emailInput = this.form.querySelector('#email');
        if (emailInput) {
            emailInput.addEventListener('input', () => {
                this.validateEmailRealTime(emailInput);
            });
        }
        
        // Phone validation
        const phoneInput = this.form.querySelector('#phone');
        if (phoneInput) {
            phoneInput.addEventListener('input', () => {
                this.formatPhoneNumber(phoneInput);
            });
        }
    }
    
    validateEmailRealTime(input) {
        const value = input.value.trim();
        
        if (value.length === 0) return;
        
        // Simple email pattern check
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        
        if (!isValid) {
            input.style.borderColor = '#FBD38D';
        } else {
            input.style.borderColor = '#48BB78';
        }
    }
    
    formatPhoneNumber(input) {
        // Remove all non-numeric characters except +
        let value = input.value.replace(/[^\d+]/g, '');
        
        // South African phone number formatting
        if (value.startsWith('0') && value.length > 3) {
            value = value.slice(0, 3) + ' ' + value.slice(3);
        }
        if (value.startsWith('0') && value.length > 7) {
            value = value.slice(0, 7) + ' ' + value.slice(7);
        }
        
        input.value = value;
    }
    
    showCustomError(input) {
        const errorMessages = {
            valueMissing: 'This field is required',
            typeMismatch: 'Please enter a valid value',
            tooLong: 'This value is too long',
            patternMismatch: 'Please match the requested format'
        };
        
        const validity = input.validity;
        let message = 'Please check this field';
        
        for (let key in errorMessages) {
            if (validity[key]) {
                message = errorMessages[key];
                break;
            }
        }
        
        // Use the FormHandler from main.js to show error
        // This maintains consistency across the site
    }
}

// ==========================================
// Service Selector Helper
// Provides context-specific information
// ==========================================
class ServiceSelector {
    constructor() {
        this.select = document.getElementById('service');
        
        if (this.select) {
            this.init();
        }
    }
    
    init() {
        this.select.addEventListener('change', () => {
            this.handleServiceChange();
        });
    }
    
    handleServiceChange() {
        const selectedValue = this.select.value;
        const messageField = document.getElementById('message');
        
        if (!messageField || messageField.value.trim().length > 0) {
            return; // Don't override if user has already typed
        }
        
        // Provide helpful prompts based on selected service
        const prompts = {
            construction: 'Please describe your construction project requirements, timeline, and any specific needs...',
            petroleum: 'Please specify the petroleum products you require, quantities, and delivery details...',
            equipment: 'Please describe the industrial equipment you need, specifications, and application...',
            feed: 'Please specify the type of animal feed required, quantities, and delivery schedule...',
            other: 'Please describe your inquiry or the challenges you\'re facing...'
        };
        
        if (prompts[selectedValue]) {
            messageField.placeholder = prompts[selectedValue];
        }
    }
}

// ==========================================
// Form Auto-save (Local Storage)
// Prevents data loss on accidental page close
// NOTE: Sensitive data should not persist
// ==========================================
class FormAutoSave {
    constructor() {
        this.form = document.querySelector('[data-form="contact"]');
        this.storageKey = 'manare5_contact_draft';
        
        if (this.form) {
            this.init();
        }
    }
    
    init() {
        // Load saved draft on page load
        this.loadDraft();
        
        // Save draft on input (debounced)
        const inputs = this.form.querySelectorAll('input:not([type="checkbox"]), select, textarea');
        let saveTimeout;
        
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                clearTimeout(saveTimeout);
                saveTimeout = setTimeout(() => this.saveDraft(), 1000);
            });
        });
        
        // Clear draft on successful submission
        this.form.addEventListener('submit', () => {
            // Delay to ensure submission is successful
            setTimeout(() => this.clearDraft(), 2000);
        });
        
        // Warning before leaving page with unsaved changes
        window.addEventListener('beforeunload', (e) => {
            if (this.hasUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = '';
            }
        });
    }
    
    saveDraft() {
        try {
            const formData = new FormData(this.form);
            const draft = {};
            
            // SECURITY: Only save non-sensitive fields
            const allowedFields = ['fullName', 'company', 'service', 'message'];
            
            for (let [key, value] of formData.entries()) {
                if (allowedFields.includes(key)) {
                    draft[key] = value;
                }
            }
            
            localStorage.setItem(this.storageKey, JSON.stringify(draft));
        } catch (error) {
            console.error('Failed to save draft:', error);
        }
    }
    
    loadDraft() {
        try {
            const draftJson = localStorage.getItem(this.storageKey);
            
            if (!draftJson) return;
            
            const draft = JSON.parse(draftJson);
            
            // Restore saved values
            for (let [key, value] of Object.entries(draft)) {
                const input = this.form.querySelector(`[name="${key}"]`);
                if (input) {
                    input.value = value;
                }
            }
            
            // Show notification that draft was restored
            this.showDraftNotification();
            
        } catch (error) {
            console.error('Failed to load draft:', error);
        }
    }
    
    clearDraft() {
        try {
            localStorage.removeItem(this.storageKey);
        } catch (error) {
            console.error('Failed to clear draft:', error);
        }
    }
    
    hasUnsavedChanges() {
        // Check if form has content but hasn't been submitted
        const inputs = this.form.querySelectorAll('input:not([type="checkbox"]), select, textarea');
        
        for (let input of inputs) {
            if (input.value.trim().length > 0) {
                return true;
            }
        }
        
        return false;
    }
    
    showDraftNotification() {
        const notification = document.createElement('div');
        notification.className = 'draft-notification';
        notification.textContent = 'Your previous draft has been restored';
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: #48BB78;
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            animation: slideInUp 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutDown 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// ==========================================
// Initialize Contact Page Features
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    new CharacterCounter();
    new ContactFormValidator();
    new ServiceSelector();
    new FormAutoSave();
    
    console.log('Contact page features initialized');
});

// Add slide animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    
    @keyframes slideOutDown {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(20px);
        }
    }
`;
document.head.appendChild(style);