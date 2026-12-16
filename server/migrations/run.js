// Minimal forward-only migration runner. Applies server/migrations/*.sql in name order and records
// each in `schema_migrations`, so every file runs once. `.sql` files contain plain statements each ending
// with ";" at the end of a line; `.js` files export `async up(pool)`. Make them idempotent where practical.
const fs = require('fs');
const path = require('path');

async function runMigrations(pool, dir = __dirname) {
    await pool.query(
        'CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(190) PRIMARY KEY, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
    );
    const [rows] = await pool.query('SELECT name FROM schema_migrations');
    const done = new Set(rows.map((r) => r.name));
    const files = fs.readdirSync(dir).filter((f) => /^\d+.*\.(sql|js)$/.test(f)).sort();
    const applied = [];
    for (const file of files) {
        if (done.has(file)) continue;
        if (file.endsWith('.js')) {
            await require(path.join(dir, file)).up(pool);
        } else {
            const sql = fs.readFileSync(path.join(dir, file), 'utf8')
                .split(/\r?\n/).filter((l) => !l.trim().startsWith('--')).join('\n');
            const statements = sql.split(/;\s*(?:\r?\n|$)/).map((s) => s.trim()).filter(Boolean);
            for (const statement of statements) {
                try { await pool.query(statement); } catch (error) {
                    // Re-running a half-applied migration: ignore "already exists" for columns/indexes
                    if (!['ER_DUP_FIELDNAME', 'ER_DUP_KEYNAME'].includes(error.code)) throw error;
                }
            }
        }
        await pool.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
        applied.push(file);
    }
    return applied;
}

module.exports = { runMigrations };
