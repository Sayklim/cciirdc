// Authentication / authorization middleware.
// The token proves identity; the role, session version and MFA state are read from the database on
// every request, so deleted users, role changes, password changes and MFA resets take effect at once.
const jwt = require('jsonwebtoken');
const config = require('../config');
const pool = require('../db');
const { handleError } = require('../security');
const { can } = require('../permissions');

function makeAuthenticator({ allowMfaPending }) {
    return async (req, res, next) => {
        const authHeader = req.headers['authorization'] || '';
        const [scheme, token] = authHeader.split(' ');
        if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Access token required' });

        let payload;
        try {
            payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
        } catch {
            return res.status(403).json({ message: 'Invalid or expired token' });
        }
        if (payload.purpose) return res.status(403).json({ message: 'Invalid or expired token' }); // e.g. a half-finished MFA sign-in
        try {
            let rows;
            try {
                [rows] = await pool.query('SELECT id, username, role, token_version, mfa_enabled FROM users WHERE id = ?', [payload.id]);
            } catch (error) {
                // Migration 003 not applied yet: behave like before it (no session versions, no MFA)
                if (error.code !== 'ER_BAD_FIELD_ERROR') throw error;
                [rows] = await pool.query('SELECT id, username, role FROM users WHERE id = ?', [payload.id]);
                rows = rows.map((r) => ({ ...r, token_version: 0, mfa_enabled: 0 }));
            }
            if (rows.length === 0 || (payload.tv ?? 0) !== rows[0].token_version) {
                return res.status(403).json({ message: 'Invalid or expired token' });
            }
            const u = rows[0];
            req.user = { id: u.id, username: u.username, role: u.role, mfaEnabled: !!u.mfa_enabled };
            res.set('Cache-Control', 'private, no-store'); // authenticated responses are never cached
            if (config.requireAdminMfa && u.role === 'admin' && !u.mfa_enabled && !allowMfaPending) {
                return res.status(403).json({ message: 'Set up two-factor authentication to continue', code: 'MFA_ENROLLMENT_REQUIRED' });
            }
            next();
        } catch (error) {
            handleError(res, error, 'auth');
        }
    };
}

const authenticateToken = makeAuthenticator({ allowMfaPending: false });
/** Same, but lets an administrator who still has to enroll in MFA reach the enrollment endpoints. */
const authenticateAllowMfaPending = makeAuthenticator({ allowMfaPending: true });

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Permission denied' });
    }
    next();
};

/** Checks a named permission from permissions.js. */
const requirePermission = (permission) => (req, res, next) => {
    if (!req.user || !can(req.user.role, permission)) return res.status(403).json({ message: 'Permission denied' });
    next();
};

module.exports = { authenticateToken, authenticateAllowMfaPending, authorizeRoles, requirePermission };
