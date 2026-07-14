
const Validation = {

    isRequired(value) {
        return value.trim() !== "";
    },

    isValidEmail(email) {
        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        return emailRegex.test(email);
    },

    isValidPassword(password) {
        return password.length >= 6;
    },

    passwordsMatch(password, confirmPassword) {
        return password === confirmPassword;
    },

    showError(id, message) {
        const element = document.getElementById(id);

        if (element) {
            element.textContent = message;
        }
    },

    clearErrors() {

        const errors = document.querySelectorAll(".error-message");

        errors.forEach(error => {
            error.textContent = "";
        });

    }

};