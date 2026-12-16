// Adds a real DATE column `published_at` (and an index) next to the free-text `date` in news, gallery
// and resources, and fills it by parsing the existing text. The text column is left untouched
// (rollback = ignore or drop the new column). Safe to re-run.
const { parseDisplayDate } = require('../dates');

const TABLES = ['news', 'gallery', 'resources'];

async function exists(pool, sql, params) {
    const [rows] = await pool.query(sql, params);
    return rows.length > 0;
}

async function up(pool) {
    for (const table of TABLES) {
        const hasColumn = await exists(pool,
            'SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?',
            [table, 'published_at']);
        if (!hasColumn) await pool.query(`ALTER TABLE ${table} ADD COLUMN published_at DATE NULL`);

        const hasIndex = await exists(pool,
            'SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ?',
            [table, `idx_${table}_published`]);
        if (!hasIndex) await pool.query(`ALTER TABLE ${table} ADD INDEX idx_${table}_published (published_at)`);

        const [rows] = await pool.query(`SELECT id, date, created_at FROM ${table} WHERE published_at IS NULL`);
        for (const row of rows) {
            const parsed = parseDisplayDate(row.date)
                || (row.created_at instanceof Date ? row.created_at.toISOString().slice(0, 10) : null);
            if (parsed) await pool.query(`UPDATE ${table} SET published_at = ? WHERE id = ?`, [parsed, row.id]);
        }
    }
}

module.exports = { up };
