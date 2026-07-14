
// =============================================
//  BudgetFlow — Shared Utilities
// =============================================

const Utils = {

    /**
     * Format a number as a currency string.
     * e.g. 1234.5 → "$1,234.50"
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat("en-US", {
            style:    "currency",
            currency: "USD"
        }).format(amount);
    },

    /**
     * Format an ISO date string to a human-readable date.
     * e.g. "2026-07-14" → "Jul 14, 2026"
     */
    formatDate(isoString) {
        const date = new Date(isoString);

        return date.toLocaleDateString("en-US", {
            year:  "numeric",
            month: "short",
            day:   "numeric"
        });
    },

    /**
     * Generate a unique ID using the Web Crypto API.
     */
    generateId() {
        return crypto.randomUUID();
    },

    /**
     * Capitalise the first letter of a string.
     * e.g. "income" → "Income"
     */
    capitalize(str) {
        if (!str) return "";
        return str.charAt(0).toUpperCase() + str.slice(1);
    },

    /**
     * Clamp a number between a min and max value.
     */
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    /**
     * Debounce a function — only call it after `delay` ms of silence.
     * Useful for search/filter inputs.
     */
    debounce(fn, delay = 300) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    },

    /**
     * Show a short-lived toast notification in the top-right corner.
     * @param {string} message
     * @param {"success"|"error"|"info"} type
     */
    showToast(message, type = "success") {

        // Remove any existing toast first
        const existing = document.querySelector(".toast");
        if (existing) existing.remove();

        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        toast.textContent = message;

        document.body.appendChild(toast);

        // Trigger enter animation
        requestAnimationFrame(() => {
            requestAnimationFrame(() => toast.classList.add("toast-show"));
        });

        // Auto-remove after 3 s
        setTimeout(() => {
            toast.classList.remove("toast-show");
            toast.addEventListener("transitionend", () => toast.remove());
        }, 3000);
    }

};
