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
            description: entity.descriptions?.uz?.value || entity.descriptions?.en?.value || "",
            image: image
                ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(image)}`
                : ""
        };
    } catch {
        return null;
    }
}

export async function getBookInfo(title, author) {
    try {
        const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&author=${encodeURIComponent(author)}&limit=5`;

        const data = await request(url);
        const book = data.docs?.[0];

        if (!book) return null;

            return {
                description: "",
                image: book.cover_i
                    ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
                    : "",
                year: book.first_publish_year || "",
                key: book.key || ""
            };
    } catch {
        return null;
    }
}
