// Moves images/documents stored as base64 data URLs inside the database into files in UPLOAD_DIR
// and replaces each value with a short /uploads/... URL.
//
//   node tools/migrate_media.js            dry run: reports what would change, writes nothing
//   node tools/migrate_media.js --apply    performs the migration
//
// BACK UP THE DATABASE FIRST. Run it against a staging copy before production. Files are named by
// the SHA-256 of their content (the same picture used twice is stored once) and every written file
// is read back and verified before the database is updated. Rollback: restore the database backup
// (the uploaded files can stay; nothing refers to them after a restore).
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { classify, decodeDataUrl } = require('../media');

const COLUMNS = [['news', 'image_url'], ['services', 'image_url'], ['gallery', 'image_url'], ['resources', 'url']];

async function migrateMedia(pool, { apply = false, uploadDir, log = () => {} } = {}) {
    const stats = { rows: 0, replaced: 0, skipped: 0, bytesBefore: 0, bytesAfter: 0, files: new Set(), written: 0, errors: [] };
    if (apply) await fs.promises.mkdir(uploadDir, { recursive: true });

    // Returns the new URL for a data URL, or null if it must be left alone.
    async function convert(value) {
        const buf = decodeDataUrl(value);
        if (!buf) return null;
        const info = classify(buf, buf.declaredMime);
        if (!info) { stats.skipped++; return null; }
        const hash = crypto.createHash('sha256').update(buf).digest('hex');
        const name = `m-${hash.slice(0, 32)}.${info.type}`;
        stats.files.add(name);
        stats.bytesBefore += value.length;
        stats.bytesAfter += `/uploads/${name}`.length;
        if (apply) {
            const target = path.join(uploadDir, name);
            if (!fs.existsSync(target)) {
                await fs.promises.writeFile(target, buf);
                stats.written++;
            }
            const back = await fs.promises.readFile(target);
            if (crypto.createHash('sha256').update(back).digest('hex') !== hash) {
                throw new Error(`verification failed for ${name}`);
            }
            // List it in the media library (best effort: the table exists after migration 003)
            try {
                await pool.query('INSERT IGNORE INTO media (id, url, original_name, mime, kind, size, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [`MED-${hash.slice(0, 32)}`, `/uploads/${name}`, name, info.mime, info.kind, buf.length, 'migration']);
            } catch { /* media table not available yet */ }
        }
        stats.replaced++;
        return `/uploads/${name}`;
    }

    async function walk(node) {
        if (typeof node === 'string') return (await convert(node)) ?? node;
        if (Array.isArray(node)) { const out = []; for (const x of node) out.push(await walk(x)); return out; }
        if (node && typeof node === 'object') {
            const out = {};
            for (const [k, v] of Object.entries(node)) out[k] = await walk(v);
            return out;
        }
        return node;
    }

    for (const [table, column] of COLUMNS) {
        const [rows] = await pool.query(`SELECT id, ${column} AS value FROM ${table} WHERE ${column} LIKE 'data:%'`);
        for (const row of rows) {
            stats.rows++;
            try {
                const next = await convert(row.value);
                if (next && apply) await pool.query(`UPDATE ${table} SET ${column} = ? WHERE id = ?`, [next, row.id]);
                log(`${table}.${column} ${row.id}: ${next ? 'ok' : 'skipped'}`);
            } catch (error) { stats.errors.push(`${table}.${column} ${row.id}: ${error.message}`); }
        }
    }

    const [contentRows] = await pool.query('SELECT content_key, content_data FROM site_content');
    for (const row of contentRows) {
        const original = typeof row.content_data === 'string' ? JSON.parse(row.content_data) : row.content_data;
        if (!JSON.stringify(original).includes('"data:')) continue;
        stats.rows++;
        try {
            const before = stats.replaced;
            const next = await walk(original);
            if (apply && stats.replaced > before) {
                await pool.query('UPDATE site_content SET content_data = ? WHERE content_key = ?', [JSON.stringify(next), row.content_key]);
            }
            log(`site_content ${row.content_key}: ${stats.replaced - before} value(s)`);
        } catch (error) { stats.errors.push(`site_content ${row.content_key}: ${error.message}`); }
    }

    return { ...stats, files: stats.files.size };
}

module.exports = { migrateMedia };

if (require.main === module) {
    const config = require('../config');
    const pool = require('../db');
    const apply = process.argv.includes('--apply');
    migrateMedia(pool, { apply, uploadDir: config.uploadDir, log: (m) => console.log(' ', m) })
        .then((r) => {
            const mb = (n) => (n / 1024 / 1024).toFixed(2);
            console.log(`\n${apply ? 'APPLIED' : 'DRY RUN (nothing written)'}`);
            console.log(`rows with embedded files: ${r.rows}; values replaced: ${r.replaced}; unsupported (left as is): ${r.skipped}`);
            console.log(`distinct files: ${r.files}; database text before: ${mb(r.bytesBefore)} MB, after: ${mb(r.bytesAfter)} MB`);
            if (apply) console.log(`files written: ${r.written}; upload folder: ${config.uploadDir}`);
            if (r.errors.length) { console.log('ERRORS:'); r.errors.forEach((e) => console.log('  ' + e)); process.exitCode = 1; }
            return pool.end();
        })
        .catch((e) => { console.error('Failed:', e.message); process.exit(1); });
}
