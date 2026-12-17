const express = require('express');
const pool = require('../db');
const V = require('../validators');
const { authenticateToken, requirePermission } = require('../middleware/auth');
const { audit } = require('../audit');
const { recordRevision } = require('../revisions');
const { logger } = require('../logger');
const { handleError } = require('../security');
const { badRequest, notFound } = require('./http');

// Only keys in V.CONTENT_KEYS exist; each lists the roles allowed to write it.
// (The former `users_list` key is gone: users live in the `users` table, see /api/users.)
const router = express.Router();

router.get('/:key', async (req, res) => {
    if (!Object.hasOwn(V.CONTENT_KEYS, req.params.key)) return notFound(res, 'Content');
    try {
        const [rows] = await pool.query('SELECT content_data FROM site_content WHERE content_key = ?', [req.params.key]);
        if (rows.length === 0) return notFound(res, 'Content');
        res.json(rows[0].content_data);
    } catch (error) { handleError(res, error, 'content get'); }
});

router.post('/:key', authenticateToken, async (req, res) => {
    const key = req.params.key;
    if (!Object.hasOwn(V.CONTENT_KEYS, key)) return notFound(res, 'Content');
    if (!V.CONTENT_KEYS[key].includes(req.user.role)) return res.status(403).json({ message: 'Permission denied' });
    if (!req.body || typeof req.body !== 'object') return badRequest(res, 'Content must be a JSON object or array');
    try {
        const contentData = JSON.stringify(req.body);
        await pool.query(
            'INSERT INTO site_content (content_key, content_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_data = ?',
            [key, contentData, contentData]
        );
        try { await recordRevision(null, 'content', key, 'update', null, req.body, req.user); }
        catch (e) { logger.error({ code: e.code, key }, 'content snapshot failed'); } // table may not exist before migration 003
        await audit(req, 'content.update', 'content', key);
        res.json({ message: 'Content updated' });
    } catch (error) { handleError(res, error, 'content update'); }
});

// Page content history (home, about, contact, footer, brand, page headers)
router.get('/:key/revisions', authenticateToken, requirePermission('content.history'), async (req, res) => {
    if (!Object.hasOwn(V.CONTENT_KEYS, req.params.key)) return notFound(res, 'Content');
    try {
        const [rows] = await pool.query(
            "SELECT id, action, username, created_at AS createdAt FROM content_revisions WHERE entity = 'content' AND entity_id = ? ORDER BY id DESC LIMIT 100", [req.params.key]);
        res.json(rows);
    } catch (error) { handleError(res, error, 'content revisions'); }
});

router.post('/:key/revisions/:revId/restore', authenticateToken, async (req, res) => {
    const key = req.params.key;
    if (!Object.hasOwn(V.CONTENT_KEYS, key)) return notFound(res, 'Content');
    if (!V.CONTENT_KEYS[key].includes(req.user.role)) return res.status(403).json({ message: 'Permission denied' });
    try {
        const [rows] = await pool.query("SELECT snapshot FROM content_revisions WHERE id = ? AND entity = 'content' AND entity_id = ?", [req.params.revId, key]);
        if (rows.length === 0) return notFound(res, 'Version');
        const data = JSON.stringify(JSON.parse(rows[0].snapshot));
        await pool.query('INSERT INTO site_content (content_key, content_data) VALUES (?, ?) ON DUPLICATE KEY UPDATE content_data = ?', [key, data, data]);
        await recordRevision(null, 'content', key, 'restore_version', null, JSON.parse(data), req.user);
        await audit(req, 'content.restore_version', 'content', key, `version ${req.params.revId}`);
        res.json({ message: 'Version restored' });
    } catch (error) { handleError(res, error, 'content restore'); }
});

module.exports = router;
