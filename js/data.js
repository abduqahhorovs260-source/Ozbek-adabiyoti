import {
    poets as localPoets,
    books as localBooks,
    categories as localCategories
} from "./data-local.js";

const API = "https://6b2f7487042ffe1cab2fbd75.mockapi.io";

async function getData(resource, localData) {
    try {
        const response = await fetch(`${API}/${resource}`);

        if (!response.ok) {
            throw new Error(`${resource}: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
            return localData;
        }

        return data;
    } catch (error) {
        console.warn(`${resource} API xatosi:`, error);
        return localData;
    }
}

function parseWorks(value) {
    if (Array.isArray(value)) return value;

    try {
        return JSON.parse(value || "[]");
    } catch {
        return [];
    }
}

const [poetData, bookData, categoryData] = await Promise.all([
    getData("poets", localPoets),
    getData("books", localBooks),
    getData("categories", localCategories)
]);

export const poets = poetData.map(item => ({
    ...item,
    id: Number(item.originalId) || Number(item.id),
    works: parseWorks(item.works)
}));

export const books = bookData.map(item => ({
    ...item,
    id: Number(item.originalId) || Number(item.id),
    image: item.image || ""
}));

export const categories = categoryData;