let loginForm = document.getElementById("loginForm");
let username = document.getElementById("username");
let password = document.getElementById("password");
let error = document.getElementById("error");

loginForm.addEventListener("submit", function(e) {
    e.preventDefault();

    if (username.value === "admin" && password.value === "12345") {
        localStorage.setItem("adminLogin", "true");
        window.location.href = "../page/dashboard.html";
    } else {
        error.textContent = "Login yoki parol noto‘g‘ri!";
    }
});
