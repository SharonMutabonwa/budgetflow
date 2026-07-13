const form = document.getElementById("loginForm");

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    console.log("Login clicked");

    console.log({
        email,
        password
    });
});