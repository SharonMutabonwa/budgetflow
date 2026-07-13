

// If the user is already logged in,
// don't show the login page again.
if (Auth.isAuthenticated()) {
    window.location.href = "dashboard.html";
}

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const email = document
        .getElementById("email")
        .value
        .trim()
        .toLowerCase();

    const password = document
        .getElementById("password")
        .value;

    const result = Auth.login(email, password);

    if (!result.success) {
        alert(result.message);
        return;
    }

    window.location.href = "dashboard.html";

});