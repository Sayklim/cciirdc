// Append-only record of who did what. Writing the log never breaks the request that caused it.
const pool = require('./db');
const { logger } = require('./logger');

async function audit(req, action, entity = null, entityId = null, summary = null, userOverride = null) {
    try {
        const u = userOverride || req.user || {};
        await pool.query(
            'INSERT INTO audit_log (user_id, username, role, action, entity, entity_id, summary, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [u.id || null, u.username || null, u.role || null, action, entity, entityId == null ? null : String(entityId).slice(0, 100),
                summary ? String(summary).slice(0, 255) : null, (req.ip || '').slice(0, 64) || null]
        );
    } catch (error) {
        logger.error({ code: error.code, msg: error.message, action }, 'audit entry could not be written');
    }
}

module.exports = { audit };
