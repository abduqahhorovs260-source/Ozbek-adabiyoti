
const API = {
    books: "https://6b2f7487042ffe1cab2fbd75.mockapi.io/books",
    poets: "https://6b2f7487042ffe1cab2fbd75.mockapi.io/poets",
    categories: "https://6b2f7487042ffe1cab2fbd75.mockapi.io/categories"
};

const loginPage = document.querySelector("#loginPage");
const adminPanel = document.querySelector("#adminPanel");
const loginForm = document.querySelector("#loginForm");
const loginMessage = document.querySelector("#loginMessage");

const username = document.querySelector("#username");
const password = document.querySelector("#password");

const navButtons = document.querySelectorAll(".nav-button");
const pages = document.querySelectorAll(".content-page");
const pageTitle = document.querySelector("#pageTitle");

const logoutButton = document.querySelector("#logoutButton");

const titles = {
    dashboard: "Dashboard",
    books: "Kitoblar",
    poets: "Mualliflar",
    categories: "Kategoriyalar"
};

async function getData(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Ma'lumotlarni olishda xatolik");
    }

    return await response.json();
}

async function loadDashboard() {
    try {
        const [books, poets, categories] = await Promise.all([
            getData(API.books),
            getData(API.poets),
            getData(API.categories)
        ]);

        document.querySelector("#bookCount").textContent = books.length;
        document.querySelector("#poetCount").textContent = poets.length;
        document.querySelector("#categoryCount").textContent = categories.length;

    } catch (error) {
        console.error(error);
    }
}

function showAdmin() {
    loginPage.hidden = true;
    adminPanel.hidden = false;
    loadDashboard();
}

function showLogin() {
    loginPage.hidden = false;
    adminPanel.hidden = true;
}

loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const user = username.value.trim();
    const pass = password.value.trim();

    if (user === "admin" && pass === "12345") {
        sessionStorage.setItem("adminLogin", "true");
        loginMessage.textContent = "";
        showAdmin();
    } else {
        loginMessage.textContent = "Login yoki parol noto‘g‘ri!";
    }
});

navButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        const page = button.dataset.page;

        navButtons.forEach(function(item) {
            item.classList.remove("active");
        });

        button.classList.add("active");

        pages.forEach(function(item) {
            item.hidden = true;
        });

        document.querySelector(`#${page}Page`).hidden = false;
        pageTitle.textContent = titles[page];

        if (page === "dashboard") {
            loadDashboard();
        }
    });
});

logoutButton.addEventListener("click", function() {
    sessionStorage.removeItem("adminLogin");
    loginForm.reset();
    showLogin();
});

if (sessionStorage.getItem("adminLogin") === "true") {
    showAdmin();
} else {
    showLogin();
}
