// Dependency-free MySQL/MariaDB dump and restore (no mysqldump needed on the host).
// The dump is plain SQL, one statement per line, gzip-compressed:  DROP/CREATE TABLE, then batched INSERTs.
// Used by tools/backup.js and tools/restore_check.js.
const fs = require('fs');
const zlib = require('zlib');
const crypto = require('crypto');
const readline = require('readline');
const { once } = require('events');

const MAX_STATEMENT_BYTES = 900 * 1024;
const q = (name) => `\`${String(name).replace(/`/g, '``')}\``;

// Keep dates, big numbers and JSON as text so the dump reproduces the stored values exactly.
const typeCast = (field, next) => {
    if (field.type === 'JSON') return field.string('utf8'); // JSON arrives as binary; decode as UTF-8 so Amharic survives
    if (['DATE', 'DATETIME', 'TIMESTAMP', 'TIME', 'NEWDECIMAL', 'DECIMAL', 'LONGLONG', 'YEAR'].includes(field.type)) return field.string();
    if (['BLOB', 'TINY_BLOB', 'MEDIUM_BLOB', 'LONG_BLOB'].includes(field.type) && field.charset === 63) return field.buffer();
    return next();
};

const literal = (conn, v) => (v === null || v === undefined ? 'NULL' : Buffer.isBuffer(v) ? `X'${v.toString('hex')}'` : typeof v === 'number' ? String(v) : conn.escape(String(v)));

async function listTables(conn) {
    const [rows] = await conn.query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
    return rows.map((r) => Object.values(r)[0]);
}

async function primaryKey(conn, table) {
    const [rows] = await conn.query("SELECT column_name AS c FROM information_schema.key_column_usage WHERE table_schema = DATABASE() AND table_name = ? AND constraint_name = 'PRIMARY' ORDER BY ordinal_position", [table]);
    return rows.map((r) => r.c);
}

/** Order-stable fingerprint of a table's contents (used to prove a restore is identical). */
async function tableDigest(conn, table) {
    const pk = await primaryKey(conn, table);
    const hash = crypto.createHash('sha256');
    let rows = 0; let offset = 0;
    for (;;) {
        const [page] = await conn.query({ sql: `SELECT * FROM ${q(table)} ${pk.length ? `ORDER BY ${pk.map(q).join(', ')}` : ''} LIMIT 500 OFFSET ${offset}`, typeCast });
        if (page.length === 0) break;
        for (const row of page) hash.update(JSON.stringify(Object.values(row).map((v) => (Buffer.isBuffer(v) ? v.toString('hex') : v)))).update('\n');
        rows += page.length; offset += page.length;
        if (page.length < 500) break;
    }
    return { rows, digest: hash.digest('hex') };
}

/** Writes a gzip SQL dump of every table to `file`. Returns { tables: { name: { rows, digest } } }. */
async function dumpDatabase(pool, file) {
    const conn = await pool.getConnection();
    const out = zlib.createGzip({ level: 9 });
    const sink = fs.createWriteStream(file, { mode: 0o600 });
    out.pipe(sink);
    const write = async (line) => { if (!out.write(`${line}\n`)) await once(out, 'drain'); };
    const result = { tables: {} };
    try {
        await conn.query('SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ');
        await conn.query('START TRANSACTION WITH CONSISTENT SNAPSHOT'); // one consistent point in time (InnoDB)
        const [[{ db }]] = await conn.query('SELECT DATABASE() AS db');
        await write(`-- CCIIRDC database dump (${db}) created ${new Date().toISOString()}`);
        await write("SET NAMES utf8mb4;");
        await write('SET FOREIGN_KEY_CHECKS=0;');
        for (const table of await listTables(conn)) {
            const [[create]] = await conn.query(`SHOW CREATE TABLE ${q(table)}`);
            await write(`DROP TABLE IF EXISTS ${q(table)};`);
            await write(`${create['Create Table'].replace(/\s*\r?\n\s*/g, ' ')};`);
            const pk = await primaryKey(conn, table);
            let offset = 0; let columns = null; let batch = []; let size = 0;
            const flush = async () => { if (batch.length) { await write(`INSERT INTO ${q(table)} (${columns}) VALUES ${batch.join(',')};`); batch = []; size = 0; } };
            for (;;) {
                const [page] = await conn.query({ sql: `SELECT * FROM ${q(table)} ${pk.length ? `ORDER BY ${pk.map(q).join(', ')}` : ''} LIMIT 200 OFFSET ${offset}`, typeCast });
                if (page.length === 0) break;
                columns = columns || Object.keys(page[0]).map(q).join(', ');
                for (const row of page) {
                    const values = `(${Object.values(row).map((v) => literal(conn, v)).join(',')})`;
                    if (size + values.length > MAX_STATEMENT_BYTES) await flush();
                    batch.push(values); size += values.length;
                }
                offset += page.length;
                if (page.length < 200) break;
            }
            await flush();
            result.tables[table] = await tableDigest(conn, table);
        }
        await write('SET FOREIGN_KEY_CHECKS=1;');
        await conn.query('COMMIT');
    } finally {
        out.end();
        await once(sink, 'finish');
        conn.release();
    }
    return result;
}

/** Replays a dump made by dumpDatabase into the database `pool` is connected to. */
async function restoreDump(pool, file) {
    const lines = readline.createInterface({ input: fs.createReadStream(file).pipe(zlib.createGunzip()), crlfDelay: Infinity });
    let statements = 0;
    for await (const line of lines) {
        const sql = line.trim();
        if (!sql || sql.startsWith('--')) continue;
        await pool.query(sql);
        statements++;
    }
    return statements;
}

const sha256File = (file) => new Promise((resolve, reject) => {
    const h = crypto.createHash('sha256');
    fs.createReadStream(file).on('data', (d) => h.update(d)).on('end', () => resolve(h.digest('hex'))).on('error', reject);
});

module.exports = { dumpDatabase, restoreDump, tableDigest, listTables, sha256File, q };
