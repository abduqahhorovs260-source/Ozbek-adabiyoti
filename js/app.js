
import { poets, books as defaultBooks, categories } from "./page/data.js";
import { getPoetInfo, getBookInfo } from "./page/api.js";


let adminBooks = JSON.parse(localStorage.getItem("books")) || [];

let books = [
    ...defaultBooks,
    ...adminBooks.map((book, index) => ({
        id: 1000 + index,
        title: book.name,
        author: book.author,
        year: book.year,
        genre: "Roman",
        description: "Admin tomonidan qo‘shilgan kitob.",
        excerpt: "Ushbu kitob haqida ma’lumot tez orada qo‘shiladi."
    }))
];

const app = document.querySelector("#app");
const page = document.body.dataset.page;

let language = localStorage.getItem("adabiy-language") || "uz";
let theme = localStorage.getItem("adabiy-theme") || "light";
let searchValue = "";
let activeCategory = "";

const translations = {
    "Adabiy Meros": "Адабий Мерос",
    "Bosh sahifa": "Бош саҳифа",
    "Adiblar": "Адиблар",
    "Asarlar": "Асарлар",
    "Loyiha haqida": "Лойиҳа ҳақида",
    "Bog‘lanish": "Боғланиш",
    "Barcha adiblar": "Барча адиблар",
    "Barcha asarlar": "Барча асарлар",
    "Batafsil": "Батафсил",
    "Asarni o‘qish": "Асарни ўқиш",
    "Adiblarni qidiring...": "Адибларни қидиринг...",
    "Asarlarni qidiring...": "Асарларни қидиринг...",
    "Mashhur adiblar": "Машҳур адиблар",
    "Mashhur asarlar": "Машҳур асарлар",
    "Biz haqimizda": "Биз ҳақимизда",
    "Biz bilan bog‘laning": "Биз билан боғланинг",
    "Ismingiz": "Исмингиз",
    "Elektron pochta": "Электрон почта",
    "Xabaringiz": "Хабарингиз",
    "Xabar yuborish": "Хабар юбориш",
    "Yuborildi": "Юборилди",
    "Asarlar topilmadi": "Асарлар топилмади",
    "Adiblar topilmadi": "Адиблар топилмади",
    "Ma’lumot topilmadi": "Маълумот топилмади",
    "Asosiy sahifaga qaytish": "Асосий саҳифага қайтиш",
    "Muallif": "Муаллиф",
    "Yili": "Йили",
    "Janr": "Жанр",
    "Hayoti va ijodi": "Ҳаёти ва ижоди",
    "Ijod namunalari": "Ижод намуналари",
    "Barcha huquqlar himoyalangan.": "Барча ҳуқуқлар ҳимояланган.",
    "Adabiyot — millat xotirasi.": "Адабиёт — миллат хотираси.",
    "Kategoriyalar": "Категориялар",
    "Kitob haqida": "Китоб ҳақида",
    "Asardan parcha": "Асардан парча",
    "Davomini o‘qish": "Давомини ўқиш",
    "Qidiruv natijalari": "Қидирув натижалари",
    "Bizning maqsadimiz": "Бизнинг мақсадимиз",
    "Manzil": "Манзил",
    "Telefon": "Телефон",
    "Email": "Электрон почта",
    "Ijtimoiy tarmoqlar": "Ижтимоий тармоқлар",
    "Barchasi": "Барчаси",
    "O‘zbek adabiyoti xazinasi": "Ўзбек адабиёти хазинаси",
    "Adabiyot namoyandalari": "Адабиёт намояндалари",
    "Mutolaa uchun": "Мутолаа учун",
    "Asarlarni ko‘rish": "Асарларни кўриш",
    "Adiblar bilan tanishish": "Адиблар билан танишиш",
    "Adabiy meros": "Адабий мерос",
    "Adabiyot namoyandasi": "Адабиёт намояндаси",
    "Mashhur asarlari": "Машҳур асарлари",
    "Aloqa": "Алоқа",
    "Aloqa ma’lumotlari": "Алоқа маълумотлари",
    "Siz bilan muloqot qilishdan mamnunmiz": "Сиз билан мулоқот қилишдан мамнунмиз",
    "Ma’lumot yuklanmoqda...": "Маълумот юкланмоқда...",
    "Bu demo shakl, xabar serverga yuborilmadi.": "Бу демо шакл, хабар серверга юборилмади.",
    "Elektron o‘qish": "Электрон ўқиш",
    "Muallif haqida": "Муаллиф ҳақида"
};

