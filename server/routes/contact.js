// Public contact / service-inquiry messages and the staff inbox.
const express = require('express');
const pool = require('../db');
const V = require('../validators');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { contactLimiter, handleError } = require('../security');
const { audit } = require('../audit');
const { badRequest, notFound, n } = require('./http');

const router = express.Router();

// Public: anyone may send a message (rate limited; a hidden "website" field catches simple bots).
router.post('/', contactLimiter, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (typeof body.website === 'string' && body.website.trim() !== '') {
        return res.status(201).json({ message: 'Message received' }); // pretend success, store nothing
    }
    const parsed = V.validate(V.contactSchema, body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const m = parsed.data;
    try {
        await pool.query(
            'INSERT INTO contact_messages (id, kind, name, email, organization, job_title, subject, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [V.newId('MSG'), m.kind, m.name, m.email, n(m.organization), n(m.jobTitle), n(m.subject), m.message]
        );
        res.status(201).json({ message: 'Message received' });
    } catch (error) { handleError(res, error, 'contact create'); }
});

const staff = [authenticateToken, authorizeRoles('admin', 'editor')];

router.get('/', ...staff, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, kind, name, email, organization, job_title AS jobTitle, subject, message, status, created_at AS createdAt FROM contact_messages ORDER BY created_at DESC LIMIT 500'
        );
        res.json(rows);
    } catch (error) { handleError(res, error, 'contact list'); }
});

router.put('/:id/status', ...staff, async (req, res) => {
    const status = req.body && req.body.status;
    if (!['new', 'read', 'answered'].includes(status)) return badRequest(res, 'Invalid status');
    try {
        const [result] = await pool.query('UPDATE contact_messages SET status = ? WHERE id = ?', [status, req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'Message');
        await audit(req, 'message.status', 'contact_message', req.params.id, status);
        res.json({ message: 'Status updated' });
    } catch (error) { handleError(res, error, 'contact status'); }
});

router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM contact_messages WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'Message');
        await audit(req, 'message.delete', 'contact_message', req.params.id);
        res.json({ message: 'Message deleted' });
    } catch (error) { handleError(res, error, 'contact delete'); }
});

module.exports = router;
