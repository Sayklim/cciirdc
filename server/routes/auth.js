const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const config = require('../config');
const pool = require('../db');
const V = require('../validators');
const mfa = require('../mfa');
const { audit } = require('../audit');
const { forRole } = require('../permissions');
const { authenticateToken, authenticateAllowMfaPending } = require('../middleware/auth');
const { loginLimiter, loginIpLimiter, mfaLimiter, handleError } = require('../security');
const { badRequest, notFound } = require('./http');
const { logger } = require('../logger');

const router = express.Router();
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', config.bcryptCost); // equalizes timing for unknown users

const publicUser = (u) => ({ id: u.id, username: u.username, role: u.role, email: u.email, mfaEnabled: !!u.mfa_enabled });

function issueSession(user) {
    return jwt.sign(
        { id: user.id, username: user.username, role: user.role, tv: user.token_version ?? 0 },
        config.jwtSecret, { algorithm: 'HS256', expiresIn: config.jwtExpiresIn }
    );
}
const mfaUnavailable = (res) => res.status(503).json({ message: 'Two-factor authentication is not available on this server' });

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
            logger.warn({ reqId: req.id, ip: req.ip, usernameLength: username.length }, 'failed login');
            await audit(req, 'auth.login_failed', 'user', user ? user.id : null, user ? null : 'unknown username', { username: user ? user.username : username.slice(0, 100) });
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (user.mfa_enabled) {
            if (!config.mfaKey) return mfaUnavailable(res);
            const mfaToken = jwt.sign({ id: user.id, purpose: 'mfa' }, config.jwtSecret, { algorithm: 'HS256', expiresIn: '5m' });
            return res.json({ mfaRequired: true, mfaToken });
        }

        await audit(req, 'auth.login', 'user', user.id, null, user);
        res.json({
            user: publicUser(user),
            token: issueSession(user),
            // Administrators must enroll when REQUIRE_ADMIN_MFA is on; the app then shows the setup screen.
            mfaEnrollmentRequired: config.requireAdminMfa && user.role === 'admin',
        });
    } catch (error) {
        handleError(res, error, 'login');
    }
});

// Second step of sign-in for accounts with two-factor authentication.
router.post('/mfa/verify', mfaLimiter, async (req, res) => {
    const { mfaToken, code } = req.body && typeof req.body === 'object' ? req.body : {};
    if (typeof mfaToken !== 'string' || typeof code !== 'string') return badRequest(res, 'Code is required');
    if (!config.mfaKey) return mfaUnavailable(res);
    let payload;
    try {
        payload = jwt.verify(mfaToken, config.jwtSecret, { algorithms: ['HS256'] });
    } catch {
        return res.status(401).json({ message: 'Sign-in expired. Start again.' });
    }
    if (payload.purpose !== 'mfa') return res.status(401).json({ message: 'Sign-in expired. Start again.' });

    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [payload.id]);
        const user = rows[0];
        if (!user || !user.mfa_enabled || !user.mfa_secret) return res.status(401).json({ message: 'Sign-in expired. Start again.' });

        let ok = false;
        const step = mfa.verifyTotp(mfa.decrypt(user.mfa_secret), code, user.mfa_last_step);
        if (step != null) {
            await pool.query('UPDATE users SET mfa_last_step = ? WHERE id = ?', [step, user.id]); // a code works only once
            ok = true;
        } else if (user.mfa_recovery) {
            const left = await mfa.consumeRecoveryCode(JSON.parse(user.mfa_recovery), code);
            if (left) {
                await pool.query('UPDATE users SET mfa_recovery = ? WHERE id = ?', [JSON.stringify(left), user.id]);
                await audit(req, 'auth.mfa_recovery_used', 'user', user.id, `${left.length} recovery codes left`, user);
                ok = true;
            }
        }
        if (!ok) {
            await audit(req, 'auth.mfa_failed', 'user', user.id, null, user);
            return res.status(401).json({ message: 'Invalid code' });
        }
        await audit(req, 'auth.login', 'user', user.id, 'with two-factor authentication', user);
        res.json({ user: publicUser(user), token: issueSession(user) });
    } catch (error) { handleError(res, error, 'mfa verify'); }
});

// Who am I, what may I do, and is two-factor authentication available/required?
router.get('/me', authenticateAllowMfaPending, async (req, res) => {
    try {
        let rows;
        try { [rows] = await pool.query('SELECT id, username, email, role, mfa_enabled FROM users WHERE id = ?', [req.user.id]); }
        catch (error) {
            if (error.code !== 'ER_BAD_FIELD_ERROR') throw error; // before migration 003
            [rows] = await pool.query('SELECT id, username, email, role FROM users WHERE id = ?', [req.user.id]);
        }
        res.json({
            user: publicUser(rows[0]),
            permissions: forRole(req.user.role),
            mfa: { available: !!config.mfaKey, required: config.requireAdminMfa && req.user.role === 'admin', enabled: !!rows[0].mfa_enabled },
            editorsCanPublish: config.editorsCanPublish,
        });
    } catch (error) { handleError(res, error, 'me'); }
});

