const Auth = {

    login(email, password) {

        const user = Storage.findUserByEmail(email);

        if (!user) {
            return {
                success: false,
                message: "Account not found."
            };
        }

        if (user.password !== password) {
            return {
                success: false,
                message: "Incorrect password."
            };
        }

        Storage.saveSession({
            userId: user.id,
            email: user.email,
            name: user.name,
            loggedIn: true
        });

        return {
            success: true,
            user
        };
    },

    logout() {
        Storage.clearSession();
    },

    isAuthenticated() {
        const session = Storage.getSession();

        return session && session.loggedIn;
    },

    getCurrentUser() {
        return Storage.getSession();
    }

};