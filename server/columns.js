// Cached "does this column exist" lookups, so code keeps working while a migration has not been applied yet.
const pool = require('./db');
const cache = new Map();

async function hasColumn(table, column) {
    const key = `${table}.${column}`;
    if (!cache.has(key)) {
        cache.set(key, pool.query(
            'SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ? LIMIT 1',
            [table, column]
        ).then(([rows]) => rows.length > 0).catch(() => false));
    }
    return cache.get(key);
}
const clearColumnCache = () => cache.clear();

module.exports = { hasColumn, clearColumnCache };
