const express = require('express');
const bcrypt = require('bcryptjs');
const config = require('../config');
const pool = require('../db');
const V = require('../validators');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { handleError } = require('../security');
const { audit } = require('../audit');
const { badRequest, notFound } = require('./http');

// All routes: administrators only.
const router = express.Router();
router.use(authenticateToken, authorizeRoles('admin'));

const publicUser = (u) => ({
    id: u.id, username: u.username, email: u.email, role: u.role, lastActive: u.last_active,
});

router.get('/', async (req, res) => {
    try {
        let rows;
        try { [rows] = await pool.query('SELECT id, username, email, role, last_active, mfa_enabled FROM users ORDER BY username'); }
        catch (error) {
            if (error.code !== 'ER_BAD_FIELD_ERROR') throw error; // before migration 003
            [rows] = await pool.query('SELECT id, username, email, role, last_active FROM users ORDER BY username');
        }
        res.json(rows.map((r) => ({ ...publicUser(r), mfaEnabled: !!r.mfa_enabled })));
    } catch (error) { handleError(res, error, 'users list'); }
});

router.post('/', async (req, res) => {
    const parsed = V.validate(V.userCreateSchema, req.body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const problem = V.checkPassword(parsed.data.password, config.minPasswordLength);
    if (problem) return badRequest(res, problem);
    const u = parsed.data;
    try {
        const id = V.newId('USR');
        const passwordHash = await bcrypt.hash(u.password, config.bcryptCost);
        await pool.query(
            'INSERT INTO users (id, username, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
            [id, u.username, u.email, passwordHash, u.role]
        );
        await audit(req, 'user.create', 'user', id, `${u.username} (${u.role})`);
        res.status(201).json({ id, username: u.username, email: u.email, role: u.role });
    } catch (error) { handleError(res, error, 'user create'); }
});

// Runs `fn(conn)` in a transaction while holding a lock on all admin rows, so the
// "never remove the last admin" rule cannot be raced.
async function withAdminLock(fn) {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        await conn.query("SELECT id FROM users WHERE role = 'admin' FOR UPDATE");
        const result = await fn(conn);
        await conn.commit();
        return result;
    } catch (error) {
        await conn.rollback();
        throw error;
    } finally {
        conn.release();
    }
}
const countOtherAdmins = async (conn, id) => {
    const [rows] = await conn.query("SELECT COUNT(*) AS c FROM users WHERE role = 'admin' AND id <> ?", [id]);
    return rows[0].c;
};

router.put('/:id', async (req, res) => {
    const parsed = V.validate(V.userUpdateSchema, req.body);
    if (!parsed.ok) return badRequest(res, parsed.message);
    const u = parsed.data;
    try {
        const outcome = await withAdminLock(async (conn) => {
            const [rows] = await conn.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
            if (rows.length === 0) return 'missing';
            const current = rows[0];
            if (u.role && current.role === 'admin' && u.role !== 'admin' && (await countOtherAdmins(conn, current.id)) === 0) {
                return 'last-admin';
            }
            await conn.query('UPDATE users SET username = ?, email = ?, role = ? WHERE id = ?', [
                u.username ?? current.username, u.email ?? current.email, u.role ?? current.role, current.id,
            ]);
            return 'ok';
        });
        if (outcome === 'missing') return notFound(res, 'User');
        if (outcome === 'last-admin') return res.status(409).json({ message: 'Cannot remove the last administrator' });
        await audit(req, 'user.update', 'user', req.params.id, [u.username, u.email, u.role].filter(Boolean).join(', '));
        res.json({ message: 'User updated' });
    } catch (error) { handleError(res, error, 'user update'); }
});

router.delete('/:id', async (req, res) => {
    if (req.params.id === req.user.id) return res.status(409).json({ message: 'You cannot delete your own account' });
    try {
        const outcome = await withAdminLock(async (conn) => {
            const [rows] = await conn.query('SELECT role FROM users WHERE id = ?', [req.params.id]);
            if (rows.length === 0) return 'missing';
            if (rows[0].role === 'admin' && (await countOtherAdmins(conn, req.params.id)) === 0) return 'last-admin';
            await conn.query('DELETE FROM users WHERE id = ?', [req.params.id]);
            return 'ok';
        });
        if (outcome === 'missing') return notFound(res, 'User');
        if (outcome === 'last-admin') return res.status(409).json({ message: 'Cannot delete the last administrator' });
        await audit(req, 'user.delete', 'user', req.params.id);
        res.json({ message: 'User deleted' });
    } catch (error) { handleError(res, error, 'user delete'); }
});

// Administrator helps a colleague who lost their phone: turns their two-factor authentication off and
// ends their sessions. They must enroll again (and are asked to if REQUIRE_ADMIN_MFA is on).
router.post('/:id/mfa/reset', async (req, res) => {
    try {
        const [result] = await pool.query(
            'UPDATE users SET mfa_enabled = 0, mfa_secret = NULL, mfa_recovery = NULL, mfa_last_step = NULL, token_version = token_version + 1 WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) return notFound(res, 'User');
        await audit(req, 'user.mfa_reset', 'user', req.params.id);
        res.json({ message: 'Two-factor authentication reset' });
    } catch (error) { handleError(res, error, 'user mfa reset'); }
});

module.exports = router;
