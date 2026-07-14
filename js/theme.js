
// =============================================
//  BudgetFlow — Theme Manager (Dark / Light)
// =============================================

const Theme = {

    DARK_CLASS: "dark",

    /**
     * Initialise the theme from the saved user preference.
     * Call this at the top of every page's script.
     */
    init() {
        const saved = Storage.getPref("theme", "light");
        this._apply(saved);
    },

    /**
     * Toggle between dark and light mode.
     */
    toggle() {
        const current = this.getCurrent();
        const next    = current === "dark" ? "light" : "dark";
        this._apply(next);
        Storage.savePref("theme", next);
        return next;
    },

    /**
     * Return the currently active theme name.
     */
    getCurrent() {
        return document.documentElement.dataset.theme || "light";
    },

    /**
     * Return true if dark mode is currently active.
     */
    isDark() {
        return this.getCurrent() === "dark";
    },

    // ── Private ──────────────────────────────────────────────────────

    _apply(theme) {
        document.documentElement.dataset.theme = theme;
    }

};

// Auto-initialise as soon as this script loads
// so there is no flash of the wrong theme.
Theme.init();
