
const Storage = {

    USERS_KEY:        "budgetflow_users",
    SESSION_KEY:      "budgetflow_session",
    TRANSACTIONS_KEY: "budgetflow_transactions",
    PREFS_KEY:        "budgetflow_prefs",

    // ── Generic helpers ──────────────────────────────────────────────

    get(key) {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    },

    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    // ── Users ────────────────────────────────────────────────────────

    getUsers() {
        return this.get(this.USERS_KEY) || [];
    },

    saveUsers(users) {
        this.set(this.USERS_KEY, users);
    },

    addUser(user) {
        const users = this.getUsers();
        users.push(user);
        this.saveUsers(users);
    },

    updateUser(updatedUser) {
        const users = this.getUsers().map(u =>
            u.id === updatedUser.id ? updatedUser : u
        );
        this.saveUsers(users);
    },

    findUserByEmail(email) {
        return this.getUsers().find(
            u => u.email.toLowerCase() === email.toLowerCase()
        );
    },

    findUserById(id) {
        return this.getUsers().find(u => u.id === id);
    },

    // ── Session ──────────────────────────────────────────────────────

    saveSession(session) {
        this.set(this.SESSION_KEY, session);
    },

    getSession() {
        return this.get(this.SESSION_KEY);
    },

    clearSession() {
        localStorage.removeItem(this.SESSION_KEY);
    },

    // ── Transactions ─────────────────────────────────────────────────

    getAllTransactions() {
        return this.get(this.TRANSACTIONS_KEY) || [];
    },

    getTransactions(userId) {
        return this.getAllTransactions().filter(
            t => t.userId === userId
        );
    },

    saveTransaction(transaction) {
        const all = this.getAllTransactions();
        all.push(transaction);
        this.set(this.TRANSACTIONS_KEY, all);
    },

    deleteTransaction(transactionId, userId) {
        const filtered = this.getAllTransactions().filter(
            t => !(t.id === transactionId && t.userId === userId)
        );
        this.set(this.TRANSACTIONS_KEY, filtered);
    },

    clearUserTransactions(userId) {
        const filtered = this.getAllTransactions().filter(
            t => t.userId !== userId
        );
        this.set(this.TRANSACTIONS_KEY, filtered);
    },


    // ── Budgets ──────────────────────────────────────────────────────

    getAllBudgets() {
        return this.get("budgetflow_budgets") || [];
    },

    getBudgets(userId) {
        return this.getAllBudgets().filter(b => b.userId === userId);
    },

    saveBudget(budget) {
        const all = this.getAllBudgets();
        all.push(budget);
        this.set("budgetflow_budgets", all);
    },

    updateBudget(updated) {
        const all = this.getAllBudgets().map(b =>
            b.id === updated.id ? updated : b
        );
        this.set("budgetflow_budgets", all);
    },

    deleteBudget(id, userId) {
        const filtered = this.getAllBudgets().filter(
            b => !(b.id === id && b.userId === userId)
        );
        this.set("budgetflow_budgets", filtered);
    },

    clearUserBudgets(userId) {
        const filtered = this.getAllBudgets().filter(b => b.userId !== userId);
        this.set("budgetflow_budgets", filtered);
    },

    // ── Goals ────────────────────────────────────────────────────────

    getAllGoals() {
        return this.get("budgetflow_goals") || [];
    },

    getGoals(userId) {
        return this.getAllGoals().filter(g => g.userId === userId);
    },

    saveGoal(goal) {
        const all = this.getAllGoals();
        all.push(goal);
        this.set("budgetflow_goals", all);
    },

    updateGoal(updated) {
        const all = this.getAllGoals().map(g =>
            g.id === updated.id ? updated : g
        );
        this.set("budgetflow_goals", all);
    },

    deleteGoal(id, userId) {
        const filtered = this.getAllGoals().filter(
            g => !(g.id === id && g.userId === userId)
        );
        this.set("budgetflow_goals", filtered);
    },

    clearUserGoals(userId) {
        const filtered = this.getAllGoals().filter(g => g.userId !== userId);
        this.set("budgetflow_goals", filtered);
    },

    // ── Preferences ──────────────────────────────────────────────────


    getPrefs() {
        return this.get(this.PREFS_KEY) || {};
    },

    savePref(key, value) {
        const prefs = this.getPrefs();
        prefs[key] = value;
        this.set(this.PREFS_KEY, prefs);
    },

    getPref(key, defaultValue = null) {
        return this.getPrefs()[key] ?? defaultValue;
    }

};