router.post('/mfa/setup', authenticateAllowMfaPending, async (req, res) => {
    if (!config.mfaKey) return mfaUnavailable(res);
    if (req.user.mfaEnabled) return res.status(409).json({ message: 'Two-factor authentication is already on' });
    try {
        const secret = mfa.generateSecret();
        await pool.query('UPDATE users SET mfa_secret = ?, mfa_enabled = 0 WHERE id = ?', [mfa.encrypt(secret), req.user.id]);
        res.json({ secret, otpauthUri: mfa.otpauthUri(secret, req.user.username) });
    } catch (error) { handleError(res, error, 'mfa setup'); }
});

router.post('/mfa/enable', authenticateAllowMfaPending, mfaLimiter, async (req, res) => {
    if (!config.mfaKey) return mfaUnavailable(res);
    try {
        const [[user]] = await pool.query('SELECT mfa_secret, mfa_enabled FROM users WHERE id = ?', [req.user.id]);
        if (user.mfa_enabled) return res.status(409).json({ message: 'Two-factor authentication is already on' });
        if (!user.mfa_secret) return badRequest(res, 'Start the setup first');
        const step = mfa.verifyTotp(mfa.decrypt(user.mfa_secret), req.body && req.body.code);
        if (step == null) return res.status(400).json({ message: 'That code is not correct. Check the time on your phone and try again.' });
        const { codes, hashes } = await mfa.newRecoveryCodes();
        await pool.query('UPDATE users SET mfa_enabled = 1, mfa_recovery = ?, mfa_last_step = ? WHERE id = ?', [JSON.stringify(hashes), step, req.user.id]);
        await audit(req, 'auth.mfa_enabled', 'user', req.user.id);
        res.json({ recoveryCodes: codes }); // shown once; only hashes are stored
    } catch (error) { handleError(res, error, 'mfa enable'); }
});

router.post('/mfa/disable', authenticateToken, mfaLimiter, async (req, res) => {
    if (config.requireAdminMfa && req.user.role === 'admin') return res.status(403).json({ message: 'Two-factor authentication is required for administrators' });
    const { password, code } = req.body && typeof req.body === 'object' ? req.body : {};
    try {
        const [[user]] = await pool.query('SELECT * FROM users WHERE id = ?', [req.user.id]);
        if (!user.mfa_enabled) return res.status(409).json({ message: 'Two-factor authentication is not on' });
        if (typeof password !== 'string' || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ message: 'Invalid credentials' });
        const okCode = mfa.verifyTotp(mfa.decrypt(user.mfa_secret), code, user.mfa_last_step) != null
            || (user.mfa_recovery && (await mfa.consumeRecoveryCode(JSON.parse(user.mfa_recovery), code)) != null);
        if (!okCode) return res.status(401).json({ message: 'Invalid code' });
        await pool.query('UPDATE users SET mfa_enabled = 0, mfa_secret = NULL, mfa_recovery = NULL, mfa_last_step = NULL WHERE id = ?', [req.user.id]);
        await audit(req, 'auth.mfa_disabled', 'user', req.user.id);
        res.json({ message: 'Two-factor authentication turned off' });
    } catch (error) { handleError(res, error, 'mfa disable'); }
});

// Ends every session of the signed-in user (all devices), including this one.
router.post('/logout_all', authenticateToken, async (req, res) => {
    try {
        await pool.query('UPDATE users SET token_version = token_version + 1 WHERE id = ?', [req.user.id]);
        await audit(req, 'auth.logout_all', 'user', req.user.id);
        res.json({ message: 'Signed out everywhere' });
    } catch (error) { handleError(res, error, 'logout_all'); }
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
        // A password change ends all existing sessions of that user (token_version).
        let result;
        try { [result] = await pool.query('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?', [serverHash, userId]); }
        catch (error) {
            if (error.code !== 'ER_BAD_FIELD_ERROR') throw error; // before migration 003
            [result] = await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [serverHash, userId]);
        }
        if (result.affectedRows === 0) return notFound(res, 'User');
        await audit(req, 'user.password_changed', 'user', userId, userId === req.user.id ? 'own password' : 'by administrator');
        const body2 = { message: 'Security key updated successfully' };
        if (userId === req.user.id) {
            const [[me]] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
            body2.token = issueSession(me); // keeps this browser signed in
        }
        res.json(body2);
    } catch (error) { handleError(res, error, 'set_password'); }
});

module.exports = router;
