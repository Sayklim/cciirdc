const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const config = require('../config');
const pool = require('../db');
const V = require('../validators');
const { authenticateToken } = require('../middleware/auth');
const { loginLimiter, loginIpLimiter, handleError } = require('../security');
const { badRequest, notFound } = require('./http');

const router = express.Router();
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', config.bcryptCost); // equalizes timing for unknown users

router.post('/login', loginIpLimiter, loginLimiter, async (req, res) => {
    // `passwordHash` is the legacy field name sent by older frontend builds; it carries the raw password.
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const parsed = V.validate(V.loginSchema, { username: body.username, password: body.password ?? body.passwordHash });
    if (!parsed.ok) return badRequest(res, 'Username and password are required');
    const { username, password } = parsed.data;

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
        const user = rows[0];
        const hash = user && user.password_hash && user.password_hash !== 'hashed_placeholder' ? user.password_hash : DUMMY_HASH;
        const isValid = await bcrypt.compare(password, hash);

        if (!user || hash === DUMMY_HASH || !isValid) {
            console.warn(`[auth] failed login for username length=${username.length} ip=${req.ip}`);
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role },
            config.jwtSecret,
            { algorithm: 'HS256', expiresIn: config.jwtExpiresIn }
        );
        res.json({
            user: { id: user.id, username: user.username, role: user.role, email: user.email },
            token,
        });
    } catch (error) {
        handleError(res, error, 'login');
    }
});

router.post('/set_password', authenticateToken, async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { userId, hash: newPassword } = body; // `hash` is the new raw password; it is hashed here
    if (typeof userId !== 'string' || !userId) return badRequest(res, 'userId is required');

    // Users can only change their own password unless they are admin
    if (req.user.id !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Unauthorized password change' });
    }
    const problem = V.checkPassword(newPassword, config.minPasswordLength);
    if (problem) return badRequest(res, problem);

    try {
        const serverHash = await bcrypt.hash(newPassword, config.bcryptCost);
        const [result] = await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [serverHash, userId]);
        if (result.affectedRows === 0) return notFound(res, 'User');
        res.json({ message: 'Security key updated successfully' });
    } catch (error) {
        handleError(res, error, 'set_password');
    }
});

module.exports = router;