function toCyrillic(value) {
    const map = {
        "Sh": "Ш", "sh": "ш",
        "Ch": "Ч", "ch": "ч",
        "O‘": "Ў", "o‘": "ў",
        "G‘": "Ғ", "g‘": "ғ",
        "Yo": "Ё", "yo": "ё",
        "Yu": "Ю", "yu": "ю",
        "Ya": "Я", "ya": "я",
        "Ye": "Е", "ye": "е",
        "A": "А", "a": "а",
        "B": "Б", "b": "б",
        "D": "Д", "d": "д",
        "E": "Е", "e": "е",
        "F": "Ф", "f": "ф",
        "G": "Г", "g": "г",
        "H": "Ҳ", "h": "ҳ",
        "I": "И", "i": "и",
        "J": "Ж", "j": "ж",
        "K": "К", "k": "к",
        "L": "Л", "l": "л",
        "M": "М", "m": "м",
        "N": "Н", "n": "н",
        "O": "О", "o": "о",
        "P": "П", "p": "п",
        "Q": "Қ", "q": "қ",
        "R": "Р", "r": "р",
        "S": "С", "s": "с",
        "T": "Т", "t": "т",
        "U": "У", "u": "у",
        "V": "В", "v": "в",
        "X": "Х", "x": "х",
        "Y": "Й", "y": "й",
        "Z": "З", "z": "з"
    };

    return value.replace(
        /Sh|sh|Ch|ch|O‘|o‘|G‘|g‘|Yo|yo|Yu|yu|Ya|ya|Ye|ye|[A-Za-z]/g,
        char => map[char] || char
    );
}

function toLatin(value) {
    const map = {
        "Ш": "Sh", "ш": "sh",
        "Ч": "Ch", "ч": "ch",
        "Ў": "O‘", "ў": "o‘",
        "Ғ": "G‘", "ғ": "g‘",
        "Ё": "Yo", "ё": "yo",
        "Ю": "Yu", "ю": "yu",
        "Я": "Ya", "я": "ya",
        "Е": "E", "е": "e",
        "А": "A", "а": "a",
        "Б": "B", "б": "b",
        "Д": "D", "д": "d",
        "Ф": "F", "ф": "f",
        "Г": "G", "г": "g",
        "Ҳ": "H", "ҳ": "h",
        "И": "I", "и": "i",
        "Ж": "J", "ж": "j",
        "К": "K", "к": "k",
        "Л": "L", "л": "l",
        "М": "M", "м": "m",
        "Н": "N", "н": "n",
        "О": "O", "о": "o",
        "П": "P", "п": "p",
        "Қ": "Q", "қ": "q",
        "Р": "R", "р": "r",
        "С": "S", "с": "s",
        "Т": "T", "т": "t",
        "У": "U", "у": "u",
        "В": "V", "в": "v",
        "Х": "X", "х": "x",
        "Й": "Y", "й": "y",
        "З": "Z", "з": "z",
        "Ъ": "'", "ъ": "'",
        "Ь": "", "ь": ""
    };

    return value.replace(
        /[ШшЧчЎўҒғЁёЮюЯяЕеАаБбДдФфГгҲҳИиЖжКкЛлМмНнОоПпҚқРрСсТтУуВвХхЙйЗзЪъЬь]/g,
        char => map[char] ?? char
    );
}

