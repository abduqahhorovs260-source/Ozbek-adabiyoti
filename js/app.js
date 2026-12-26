import { poets, books, categories } from "./data.js";
import { getPoetInfo, getBookInfo } from "./api.js";

const app = document.querySelector("#app");
const page = document.body.dataset.page;

let language = localStorage.getItem("adabiy-language") || "uz";
let theme = localStorage.getItem("adabiy-theme") || "light";
let searchValue = "";
let activeCategory = "";

const coverCache = new Map();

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
    "Asarlar topilmadi": "Асарлар топилмади",
    "Adiblar topilmadi": "Адиблар топилмади",
    "Ma’lumot topilmadi": "Маълумот топилмади",
    "Asosiy sahifaga qaytish": "Асосий саҳифага қайтиш",
    "Muallif": "Муаллиф",
    "Yili": "Йили",
    "Janr": "Жанр",
    "Barcha huquqlar himoyalangan.": "Барча ҳуқуқлар ҳимояланган.",
    "Adabiyot — millat xotirasi.": "Адабиёт — миллат хотираси.",
    "Kategoriyalar": "Категориялар",
    "Kitob haqida": "Китоб ҳақида",
    "Asardan parcha": "Асардан парча",
    "Bizning maqsadimiz": "Бизнинг мақсадимиз",
    "Manzil": "Манзил",
    "Ijtimoiy tarmoqlar": "Ижтимоий тармоқлар",
    "Barchasi": "Барчаси",
    "O‘zbek adabiyoti xazinasi": "Ўзбек адабиёти хазинаси",
    "Adabiyot namoyandalari": "Адабиёт намояндалари",
    "Mutolaa uchun": "Мутолаа учун",
    "Asarlarni ko‘rish": "Асарларни кўриш",
    "Adiblar bilan tanishish": "Адиблар билан танишиш",
    "Adabiyot namoyandasi": "Адабиёт намояндаси",
    "Mashhur asarlari": "Машҳур асарлари",
    "Aloqa ma’lumotlari": "Алоқа маълумотлари",
    "Siz bilan muloqot qilishdan mamnunmiz": "Сиз билан мулоқот қилишдан мамнунмиз",
    "Elektron o‘qish": "Электрон ўқиш",
    "Muallif haqida": "Муаллиф ҳақида",
    "Buyuk adiblar merosi bilan tanishing": "Буюк адиблар мероси билан танишинг"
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

