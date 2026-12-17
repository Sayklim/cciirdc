// Builds the search index from published content and keeps it fresh: it is rebuilt after any change made
// through the API (invalidate()) and at most every minute otherwise (covers edits made directly in the database).
const pool = require('../db');
const { SearchIndex } = require('./engine');
const { logger } = require('../logger');

const TTL_MS = 60 * 1000;
const strip = (html) => String(html || '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const image = (v) => (typeof v === 'string' && v && !v.startsWith('data:') ? v : null); // legacy base64 images are not sent in results
const live = " WHERE status = 'published' AND deleted_at IS NULL";

async function query(table, columns) {
    try { return (await pool.query(`SELECT ${columns} FROM ${table}${live}`))[0]; }
    catch (error) {
        if (error.code !== 'ER_BAD_FIELD_ERROR') throw error; // before migration 003: everything is public
        return (await pool.query(`SELECT ${columns} FROM ${table}`))[0];
    }
}

async function loadDocuments() {
    const docs = [];
    for (const r of await query('news', 'id, title, title_am, description, description_am, content, content_am, category, date, image_url, created_at')) {
        docs.push({ key: `news:${r.id}`, type: 'news', id: r.id, titleEn: r.title, titleAm: r.title_am, category: r.category, date: r.date, image: image(r.image_url),
            fields: { title: [r.title, r.title_am], summary: [r.description, r.description_am], body: [strip(r.content), strip(r.content_am)] },
            texts: { summary: [r.description_am, r.description], body: [strip(r.content_am), strip(r.content)] } });
    }
    for (const r of await query('services', 'id, title, title_am, description, description_am, details, details_am, category, tag, image_url')) {
        docs.push({ key: `service:${r.id}`, type: 'service', id: r.id, titleEn: r.title, titleAm: r.title_am, category: r.category, image: image(r.image_url),
            fields: { title: [r.title, r.title_am], summary: [r.description, r.description_am], body: [strip(r.details), strip(r.details_am)] },
            texts: { summary: [r.description_am, r.description], body: [strip(r.details_am), strip(r.details)] } });
    }
    for (const r of await query('gallery', 'id, title, title_am, description, description_am, location, location_am, category, date, image_url')) {
        docs.push({ key: `gallery:${r.id}`, type: 'gallery', id: r.id, titleEn: r.title, titleAm: r.title_am, category: r.category, date: r.date, image: image(r.image_url),
            fields: { title: [r.title, r.title_am], summary: [r.description, r.description_am, r.location, r.location_am], body: [] },
            texts: { summary: [r.description_am, r.description], body: [] } });
    }
    for (const r of await query('resources', 'id, title, title_am, type, size, date, url')) {
        docs.push({ key: `resource:${r.id}`, type: 'resource', id: r.id, titleEn: r.title, titleAm: r.title_am, category: r.type, date: r.date, fileUrl: typeof r.url === 'string' && !r.url.startsWith('data:') ? r.url : null,
            fields: { title: [r.title, r.title_am], summary: [r.type], body: [] }, texts: { summary: [], body: [] } });
    }
    return docs;
}

let current = null; let builtAt = 0; let dirty = true; let building = null;

async function getIndex() {
    if (current && !dirty && Date.now() - builtAt < TTL_MS) return current;
    if (!building) {
        building = (async () => {
            const started = Date.now();
            const docs = await loadDocuments();
            current = await SearchIndex.create(docs); builtAt = Date.now(); dirty = false;
            logger.info({ docs: docs.length, ms: Date.now() - started }, 'search index built');
            return current;
        })().finally(() => { building = null; });
    }
    return building;
}

const invalidate = () => { dirty = true; };

module.exports = { getIndex, invalidate };