function t(value) {
    if (typeof value !== "string") return value;

    if (language === "uz-cyrl") {
        return translations[value] || toCyrillic(value);
    }

    return value;
}

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function safeImage(image, fallback = "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700") {
    return image || fallback;
}

function bookLetter(book) {
    const letter = book.title.trim().charAt(0).toUpperCase();

    return `
        <div class="book-letter-cover">
            <span class="book-letter">${escapeHTML(letter)}</span>
        </div>
    `;
}

function header() {
    const links = [
        ["index.html", "Bosh sahifa", "home"],
        ["poets.html", "Adiblar", "poets"],
        ["books.html", "Asarlar", "books"],
        ["about.html", "Loyiha haqida", "about"],
        ["contact.html", "Bog‘lanish", "contact"]
    ];

    return `
        <header class="site-header">
            <div class="container header-inner">
                <a href="index.html" class="brand">
                    <span class="brand-mark">A</span>
                    <span>${t("Adabiy Meros")}<small>O‘zbek adabiyoti xazinasi</small></span>
                </a>

                <button class="mobile-menu-button" id="mobile-menu-button" aria-label="Menyu">
                    <span></span><span></span><span></span>
                </button>

                <nav class="main-nav" id="main-nav">
                    ${links.map(([url, label, key]) => `
                        <a href="${url}" class="${page === key ? "active" : ""}">${t(label)}</a>
                    `).join("")}

                    <div class="nav-actions">
                        <button class="icon-button" id="theme-button" aria-label="Rang rejimi">
                            ${theme === "dark" ? "☀️" : "🌙"}
                        </button>
                        <button class="language-button" id="language-button">
                            ${language === "uz" ? "КИР" : "LOT"}
                        </button>
                    </div>
                </nav>
            </div>
        </header>
    `;
}

function footer() {
    return `
        <footer class="site-footer">
            <div class="container footer-inner">
                <a href="index.html" class="brand footer-brand">
                    <span class="brand-mark">A</span>
                    <span>${t("Adabiy Meros")}<small>O‘zbek adabiyoti xazinasi</small></span>
                </a>

                <p>${t("Adabiyot — millat xotirasi.")}</p>

                <span>© ${new Date().getFullYear()} ${t("Barcha huquqlar himoyalangan.")}</span>
            </div>
        </footer>
    `;
}

function pageHeading(eyebrow, title, description) {
    return `
        <section class="page-heading">
            <div class="container">
                <span class="eyebrow">${t(eyebrow)}</span>
                <h1>${t(title)}</h1>
                <p>${t(description)}</p>
            </div>
        </section>
    `;
}

function poetCard(poet) {
    return `
        <a class="poet-card" href="profile.html?id=${poet.id}">
            <div class="poet-image-wrap">
                <img
                    src="${safeImage(poet.image)}"
                    alt="${escapeHTML(t(poet.name))}"
                    loading="lazy"
                    onerror="this.src='https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700'"
                >
            </div>

            <div class="poet-card-content">
                <span class="card-meta">${escapeHTML(t(poet.years))}</span>
                <h3>${escapeHTML(t(poet.name))}</h3>
                <p>${escapeHTML(t(poet.profession))}</p>
                <span class="text-link">${t("Batafsil")} <span>→</span></span>
            </div>
        </a>
    `;
}

function bookCard(book) {
    return `
        <a class="book-card" href="story.html?id=${book.id}">
            <div class="book-cover-wrap">
                ${bookLetter(book)}
            </div>

            <div class="book-card-content">
                <span class="card-meta">${escapeHTML(t(book.genre))}</span>
                <h3>${escapeHTML(t(book.title))}</h3>
                <p>${escapeHTML(t(book.author))}</p>
                <span class="text-link">${t("Batafsil")} <span>→</span></span>
            </div>
        </a>
    `;
}