function t(value) {
    if (typeof value !== "string") return value;

    return language === "uz-cyrl"
        ? translations[value] || toCyrillic(value)
        : value;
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

function matchesCategory(book, category) {
    if (!category) return true;

    if (book.genre === category) return true;

    if (category === "She’riyat") {
        return [
            "She’r",
            "She’riy to‘plam",
            "She’riy turkum",
            "G‘azal"
        ].includes(book.genre);
    }

    if (category === "Tarixiy asar") {
        return [
            "Tarixiy roman",
            "Tarixiy drama",
            "Drama"
        ].includes(book.genre);
    }

    if (category === "Roman" && book.genre === "Tarixiy roman") {
        return true;
    }

    return false;
}

function bookLetter(book) {
    const letter = String(book.title || "A")
        .trim()
        .charAt(0)
        .toUpperCase();

    return `
        <div class="book-letter-cover">
            <span class="book-letter">
                ${escapeHTML(letter)}
            </span>
        </div>
    `;
}

async function loadBookCovers() {
    const elements = [...document.querySelectorAll("[data-book-cover]")];

    await Promise.all(elements.map(async element => {
        let imageUrl = element.dataset.image || "";

        if (!imageUrl) {
            const title = element.dataset.title;
            const author = element.dataset.author;
            const key = `${title}|${author}`.toLowerCase();

            if (!coverCache.has(key)) {
                coverCache.set(
                    key,
                    getBookInfo(title, author).catch(() => null)
                );
            }

            const info = await coverCache.get(key);
            imageUrl = info?.image || "";
        }

        if (!imageUrl || !element.isConnected) return;

        const image = new Image();

        image.src = imageUrl;
        image.alt = `${element.dataset.title} kitobi muqovasi`;
        image.loading = "lazy";

        image.onload = () => {
            if (element.isConnected) {
                element.replaceChildren(image);
                element.classList.add("has-book-cover");
            }
        };
    }));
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
                    <span>
                        ${t("Adabiy Meros")}
                        <small>O‘zbek adabiyoti xazinasi</small>
                    </span>
                </a>

                <button
                    class="mobile-menu-button"
                    id="mobile-menu-button"
                    aria-label="Menyu"
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <nav class="main-nav" id="main-nav">
                    ${links.map(([url, label, key]) => `
                        <a href="${url}" class="${page === key ? "active" : ""}">
                            ${t(label)}
                        </a>
                    `).join("")}

                    <div class="nav-actions">
                        <button class="icon-button" id="theme-button">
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
                    <span>
                        ${t("Adabiy Meros")}
                        <small>O‘zbek adabiyoti xazinasi</small>
                    </span>
                </a>

                <p>${t("Adabiyot — millat xotirasi.")}</p>

                <span>
                    © ${new Date().getFullYear()}
                    ${t("Barcha huquqlar himoyalangan.")}
                </span>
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
                    src="${escapeHTML(poet.image || "")}"
                    alt="${escapeHTML(t(poet.name))}"
                    loading="lazy"
                    onerror="this.src='https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700'"
                >
            </div>

            <div class="poet-card-content">
                <span class="card-meta">
                    ${escapeHTML(t(poet.years))}
                </span>

                <h3>${escapeHTML(t(poet.name))}</h3>

                <p>${escapeHTML(t(poet.profession))}</p>

                <span class="text-link">
                    ${t("Batafsil")} →
                </span>
            </div>
        </a>
    `;
}

function bookCard(book) {
    return `
        <a class="book-card" href="story.html?id=${book.id}">
            <div class="book-cover-wrap">
                <div
                    class="book-cover-image"
                    data-book-cover
                    data-title="${escapeHTML(book.title)}"
                    data-author="${escapeHTML(book.author)}"
                    data-image="${escapeHTML(book.image || "")}"
                >
                    ${bookLetter(book)}
                </div>
            </div>

            <div class="book-card-content">
                <span class="card-meta">
                    ${escapeHTML(t(book.genre))}
                </span>

                <h3>${escapeHTML(t(book.title))}</h3>

                <p>${escapeHTML(t(book.author))}</p>

                <span class="text-link">
                    ${t("Batafsil")} →
                </span>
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
                        <span class="eyebrow">
                            ${t("O‘zbek adabiyoti xazinasi")}
                        </span>

                        <h1>${t("Buyuk adiblar merosi bilan tanishing")}</h1>

                        <p>
                            O‘zbek adabiyotining bebaho asarlari,
                            mashhur ijodkorlari va boy tarixini
                            bir joyda kashf eting.
                        </p>

                        <div class="hero-actions">
                            <a href="books.html" class="button button-primary">
                                ${t("Asarlarni ko‘rish")} →
                            </a>

                            <a href="poets.html" class="button button-outline">
                                ${t("Adiblar bilan tanishish")}
                            </a>
                        </div>

                        <div class="hero-stats">
                            <div>
                                <strong>${poets.length}</strong>
                                <span>${t("Adiblar")}</span>
                            </div>

                            <div>
                                <strong>${books.length}</strong>
                                <span>${t("Asarlar")}</span>
                            </div>

                            <div>
                                <strong>${categories.length}</strong>
                                <span>${t("Kategoriyalar")}</span>
                            </div>
                        </div>
                    </div>

                    <div class="hero-visual">
                        <div class="hero-image-main">
                            <img
                                src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1000"
                                alt="Kutubxona"
                            >
                        </div>

                        <div class="hero-note">
                            <span>✦</span>
                            <p>Har bir kitob — yangi olam eshigi.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section class="section">
                <div class="container">
                    <div class="section-heading">
                        <div>
                            <span class="eyebrow">
                                ${t("Adabiyot namoyandalari")}
                            </span>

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
                    <blockquote>Kitob — inson tafakkurining qanotidir.</blockquote>
                    <p>${t("Adabiy Meros")}</p>
                </div>
            </section>
        </main>
    `;
}

function poetsPage() {
    const filtered = poets.filter(poet =>
        `${poet.name} ${poet.profession}`
            .toLowerCase()
            .includes(searchValue.toLowerCase())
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
        `${book.title} ${book.author} ${book.genre}`
            .toLowerCase()
            .includes(searchValue.toLowerCase()) &&
        matchesCategory(book, activeCategory)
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
                    <a href="poets.html">
                        ${t("Asosiy sahifaga qaytish")}
                    </a>
                </div>
            </main>
        `;
    }

    const works = books.filter(book => book.author === poet.name);

    const apiInfo = poet.image && poet.description
        ? null
        : await getPoetInfo(poet.name);

    const description = poet.description || apiInfo?.description || "";
    const image = poet.image || apiInfo?.image || "";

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
                                src="${escapeHTML(image || "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700")}"
                                alt="${escapeHTML(t(poet.name))}"
                            >
                        </div>

                        <div class="profile-info">
                            <span class="eyebrow">
                                ${t("Adabiyot namoyandasi")}
                            </span>

                            <h1>${escapeHTML(t(poet.name))}</h1>

                            <p class="profile-years">
                                ${escapeHTML(t(poet.years))}
                            </p>

                            <p class="profile-profession">
                                ${escapeHTML(t(poet.profession))}
                            </p>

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
                            <span class="eyebrow">
                                ${t("Ijod namunalari")}
                            </span>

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
                    <a href="books.html">
                        ${t("Asosiy sahifaga qaytish")}
                    </a>
                </div>
            </main>
        `;
    }

    const poet = poets.find(item => item.name === book.author);

    const readingUrl =
        `https://www.google.com/search?tbm=bks&q=${encodeURIComponent(book.title + " " + book.author)}`;

    return `
        <main>
            <section class="book-detail-section">
                <div class="container">
                    <a href="books.html" class="back-link">
                        ← ${t("Barcha asarlar")}
                    </a>

                    <div class="book-detail-layout">
                        <div
                            class="detail-book-cover book-cover-image"
                            data-book-cover
                            data-title="${escapeHTML(book.title)}"
                            data-author="${escapeHTML(book.author)}"
                            data-image="${escapeHTML(book.image || "")}"
                        >
                            ${bookLetter(book)}
                        </div>

                        <div class="book-detail-info">
                            <span class="eyebrow">
                                ${escapeHTML(t(book.genre))}
                            </span>

                            <h1>${escapeHTML(t(book.title))}</h1>

                            <p class="book-author">
                                ${t("Muallif")}:
                                ${escapeHTML(t(book.author))}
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

                            <p>${escapeHTML(t(book.description))}</p>

                            <div class="detail-actions">
                                ${poet ? `
                                    <a
                                        href="profile.html?id=${poet.id}"
                                        class="button button-outline"
                                    >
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
                    <span class="eyebrow">
                        ${t("Asardan parcha")}
                    </span>

                    <h2>${escapeHTML(t(book.title))}</h2>

                    <p class="reading-text">
                        ${escapeHTML(t(book.excerpt))}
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
                "Milliy adabiyotimizni targ‘ib qilish va kitobxonlik madaniyatini rivojlantirish uchun yaratilgan elektron makon."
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
                        <span class="eyebrow">
                            ${t("Bizning maqsadimiz")}
                        </span>

                        <h2>Adabiy merosni kelajak avlodga yetkazish</h2>

                        <p>
                            Adabiy Meros — o‘zbek adabiyotining mashhur
                            namoyandalari, ularning hayoti va ijodi hamda
                            asarlari haqida ma’lumot beruvchi elektron loyiha.
                        </p>

                        <p>
                            Loyiha orqali foydalanuvchilar adiblar haqida
                            ma’lumot olishi, asarlarni izlab topishi va
                            milliy adabiyotimiz bilan yaqindan tanishishi mumkin.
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
                        <span class="eyebrow">
                            ${t("Aloqa ma’lumotlari")}
                        </span>

                        <h2>
                            ${t("Siz bilan muloqot qilishdan mamnunmiz")}
                        </h2>

                        <div class="contact-item">
                            <span>🌍</span>
                            <div>
                                <strong>${t("Manzil")}</strong>
                                <p>Toshkent viloyati, Qibray tumani</p>
                            </div>
                        </div>

                        <div class="contact-item">
                            <span>✉️</span>
                            <div>
                                <strong>${t("Elektron pochta")}</strong>
                                <p>abduqahhorovs260@gmail.com</p>
                            </div>
                        </div>

                        <div class="contact-item">
                            <span>📶</span>
                            <div>
                                <strong>${t("Ijtimoiy tarmoqlar")}</strong>
                                <p>Telegram · Instagram</p>
                            </div>
                        </div>
                    </div>

                    <form class="contact-form" id="contact-form">
                        <label>
                            ${t("Ismingiz")}
                            <input type="text" name="name" required>
                        </label>

                        <label>
                            ${t("Elektron pochta")}
                            <input type="email" name="email" required>
                        </label>

                        <label>
                            ${t("Xabaringiz")}
                            <textarea name="message" rows="6" required></textarea>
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
    document.documentElement.lang =
        language === "uz" ? "uz" : "uz-Cyrl";

    document.body.dataset.theme = theme;

    try {
        let content = "";

        if (page === "home") content = homePage();
        else if (page === "poets") content = poetsPage();
        else if (page === "books") content = booksPage();
        else if (page === "poet-detail") content = await poetDetailPage();
        else if (page === "book-detail") content = await bookDetailPage();
        else if (page === "about") content = aboutPage();
        else if (page === "contact") content = contactPage();

        app.innerHTML = header() + content + footer();

        loadBookCovers();
        bindEvents();

    } catch (error) {
        console.error(error);

        app.innerHTML = `
            <main class="section">
                <div class="container empty-state">
                    <h2>Ma’lumotlarni yuklashda xatolik!</h2>
                    <p>${escapeHTML(error.message)}</p>
                    <button onclick="location.reload()">
                        Qayta yuklash
                    </button>
                </div>
            </main>
        `;
    }
}

function bindEvents() {
    document.querySelector("#theme-button")?.addEventListener("click", () => {
        theme = theme === "light" ? "dark" : "light";
        localStorage.setItem("adabiy-theme", theme);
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
                `${poet.name} ${poet.profession}`
                    .toLowerCase()
                    .includes(searchValue.toLowerCase())
            )
            : books.filter(book =>
                `${book.title} ${book.author} ${book.genre}`
                    .toLowerCase()
                    .includes(searchValue.toLowerCase()) &&
                matchesCategory(book, activeCategory)
            );

        const results = document.querySelector(
            page === "poets" ? "#poet-results" : "#book-results"
        );

        if (!results) return;

        results.innerHTML = filtered.length
            ? filtered.map(page === "poets" ? poetCard : bookCard).join("")
            : `<p class="empty-state">${t(page === "poets" ? "Adiblar topilmadi" : "Asarlar topilmadi")}</p>`;

        if (page === "books") loadBookCovers();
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
            "Xabaringiz qabul qilindi. Bu demo shakl, xabar serverga yuborilmadi.";

        event.target.reset();
    });
}

render();