// Media library: every uploaded file with its alt text (English and Amharic).
const express = require('express');
const fs = require('fs');
const path = require('path');
const pool = require('../db');
const config = require('../config');
const V = require('../validators');
const { authenticateToken, requirePermission } = require('../middleware/auth');
const { audit } = require('../audit');
const { handleError } = require('../security');
const { badRequest, notFound } = require('./http');

const router = express.Router();
router.use(authenticateToken, requirePermission('media.manage'));

router.get('/', async (req, res) => {
    try {
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 60, 1), 200);
        const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
        const kind = req.query.kind === 'image' || req.query.kind === 'document' ? req.query.kind : null;
        const where = kind ? 'WHERE kind = ?' : '';
        const params = kind ? [kind] : [];
        const [rows] = await pool.query(
            `SELECT id, url, original_name AS name, mime, kind, size, alt_en AS altEn, alt_am AS altAm, uploaded_by AS uploadedBy, created_at AS createdAt FROM media ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
            [...params, limit, offset]);
        const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM media ${where}`, params);
        res.set('X-Total-Count', String(total));
        res.json(rows);
    } catch (error) { handleError(res, error, 'media list'); }
});

router.put('/:id', async (req, res) => {
    const parsed = V.validate(V.mediaSchema, req.body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    try {
        const [result] = await pool.query('UPDATE media SET alt_en = ?, alt_am = ? WHERE id = ?', [parsed.data.altEn || null, parsed.data.altAm || null, req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'File');
        await audit(req, 'media.update', 'media', req.params.id, 'alt text');
        res.json({ message: 'Saved' });
    } catch (error) { handleError(res, error, 'media update'); }
});

// Where is this file used? (searches the content tables and page content for its URL)
async function usage(url) {
    const found = [];
    const like = `%${url}%`;
    for (const [table, cols] of [['news', ['image_url', 'content', 'content_am']], ['services', ['image_url', 'details', 'details_am']], ['gallery', ['image_url']], ['resources', ['url']]]) {
        const cond = cols.map((c) => `${c} LIKE ?`).join(' OR ');
        const [rows] = await pool.query(`SELECT id, title FROM ${table} WHERE ${cond} LIMIT 20`, cols.map(() => like));
        rows.forEach((r) => found.push({ type: table, id: r.id, title: r.title }));
    }
    const [pages] = await pool.query('SELECT content_key FROM site_content WHERE CAST(content_data AS CHAR) LIKE ?', [like]);
    pages.forEach((r) => found.push({ type: 'page', id: r.content_key, title: r.content_key }));
    return found;
}

router.get('/:id/usage', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT url FROM media WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return notFound(res, 'File');
        res.json(await usage(rows[0].url));
    } catch (error) { handleError(res, error, 'media usage'); }
});

// Deleting removes the file from disk, so it is refused while anything still uses it (administrators only).
router.delete('/:id', requirePermission('media.delete'), async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT url FROM media WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return notFound(res, 'File');
        const used = await usage(rows[0].url);
        if (used.length > 0) return res.status(409).json({ message: `This file is still used by ${used.length} item(s)`, usedBy: used });
        await pool.query('DELETE FROM media WHERE id = ?', [req.params.id]);
        const file = path.join(config.uploadDir, path.basename(rows[0].url));
        await fs.promises.rm(file, { force: true });
        await audit(req, 'media.delete', 'media', req.params.id, path.basename(rows[0].url));
        res.json({ message: 'File deleted' });
    } catch (error) { handleError(res, error, 'media delete'); }
});

module.exports = router;