function homePage() {
    return `
        <main>
            <section class="hero">
                <div class="container hero-grid">
                    <div class="hero-content">
                        <span class="eyebrow">${t("O‘zbek adabiyoti xazinasi")}</span>

                        <h1>${t("Buyuk adiblar merosi bilan tanishing")}</h1>

                        <p>${t("O‘zbek adabiyotining bebaho asarlari, mashhur ijodkorlari va boy tarixini bir joyda kashf eting.")}</p>

                        <div class="hero-actions">
                            <a href="books.html" class="button button-primary">
                                ${t("Asarlarni ko‘rish")} <span>→</span>
                            </a>

                            <a href="poets.html" class="button button-outline">
                                ${t("Adiblar bilan tanishish")}
                            </a>
                        </div>

                        <div class="hero-stats">
                            <div>
                                <strong>${poets.length.toString().padStart(2, "0")}+</strong>
                                <span>${t("Adiblar")}</span>
                            </div>

                            <div>
                                <strong>${books.length.toString().padStart(2, "0")}+</strong>
                                <span>${t("Asarlar")}</span>
                            </div>

                            <div>
                                <strong>100%</strong>
                                <span>${t("Adabiy meros")}</span>
                            </div>
                        </div>
                    </div>

                    <div class="hero-visual">
                        <div class="hero-image-main">
                            <img
                                src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1000"
                                alt="Kitoblar bilan to‘la kutubxona"
                            >
                        </div>

                        <div class="hero-note">
                            <span>✦</span>
                            <p>${t("Har bir kitob — yangi olam eshigi.")}</p>
                        </div>
                    </div>
                </div>
            </section>

            <section class="section">
                <div class="container">
                    <div class="section-heading">
                        <div>
                            <span class="eyebrow">${t("Adabiyot namoyandalari")}</span>
                            <h2>${t("Mashhur adiblar")}</h2>
                        </div>

                        <a class="text-link" href="poets.html">
                            ${t("Barcha adiblar")} →
                        </a>
                    </div>

                    <div class="poet-grid">
                        ${poets.slice(0, 4).map(poetCard).join("")}
                    </div>
                </div>
            </section>

            <section class="section section-soft">
                <div class="container">
                    <div class="section-heading">
                        <div>
                            <span class="eyebrow">${t("Mutolaa uchun")}</span>
                            <h2>${t("Mashhur asarlar")}</h2>
                        </div>

                        <a class="text-link" href="books.html">
                            ${t("Barcha asarlar")} →
                        </a>
                    </div>

                    <div class="book-grid">
                        ${books.slice(0, 4).map(bookCard).join("")}
                    </div>
                </div>
            </section>

            <section class="quote-section">
                <div class="container quote-inner">
                    <span class="quote-mark">“</span>
                    <blockquote>${t("Kitob — inson tafakkurining qanotidir.")}</blockquote>
                    <p>${t("Adabiy Meros")}</p>
                </div>
            </section>
        </main>
    `;
}

function poetsPage() {
    const filtered = poets.filter(poet =>
        `${poet.name} ${poet.profession}`.toLowerCase().includes(searchValue.toLowerCase())
    );

    return `
        <main>
            ${pageHeading(
                "Adabiyot namoyandalari",
                "O‘zbek adiblari",
                "Milliy adabiyotimiz rivojiga hissa qo‘shgan buyuk ijodkorlar bilan tanishing."
            )}

            <section class="section">
                <div class="container">
                    <div class="search-bar">
                        <span>⌕</span>
                        <input
                            id="search-input"
                            type="search"
                            placeholder="${t("Adiblarni qidiring...")}"
                            value="${escapeHTML(searchValue)}"
                        >
                    </div>

                    <div class="poet-grid" id="poet-results">
                        ${filtered.length
                            ? filtered.map(poetCard).join("")
                            : `<p class="empty-state">${t("Adiblar topilmadi")}</p>`
                        }
                    </div>
                </div>
            </section>
        </main>
    `;
}

