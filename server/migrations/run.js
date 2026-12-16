// Minimal forward-only migration runner. Applies server/migrations/*.sql in name order and records
// each in `schema_migrations`, so every file runs once. Files must be idempotent where practical
// (CREATE TABLE IF NOT EXISTS) and contain plain statements each ending with ";" at the end of a line.
const fs = require('fs');
const path = require('path');

async function runMigrations(pool, dir = __dirname) {
    await pool.query(
        'CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(190) PRIMARY KEY, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4'
    );
    const [rows] = await pool.query('SELECT name FROM schema_migrations');
    const done = new Set(rows.map((r) => r.name));
    const files = fs.readdirSync(dir).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
    const applied = [];
    for (const file of files) {
        if (done.has(file)) continue;
        const sql = fs.readFileSync(path.join(dir, file), 'utf8')
            .split(/\r?\n/).filter((l) => !l.trim().startsWith('--')).join('\n');
        const statements = sql.split(/;\s*(?:\r?\n|$)/).map((s) => s.trim()).filter(Boolean);
        for (const statement of statements) await pool.query(statement);
        await pool.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
        applied.push(file);
    }
    return applied;
}

module.exports = { runMigrations };
