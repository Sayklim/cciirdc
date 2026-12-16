const express = require('express');
const pool = require('../db');
const V = require('../validators');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { feedbackLimiter, handleError } = require('../security');
const { audit } = require('../audit');
const { badRequest, notFound, n } = require('./http');

const router = express.Router();

router.get('/', authenticateToken, authorizeRoles('admin', 'editor'), async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM feedback ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) { handleError(res, error, 'feedback list'); }
});

router.post('/', feedbackLimiter, async (req, res) => {
    const parsed = V.validate(V.feedbackSchema, req.body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const f = parsed.data;
    try {
        await pool.query(
            'INSERT INTO feedback (id, name, email, message, rating) VALUES (?, ?, ?, ?, ?)',
            [V.newId('FB'), n(f.name), n(f.email), n(f.message), n(f.rating)] // id is always server-generated
        );
        res.status(201).json({ message: 'Feedback received' });
    } catch (error) { handleError(res, error, 'feedback create'); }
});

router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM feedback WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'Feedback');
        await audit(req, 'feedback.delete', 'feedback', req.params.id);
        res.json({ message: 'Feedback deleted' });
    } catch (error) { handleError(res, error, 'feedback delete'); }
});

module.exports = router;