function booksPage() {
    const filtered = books.filter(book =>
        `${book.title} ${book.author} ${book.genre}`.toLowerCase().includes(searchValue.toLowerCase()) &&
        (!activeCategory || book.genre === activeCategory)
    );

    return `
        <main>
            ${pageHeading(
                "Mutolaa olami",
                "Adabiy asarlar",
                "O‘zbek adabiyotining mashhur romanlari, dostonlari va she’riy merosi."
            )}

            <section class="section">
                <div class="container">
                    <div class="search-bar">
                        <span>⌕</span>
                        <input
                            id="search-input"
                            type="search"
                            placeholder="${t("Asarlarni qidiring...")}"
                            value="${escapeHTML(searchValue)}"
                        >
                    </div>

                    <div class="category-filters">
                        <button
                            class="filter-button ${!activeCategory ? "selected" : ""}"
                            data-category=""
                        >
                            ${t("Barchasi")}
                        </button>

                        ${categories.map(category => `
                            <button
                                class="filter-button ${activeCategory === category.name ? "selected" : ""}"
                                data-category="${escapeHTML(category.name)}"
                            >
                                ${escapeHTML(t(category.name))}
                            </button>
                        `).join("")}
                    </div>

                    <div class="book-grid" id="book-results">
                        ${filtered.length
                            ? filtered.map(bookCard).join("")
                            : `<p class="empty-state">${t("Asarlar topilmadi")}</p>`
                        }
                    </div>
                </div>
            </section>
        </main>
    `;
}

async function poetDetailPage() {
    const id = Number(new URLSearchParams(location.search).get("id"));
    const poet = poets.find(item => item.id === id);

    if (!poet) {
        return `
            <main class="section">
                <div class="container empty-state">
                    ${t("Ma’lumot topilmadi")}
                    <a href="poets.html">${t("Asosiy sahifaga qaytish")}</a>
                </div>
            </main>
        `;
    }

    const works = books.filter(book => book.author === poet.name);
    const apiInfo = await getPoetInfo(poet.name).catch(() => null);

    const description = apiInfo?.description || poet.description;

    return `
        <main>
            <section class="profile-section">
                <div class="container">
                    <a href="poets.html" class="back-link">
                        ← ${t("Barcha adiblar")}
                    </a>

                    <div class="profile-layout">
                        <div class="profile-image">
                            <img
                                src="${safeImage(poet.image)}"
                                alt="${escapeHTML(t(poet.name))}"
                                onerror="this.src='https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700'"
                            >
                        </div>

                        <div class="profile-info">
                            <span class="eyebrow">${t("Adabiyot namoyandasi")}</span>
                            <h1>${escapeHTML(t(poet.name))}</h1>
                            <p class="profile-years">${escapeHTML(t(poet.years))}</p>
                            <p class="profile-profession">${escapeHTML(t(poet.profession))}</p>
                            <div class="profile-description">
                                ${escapeHTML(t(description))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="section">
                <div class="container">
                    <div class="section-heading">
                        <div>
                            <span class="eyebrow">${t("Ijod namunalari")}</span>
                            <h2>${t("Mashhur asarlari")}</h2>
                        </div>
                    </div>

                    <div class="book-grid">
                        ${works.length
                            ? works.map(bookCard).join("")
                            : `<p class="empty-state">${t("Ma’lumot topilmadi")}</p>`
                        }
                    </div>
                </div>
            </section>
        </main>
    `;
}

