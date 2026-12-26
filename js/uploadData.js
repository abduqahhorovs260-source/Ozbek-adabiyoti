import { poets, books, categories } from "./data-local.js";

const API = "https://6b2f7487042ffe1cab2fbd75.mockapi.io";

const resources = [
    { name: "poets", data: poets },
    { name: "books", data: books },
    { name: "categories", data: categories }
];

const button = document.querySelector("#uploadButton");
const status = document.querySelector("#status");
const details = document.querySelector("#details");

function getKey(item, type) {
    if (type === "poets") {
        return item.name.trim().toLowerCase();
    }

    if (type === "books") {
        return `${item.title}|${item.author}`.trim().toLowerCase();
    }

    return item.name.trim().toLowerCase();
}

async function uploadData() {
    button.disabled = true;
    status.textContent = "Ma’lumotlar yuklanmoqda...";
    details.textContent = "";

    let added = 0;
    let skipped = 0;

    const total = resources.reduce(
        (sum, resource) => sum + resource.data.length,
        0
    );

    try {
        for (const resource of resources) {
            const url = `${API}/${resource.name}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(
                    `${resource.name} xatosi: ${response.status}`
                );
            }

            const existing = await response.json();

            const keys = new Set(
                existing.map(item => getKey(item, resource.name))
            );

            for (let index = 0; index < resource.data.length; index++) {
                const item = resource.data[index];
                const key = getKey(item, resource.name);

                if (keys.has(key)) {
                    skipped++;
                    continue;
                }

                const newItem = { ...item };

                delete newItem.id;

                newItem.originalId = item.id || index + 1;

                if (resource.name === "poets") {
                    newItem.works = JSON.stringify(item.works || []);
                }

                if (resource.name === "books") {
                    newItem.image = item.image || "";
                }

                const result = await fetch(url, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(newItem)
                });

                if (!result.ok) {
                    throw new Error(
                        `${item.title || item.name} saqlanmadi`
                    );
                }

                const saved = await result.json();

                keys.add(key);
                added++;

                status.textContent =
                    `Yuklanmoqda: ${added + skipped}/${total}`;

                details.textContent =
                    `${resource.name}: ${added} ta yozuv yuklandi.`;
            }
        }

        status.textContent = "Barcha ma’lumotlar yuklandi!";

        details.textContent =
            `${added} ta yangi yozuv. ${skipped} ta takroriy yozuv o‘tkazib yuborildi.`;

    } catch (error) {
        status.textContent = "Xatolik yuz berdi!";
        details.textContent = error.message;
        console.error(error);

    } finally {
        button.disabled = false;
    }
}

button.addEventListener("click", uploadData);