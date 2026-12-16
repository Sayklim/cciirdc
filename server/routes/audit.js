const express = require('express');
const pool = require('../db');
const { authenticateToken, requirePermission } = require('../middleware/auth');
const { handleError } = require('../security');

// Read-only activity log for administrators. There is deliberately no way to edit or delete entries.
const router = express.Router();
router.use(authenticateToken, requirePermission('audit.read'));

router.get('/', async (req, res) => {
    try {
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
        const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
        const where = []; const params = [];
        if (req.query.user) { where.push('username = ?'); params.push(String(req.query.user).slice(0, 100)); }
        if (req.query.action) { where.push('action LIKE ?'); params.push(`${String(req.query.action).slice(0, 60).replace(/[%_]/g, '')}%`); }
        if (req.query.entity) { where.push('entity = ?'); params.push(String(req.query.entity).slice(0, 40)); }
        const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
        const [rows] = await pool.query(
            `SELECT id, created_at AS createdAt, username, role, action, entity, entity_id AS entityId, summary, ip FROM audit_log ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`,
            [...params, limit, offset]);
        const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM audit_log ${clause}`, params);
        res.set('X-Total-Count', String(total));
        res.json(rows);
    } catch (error) { handleError(res, error, 'audit list'); }
});

module.exports = router;