async function bookDetailPage() {
    const id = Number(new URLSearchParams(location.search).get("id"));
    const book = books.find(item => item.id === id);

    if (!book) {
        return `
            <main class="section">
                <div class="container empty-state">
                    ${t("Ma’lumot topilmadi")}
                    <a href="books.html">${t("Asosiy sahifaga qaytish")}</a>
                </div>
            </main>
        `;
    }

    const apiInfo = await getBookInfo(book.title, book.author).catch(() => null);
    const description = apiInfo?.description || book.description;
    const poet = poets.find(item => item.name === book.author);

    const readingUrl = `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(book.title + " " + book.author)}`;

    return `
        <main>
            <section class="book-detail-section">
                <div class="container">
                    <a href="books.html" class="back-link">
                        ← ${t("Barcha asarlar")}
                    </a>

                    <div class="book-detail-layout">
                        <div class="detail-book-cover">
                            ${bookLetter(book)}
                        </div>

                        <div class="book-detail-info">
                            <span class="eyebrow">${escapeHTML(t(book.genre))}</span>

                            <h1>${escapeHTML(t(book.title))}</h1>

                            <p class="book-author">
                                ${t("Muallif")}: ${escapeHTML(t(book.author))}
                            </p>

                            <div class="book-facts">
                                <div>
                                    <span>${t("Yili")}</span>
                                    <strong>${escapeHTML(t(book.year))}</strong>
                                </div>

                                <div>
                                    <span>${t("Janr")}</span>
                                    <strong>${escapeHTML(t(book.genre))}</strong>
                                </div>
                            </div>

                            <h2>${t("Kitob haqida")}</h2>

                            <p>${escapeHTML(t(description))}</p>

                            <div class="detail-actions">
                                ${poet ? `
                                    <a href="profile.html?id=${poet.id}" class="button button-outline">
                                        ${t("Muallif haqida")}
                                    </a>
                                ` : ""}

                                <a
                                    href="${readingUrl}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="button button-primary"
                                >
                                    📖 ${t("Elektron o‘qish")} ↗
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="section section-soft">
                <div class="container reading-container">
                    <span class="eyebrow">${t("Asardan parcha")}</span>

                    <h2>${escapeHTML(t(book.title))}</h2>

                    <p class="reading-text">
                        ${escapeHTML(t(book.excerpt))}
                    </p>

                    <p class="reading-note">
                        ${t("Bu sahifada asar haqida qisqacha ma’lumot va tanlangan parcha berilgan. To‘liq matn uchun qonuniy elektron manbadan foydalaning.")}
                    </p>

                    <a
                        href="${readingUrl}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="button button-primary"
                    >
                        📖 ${t("Elektron o‘qish")} ↗
                    </a>
                </div>
            </section>
        </main>
    `;
}

function aboutPage() {
    return `
        <main>
            ${pageHeading(
                "Biz haqimizda",
                "Adabiy Meros loyihasi",
                "Milliy adabiyotimizni keng targ‘ib qilish va kitobxonlik madaniyatini rivojlantirish uchun yaratilgan elektron makon."
            )}

            <section class="section">
                <div class="container about-layout">
                    <div class="about-image">
                        <img
                            src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1000"
                            alt="Kutubxona"
                        >
                    </div>

                    <div class="about-content">
                        <span class="eyebrow">${t("Bizning maqsadimiz")}</span>

                        <h2>${t("Adabiy merosni kelajak avlodga yetkazish")}</h2>

                        <p>
                            ${t("Adabiy Meros — o‘zbek adabiyotining mashhur namoyandalari, ularning hayoti va ijodi hamda asarlari haqida ma’lumot beruvchi elektron loyiha.")}
                        </p>

                        <p>
                            ${t("Loyiha orqali foydalanuvchilar adiblar haqida ma’lumot olishi, asarlarni izlab topishi va milliy adabiyotimiz bilan yaqindan tanishishi mumkin.")}
                        </p>

                        <a href="books.html" class="button button-primary">
                            ${t("Asarlarni ko‘rish")} →
                        </a>
                    </div>
                </div>
            </section>
        </main>
    `;
}

