
const Storage = {
    USERS_KEY: "budgetflow_users",
    SESSION_KEY: "budgetflow_session",

    getUsers() {
        const users = localStorage.getItem(this.USERS_KEY);
        return users ? JSON.parse(users) : [];
    },

    saveUsers(users) {
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    },

    addUser(user) {
        const users = this.getUsers();
        users.push(user);
        this.saveUsers(users);
    },

    findUserByEmail(email) {
        const users = this.getUsers();

        return users.find(
            user => user.email.toLowerCase() === email.toLowerCase()
        );
    },

    saveSession(session) {
        localStorage.setItem(
            this.SESSION_KEY,
            JSON.stringify(session)
        );
    },

    getSession() {
        const session = localStorage.getItem(this.SESSION_KEY);
        return session ? JSON.parse(session) : null;
    },

    clearSession() {
        localStorage.removeItem(this.SESSION_KEY);
    }
};
