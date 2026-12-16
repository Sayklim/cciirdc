// Authentication / authorization middleware.
// The token proves identity; the role is read from the database on every request so
// deleted users and role changes take effect immediately.
const jwt = require('jsonwebtoken');
const config = require('../config');
const pool = require('../db');
const { handleError } = require('../security');

const authenticateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization'] || '';
    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Access token required' });

    let payload;
    try {
        payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    } catch {
        return res.status(403).json({ message: 'Invalid or expired token' });
    }
    try {
        const [rows] = await pool.query('SELECT id, username, role FROM users WHERE id = ?', [payload.id]);
        if (rows.length === 0) return res.status(403).json({ message: 'Invalid or expired token' });
        req.user = { id: rows[0].id, username: rows[0].username, role: rows[0].role };
        res.set('Cache-Control', 'private, no-store'); // authenticated responses are never cached
        next();
    } catch (error) {
        handleError(res, error, 'auth');
    }
};

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Permission denied' });
    }
    next();
};

module.exports = { authenticateToken, authorizeRoles };