function contactPage() {
    return `
        <main>
            ${pageHeading(
                "Aloqa",
                "Biz bilan bog‘laning",
                "Savol, taklif yoki fikrlaringizni bizga yuboring."
            )}

            <section class="section">
                <div class="container contact-layout">
                    <div class="contact-information">
                        <span class="eyebrow">${t("Aloqa ma’lumotlari")}</span>

                        <h2>${t("Siz bilan muloqot qilishdan mamnunmiz")}</h2>

                        <div class="contact-item">
                            <span class="contact-icon">🌍</span>
                            <div>
                                <strong>${t("Manzil")}</strong>
                                <p>${t("Toshkent viloyati, Qibray tumani")}</p>
                            </div>
                        </div>

                        <div class="contact-item">
                            <span class="contact-icon">✉️</span>
                            <div>
                                <strong>${t("Elektron pochta")}</strong>
                                <a href="mailto:abduqahhorovs260@gmail.com">
                                    <p>abduqahhorovs260@gmail.com</p>
                                </a>
                            </div>
                        </div>

                        <div class="contact-item">
                            <span class="contact-icon">📶</span>
                            <div>
                                <strong>${t("Ijtimoiy tarmoqlar")}</strong>
                                <p>Telegram · Instagram</p>
                            </div>
                        </div>
                    </div>

                    <form class="contact-form" id="contact-form">
                        <label>
                            ${t("Ismingiz")}
                            <input
                                type="text"
                                name="name"
                                placeholder="${t("Ismingiz")}"
                                required
                            >
                        </label>

                        <label>
                            ${t("Elektron pochta")}
                            <input
                                type="email"
                                name="email"
                                placeholder="example@email.com"
                                required
                            >
                        </label>

                        <label>
                            ${t("Xabaringiz")}
                            <textarea
                                name="message"
                                rows="6"
                                placeholder="${t("Xabaringiz")}"
                                required
                            ></textarea>
                        </label>

                        <button type="submit" class="button button-primary">
                            ${t("Xabar yuborish")} →
                        </button>

                        <p class="form-message" id="form-message"></p>
                    </form>
                </div>
            </section>
        </main>
    `;
}

async function render() {
    document.documentElement.lang = language === "uz" ? "uz" : "uz-Cyrl";
    document.body.dataset.theme = theme;

    let content = "";

    if (page === "home") content = homePage();
    if (page === "poets") content = poetsPage();
    if (page === "books") content = booksPage();
    if (page === "poet-detail") content = await poetDetailPage();
    if (page === "book-detail") content = await bookDetailPage();
    if (page === "about") content = aboutPage();
    if (page === "contact") content = contactPage();

    app.innerHTML = header() + content + footer();

    bindEvents();
}

function bindEvents() {
    document.querySelector("#theme-button")?.addEventListener("click", () => {
        theme = theme === "light" ? "dark" : "light";

        localStorage.setItem("adabiy-theme", theme);
        document.body.dataset.theme = theme;

        render();
    });

    document.querySelector("#language-button")?.addEventListener("click", () => {
        language = language === "uz" ? "uz-cyrl" : "uz";

        localStorage.setItem("adabiy-language", language);

        render();
    });

    document.querySelector("#mobile-menu-button")?.addEventListener("click", () => {
        document.querySelector("#main-nav")?.classList.toggle("nav-open");
    });

    document.querySelector("#search-input")?.addEventListener("input", event => {
        searchValue = event.target.value;

        const filtered = page === "poets"
            ? poets.filter(poet =>
                `${poet.name} ${poet.profession}`.toLowerCase().includes(searchValue.toLowerCase())
            )
            : books.filter(book =>
                `${book.title} ${book.author} ${book.genre}`.toLowerCase().includes(searchValue.toLowerCase()) &&
                (!activeCategory || book.genre === activeCategory)
            );

        const results = document.querySelector(
            page === "poets" ? "#poet-results" : "#book-results"
        );

        if (results) {
            results.innerHTML = filtered.length
                ? filtered.map(page === "poets" ? poetCard : bookCard).join("")
                : `<p class="empty-state">${t(page === "poets" ? "Adiblar topilmadi" : "Asarlar topilmadi")}</p>`;
        }
    });

    document.querySelectorAll("[data-category]").forEach(button => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.category;
            render();
        });
    });

    document.querySelector("#contact-form")?.addEventListener("submit", event => {
        event.preventDefault();

        document.querySelector("#form-message").textContent =
            t("Yuborildi") + ". " + t("Bu demo shakl, xabar serverga yuborilmadi.");

        event.target.reset();
    });
}

render();
