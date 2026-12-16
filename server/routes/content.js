const express = require('express');
const pool = require('../db');
const V = require('../validators');
const { authenticateToken } = require('../middleware/auth');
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
        res.json({ message: 'Content updated' });
    } catch (error) { handleError(res, error, 'content update'); }
});

module.exports = router;
