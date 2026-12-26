async function request(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    try {
        const response = await fetch(url, {
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error("API xatosi");
        }

        return await response.json();
    } finally {
        clearTimeout(timeout);
    }
}

export async function getPoetInfo(name) {
    try {
        const url = new URL("https://www.wikidata.org/w/api.php");

        url.search = new URLSearchParams({
            action: "wbsearchentities",
            search: name,
            language: "uz",
            format: "json",
            origin: "*"
        });

        const result = await request(url);
        const item = result.search?.[0];

        if (!item) return null;

        const entityUrl = new URL("https://www.wikidata.org/w/api.php");

        entityUrl.search = new URLSearchParams({
            action: "wbgetentities",
            ids: item.id,
            languages: "uz|en",
            props: "descriptions|claims",
            format: "json",
            origin: "*"
        });

        const data = await request(entityUrl);
        const entity = data.entities?.[item.id];

        if (!entity) return null;

        const image = entity.claims?.P18?.[0]?.mainsnak?.datavalue?.value;

        return {
            description:
                entity.descriptions?.uz?.value ||
                entity.descriptions?.en?.value ||
                "",
            image: image
                ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(image)}`
                : ""
        };
    } catch (error) {
        console.error("Wikidata xatosi:", error);
        return null;
    }
}

export async function getBookInfo(title, author) {
    try {
        const url =
            `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}&limit=10`;

        const data = await request(url);
        const docs = data.docs || [];

        function normalize(value) {
            return String(value || "")
                .toLowerCase()
                .replace(/[‘’ʻ`']/g, "")
                .replace(/[^a-z0-9а-яёўғқҳ\s]/gi, " ")
                .replace(/\s+/g, " ")
                .trim();
        }

        const wantedTitle = normalize(title);
        const wantedAuthor = normalize(author);

        const book = docs.find(item => {
            const foundTitle = normalize(item.title);
            const foundAuthors = (item.author_name || []).map(normalize);

            const titleMatches =
                foundTitle === wantedTitle ||
                foundTitle.includes(wantedTitle) ||
                wantedTitle.includes(foundTitle);

            const authorMatches =
                foundAuthors.length === 0 ||
                foundAuthors.some(name =>
                    name === wantedAuthor ||
                    name.includes(wantedAuthor) ||
                    wantedAuthor.includes(name)
                );

            return titleMatches && authorMatches;
        });

        if (!book) return null;

        return {
            description: "",
            image: book.cover_i
                ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
                : "",
            year: book.first_publish_year || "",
            key: book.key || ""
        };
    } catch (error) {
        console.error("Open Library xatosi:", error);
        return null;
    }
}