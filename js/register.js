
const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", function (event) {

    event.preventDefault();

    Validation.clearErrors();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    let isValid = true;

    // Name Validation
    if (!Validation.isRequired(name)) {
        Validation.showError("nameError", "Name is required.");
        isValid = false;
    }

    // Email Validation
    if (!Validation.isRequired(email)) {
        Validation.showError("emailError", "Email is required.");
        isValid = false;
    } else if (!Validation.isValidEmail(email)) {
        Validation.showError("emailError", "Please enter a valid email address.");
        isValid = false;
    }

    // Password Validation
    if (!Validation.isValidPassword(password)) {
        Validation.showError(
            "passwordError",
            "Password must be at least 6 characters."
        );
        isValid = false;
    }

    // Confirm Password
    if (!Validation.passwordsMatch(password, confirmPassword)) {
        Validation.showError(
            "confirmPasswordError",
            "Passwords do not match."
        );
        isValid = false;
    }

    if (!isValid) {
        return;
    }

    // Check if email already exists
    const existingUser = Storage.findUserByEmail(email);

    if (existingUser) {
        Validation.showError(
            "emailError",
            "An account with this email already exists."
        );
        return;
    }

    // Create user
    const user = {
        id: crypto.randomUUID(),
        name,
        email,
        password,
        createdAt: new Date().toISOString()
    };

    Storage.addUser(user);

    alert("Account created successfully!");

    window.location.href = "index.html";

});