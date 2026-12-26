
if (localStorage.getItem("adminLogin") !== "true") {
    window.location.href = "login.html";
}

let homeLink = document.getElementById("homeLink");
let booksLink = document.getElementById("booksLink");
let authorsLink = document.getElementById("authorsLink");
let logout = document.getElementById("logout");

let dashboardPage = document.getElementById("dashboardPage");
let booksPage = document.getElementById("booksPage");
let authorsPage = document.getElementById("authorsPage");

function showPage(page) {
    dashboardPage.style.display = "none";
    booksPage.style.display = "none";
    authorsPage.style.display = "none";
    page.style.display = "block";
}

homeLink.addEventListener("click", function (e) {
    e.preventDefault();
    showPage(dashboardPage);
});

booksLink.addEventListener("click", function (e) {
    e.preventDefault();
    showPage(booksPage);
    showBooks();
});

authorsLink.addEventListener("click", function (e) {
    e.preventDefault();
    showPage(authorsPage);
    showAuthors();
});

logout.addEventListener("click", function () {
    localStorage.removeItem("adminLogin");
    window.location.href = "login.html";
});

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}

let bookForm = document.getElementById("bookForm");
let bookName = document.getElementById("bookName");
let bookAuthor = document.getElementById("bookAuthor");
let bookYear = document.getElementById("bookYear");
let bookList = document.getElementById("bookList");

let books = JSON.parse(localStorage.getItem("books")) || [];
let editId = null;

function showBooks() {
    bookList.innerHTML = "";

    books.forEach(function (book, index) {
        bookList.innerHTML += `
            <div class="card">
                <h3>${escapeHTML(book.name)}</h3>
                <p>Muallif: ${escapeHTML(book.author)}</p>
                <p>Yili: ${escapeHTML(book.year)}</p>
                <button onclick="editBook(${index})">Tahrirlash</button>
                <button onclick="deleteBook(${index})">O‘chirish</button>
            </div>
        `;
    });
}

bookForm.addEventListener("submit", function (e) {
    e.preventDefault();

    let book = {
        name: bookName.value.trim(),
        author: bookAuthor.value.trim(),
        year: bookYear.value.trim()
    };

    if (!book.name || !book.author || !book.year) {
        return;
    }

    if (editId === null) {
        books.push(book);
    } else {
        books[editId] = book;
        editId = null;
    }

    localStorage.setItem("books", JSON.stringify(books));

    bookForm.reset();
    showBooks();
});

function deleteBook(index) {
    books.splice(index, 1);
    localStorage.setItem("books", JSON.stringify(books));
    showBooks();
}

function editBook(index) {
    bookName.value = books[index].name;
    bookAuthor.value = books[index].author;
    bookYear.value = books[index].year;
    editId = index;
}

window.editBook = editBook;
window.deleteBook = deleteBook;

let authorForm = document.getElementById("authorForm");
let authorName = document.getElementById("authorName");
let authorYears = document.getElementById("authorYears");
let authorJob = document.getElementById("authorJob");
let authorList = document.getElementById("authorList");

let authors = JSON.parse(localStorage.getItem("authors")) || [];
let authorEditId = null;

function showAuthors() {
    authorList.innerHTML = "";

    authors.forEach(function (author, index) {
        authorList.innerHTML += `
            <div class="card">
                <h3>${escapeHTML(author.name)}</h3>
                <p>${escapeHTML(author.years)}</p>
                <p>${escapeHTML(author.job)}</p>
                <button onclick="editAuthor(${index})">Tahrirlash</button>
                <button onclick="deleteAuthor(${index})">O‘chirish</button>
            </div>
        `;
    });
}

authorForm.addEventListener("submit", function (e) {
    e.preventDefault();

    let author = {
        name: authorName.value.trim(),
        years: authorYears.value.trim(),
        job: authorJob.value.trim()
    };

    if (!author.name || !author.years || !author.job) {
        return;
    }

    if (authorEditId === null) {
        authors.push(author);
    } else {
        authors[authorEditId] = author;
        authorEditId = null;
    }

    localStorage.setItem("authors", JSON.stringify(authors));

    authorForm.reset();
    showAuthors();
});

function deleteAuthor(index) {
    authors.splice(index, 1);
    localStorage.setItem("authors", JSON.stringify(authors));
    showAuthors();
}

function editAuthor(index) {
    authorName.value = authors[index].name;
    authorYears.value = authors[index].years;
    authorJob.value = authors[index].job;
    authorEditId = index;
}

window.editAuthor = editAuthor;
window.deleteAuthor = deleteAuthor;

showBooks();
showAuthors();
