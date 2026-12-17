// Open data: machine-readable lists (JSON and CSV) of what is already public on the website.
// Only published items; descriptive fields only (no images, no files' contents). Nothing here is new data.
const express = require('express');
const pool = require('../db');
const config = require('../config');
const { handleError } = require('../security');
const { notFound } = require('./http');

const router = express.Router();
const live = " WHERE status = 'published' AND deleted_at IS NULL";
const url = (p) => `${config.siteUrl}${p}`;
const file = (v) => (typeof v === 'string' && v && !v.startsWith('data:') ? (v.startsWith('/') ? url(v) : v) : '');

const DATASETS = {
    news: {
        title: 'News and announcements', columns: ['id', 'title_en', 'title_am', 'category', 'date', 'summary_en', 'summary_am', 'url'],
        sql: 'SELECT id, title, title_am, category, date, description, description_am FROM news', order: ' ORDER BY created_at DESC',
        row: (r) => ({ id: r.id, title_en: r.title, title_am: r.title_am, category: r.category, date: r.date, summary_en: r.description, summary_am: r.description_am, url: url(`/news/${encodeURIComponent(r.id)}`) }),
    },
    services: {
        title: 'Services', columns: ['id', 'title_en', 'title_am', 'category', 'summary_en', 'summary_am', 'url'],
        sql: 'SELECT id, title, title_am, category, description, description_am FROM services', order: ' ORDER BY created_at DESC',
        row: (r) => ({ id: r.id, title_en: r.title, title_am: r.title_am, category: r.category, summary_en: r.description, summary_am: r.description_am, url: url(`/services/${encodeURIComponent(r.id)}`) }),
    },
    resources: {
        title: 'Documents and downloads', columns: ['id', 'title_en', 'title_am', 'type', 'size', 'date', 'file_url'],
        sql: 'SELECT id, title, title_am, type, size, date, url FROM resources', order: ' ORDER BY created_at DESC',
        row: (r) => ({ id: r.id, title_en: r.title, title_am: r.title_am, type: r.type, size: r.size, date: r.date, file_url: file(r.url) }),
    },
    gallery: {
        title: 'Gallery items (descriptions only)', columns: ['id', 'title_en', 'title_am', 'category', 'date', 'location_en', 'location_am', 'description_en', 'description_am'],
        sql: 'SELECT id, title, title_am, category, date, location, location_am, description, description_am FROM gallery', order: ' ORDER BY created_at DESC',
        row: (r) => ({ id: r.id, title_en: r.title, title_am: r.title_am, category: r.category, date: r.date, location_en: r.location, location_am: r.location_am, description_en: r.description, description_am: r.description_am }),
    },
};

// Spreadsheet programs run text that starts with = + - @ as a formula; neutralize it (CSV injection).
const cell = (v) => {
    let s = v === null || v === undefined ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const toCsv = (columns, items) => `\uFEFF${[columns.join(','), ...items.map((it) => columns.map((c) => cell(it[c])).join(','))].join('\r\n')}\r\n`; // BOM so Excel reads Amharic correctly

const license = () => process.env.OPEN_DATA_LICENSE || null;

router.get('/', (req, res) => {
    res.set('Cache-Control', 'public, max-age=300').json({
        license: license(), licenseNote: license() ? undefined : 'The institution has not yet chosen a licence for this data. Ask before reusing it.',
        datasets: Object.entries(DATASETS).map(([id, d]) => ({ id, title: d.title, columns: d.columns, json: url(`/api/open-data/${id}.json`), csv: url(`/api/open-data/${id}.csv`) })),
    });
});

router.get('/:file', async (req, res) => {
    const m = /^([a-z]+)\.(json|csv)$/.exec(req.params.file);
    const dataset = m && Object.hasOwn(DATASETS, m[1]) ? DATASETS[m[1]] : null;
    if (!dataset) return notFound(res, 'Dataset');
    try {
        let rows;
        try { [rows] = await pool.query(`${dataset.sql}${live}${dataset.order}`); }
        catch (error) { if (error.code !== 'ER_BAD_FIELD_ERROR') throw error; [rows] = await pool.query(`${dataset.sql}${dataset.order}`); }
        const items = rows.map(dataset.row);
        res.set('Cache-Control', 'public, max-age=300');
        if (m[2] === 'csv') {
            return res.type('text/csv; charset=utf-8').set('Content-Disposition', `attachment; filename="cciirdc-${m[1]}.csv"`).send(toCsv(dataset.columns, items));
        }
        res.json({ dataset: m[1], title: dataset.title, generatedAt: new Date().toISOString(), license: license(), count: items.length, items });
    } catch (error) { handleError(res, error, 'open data'); }
});

module.exports = router;
