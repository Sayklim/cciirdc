// Version history: a snapshot of an item after every change, so mistakes can be undone.
const pool = require('./db');

const OMITTED = '[embedded file omitted]';

// Old content may hold whole images as base64 text; do not copy those into every snapshot.
function lean(value) {
    if (typeof value === 'string') return value.startsWith('data:') && value.length > 200 ? OMITTED : value;
    if (Array.isArray(value)) return value.map(lean);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, lean(v)]));
    return value;
}

async function recordRevision(conn, entity, entityId, action, status, snapshot, user = {}) {
    await (conn || pool).query(
        'INSERT INTO content_revisions (entity, entity_id, action, status, snapshot, user_id, username) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [entity, String(entityId).slice(0, 100), action, status || null, JSON.stringify(lean(snapshot)), user.id || null, user.username || null]
    );
}

module.exports = { recordRevision, lean, OMITTED };
