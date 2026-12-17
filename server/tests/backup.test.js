// Backup and restore-check tools, against a throwaway local database (cciirdc_test_backup).
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-0123456789';
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });

const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');
const mysql = require('mysql2/promise');

const DB = 'cciirdc_test_backup';
const conn = { host: process.env.DB_HOST, port: Number(process.env.DB_PORT) || 3306, user: process.env.DB_USER, password: process.env.DB_PASSWORD };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cciirdc-backup-'));
const uploadDir = path.join(tmp, 'uploads'); const backupDir = path.join(tmp, 'backups');
let pool;

const { createBackup } = require('../tools/backup');
const { restoreCheck } = require('../tools/restore_check');
const { dumpDatabase } = require('../tools/dbdump');
const { restoreBackup } = require('../tools/restore');
const { anonymize } = require('../tools/anonymize_staging');

before(async () => {
    const admin = await mysql.createConnection(conn);
    await admin.query(`DROP DATABASE IF EXISTS ${DB}`);
    await admin.query(`CREATE DATABASE ${DB} CHARACTER SET utf8mb4`);
    await admin.end();
    pool = mysql.createPool({ ...conn, database: DB, connectionLimit: 4 });
    for (const ddl of fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8').match(/CREATE TABLE IF NOT EXISTS[\s\S]*?;/g)) await pool.query(ddl);

    const awkward = "Quote ' double \" backslash \\ newline\nline2 tab\t emoji 😀 Amharic ሰላም ዓለም null-byte-free % _ ; -- comment? /* x */";
    await pool.query('INSERT INTO news (id, title, title_am, description, content, image_url, date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        ['N-1', awkward, 'የኬሚካል ምርምር', null, 'x'.repeat(600 * 1024), 'data:image/png;base64,iVBORw0KGgo=', 'March 16, 2026']);
    await pool.query('INSERT INTO news (id, title, content) VALUES (?, ?, ?)', ['N-2', 'Second', 'y'.repeat(600 * 1024)]); // forces two INSERT batches
    await pool.query('INSERT INTO site_content (content_key, content_data) VALUES (?, ?)', ['home_content', JSON.stringify({ title: awkward, list: [1, 2, { a: null }] })]);
    await pool.query("INSERT INTO users (id, username, email, password_hash, role) VALUES ('U1', 'admin', 'a@example.test', '$2b$10$abcdefghijklmnopqrstuv', 'admin')");
    await pool.query('INSERT INTO feedback (id, name, rating) VALUES (?, ?, ?)', ['F-1', 'Ann', 5]);

    fs.mkdirSync(uploadDir, { recursive: true });
    fs.writeFileSync(path.join(uploadDir, 'a.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]));
    fs.writeFileSync(path.join(uploadDir, 'b.pdf'), '%PDF-1.4 test');
});
after(async () => {
    await pool.end();
    const admin = await mysql.createConnection(conn);
    await admin.query(`DROP DATABASE IF EXISTS ${DB}`);
    await admin.end();
    fs.rmSync(tmp, { recursive: true, force: true });
});

const check = (b) => restoreCheck({ backupDir: b.target, storeDir: path.join(backupDir, 'uploads-store'), connection: conn });

describe('backup and restore check', () => {
    test('a backup restores into an identical database', async () => {
        const b = await createBackup(pool, { dir: backupDir, uploadDir, keep: 5, now: new Date('2026-01-01T10:00:00Z') });
        assert.equal(b.tables, 7);
        assert.equal(b.uploads, 2);
        const manifest = JSON.parse(fs.readFileSync(path.join(b.target, 'manifest.json'), 'utf8'));
        assert.equal(manifest.database.tables.news.rows, 2);
        assert.ok(!JSON.stringify(manifest).includes(conn.password || '\u0000'), 'no credentials in the manifest');
        const r = await check(b);
        assert.deepEqual(r.problems, []);
        assert.equal(r.ok, true);
        assert.equal(r.tables, 7);
        // no leftover temporary databases
        const admin = await mysql.createConnection(conn);
        const [dbs] = await admin.query("SHOW DATABASES LIKE 'restore_check_%'");
        await admin.end();
        assert.equal(dbs.length, 0, 'the temporary database is removed');
    });

    test('the dump keeps awkward text, JSON and NULLs exactly', async () => {
        const file = path.join(tmp, 'direct.sql.gz');
        await dumpDatabase(pool, file);
        const sql = zlib.gunzipSync(fs.readFileSync(file)).toString('utf8');
        assert.ok(sql.includes('የኬሚካል ምርምር') && sql.includes('😀'));
        assert.equal(sql.split('\n').filter((l) => l && !l.startsWith('--')).every((l) => /;$/.test(l)), true, 'one complete statement per line');
        assert.ok((sql.match(/INSERT INTO `news`/g) || []).length >= 2, 'large tables are split into several statements');
    });

    test('a changed database file is detected', async () => {
        const b = await createBackup(pool, { dir: backupDir, uploadDir, keep: 5, now: new Date('2026-01-02T10:00:00Z') });
        const f = path.join(b.target, 'database.sql.gz');
        const bytes = fs.readFileSync(f); bytes[bytes.length - 12] ^= 0xff; fs.writeFileSync(f, bytes);
        const r = await check(b);
        assert.equal(r.ok, false);
        assert.match(r.problems[0], /checksum/);
    });

    test('a missing or altered uploaded file is detected', async () => {
        const b = await createBackup(pool, { dir: backupDir, uploadDir, keep: 5, now: new Date('2026-01-03T10:00:00Z') });
        fs.writeFileSync(path.join(backupDir, 'uploads-store', 'a.png'), 'tampered');
        fs.rmSync(path.join(backupDir, 'uploads-store', 'b.pdf'));
        const r = await check(b);
        assert.equal(r.ok, false);
        assert.ok(r.problems.some((p) => /a\.png.*checksum/.test(p)));
        assert.ok(r.problems.some((p) => /b\.pdf.*missing/.test(p)));
        fs.writeFileSync(path.join(backupDir, 'uploads-store', 'a.png'), fs.readFileSync(path.join(uploadDir, 'a.png')));
        fs.copyFileSync(path.join(uploadDir, 'b.pdf'), path.join(backupDir, 'uploads-store', 'b.pdf'));
    });

    test('changed data is caught when a table no longer matches its recorded fingerprint', async () => {
        const b = await createBackup(pool, { dir: backupDir, uploadDir, keep: 5, now: new Date('2026-01-04T10:00:00Z') });
        const mp = path.join(b.target, 'manifest.json');
        const m = JSON.parse(fs.readFileSync(mp, 'utf8')); m.database.tables.feedback.digest = '0'.repeat(64); fs.writeFileSync(mp, JSON.stringify(m));
        const r = await check(b);
        assert.equal(r.ok, false);
        assert.ok(r.problems.some((p) => /feedback.*differ/.test(p)));
    });

    test('old backups and unused stored uploads are pruned', async () => {
        fs.rmSync(path.join(uploadDir, 'b.pdf'));
        const b = await createBackup(pool, { dir: backupDir, uploadDir, keep: 2, now: new Date('2026-01-05T10:00:00Z') });
        const left = fs.readdirSync(backupDir).filter((n) => n.startsWith('cciirdc-')).sort();
        assert.deepEqual(left, ['cciirdc-20260104-100000', 'cciirdc-20260105-100000']);
        assert.equal(b.pruned, 3);
        // b.pdf is still referenced by the 2026-01-04 backup, so it stays until that one is pruned too
        assert.ok(fs.existsSync(path.join(backupDir, 'uploads-store', 'b.pdf')));
        await createBackup(pool, { dir: backupDir, uploadDir, keep: 1, now: new Date('2026-01-06T10:00:00Z') });
        assert.ok(!fs.existsSync(path.join(backupDir, 'uploads-store', 'b.pdf')), 'files no remaining backup refers to are removed');
    });

    test('the command line tools work end to end', () => {
        const env = { ...process.env, DB_NAME: DB, UPLOAD_DIR: uploadDir, BACKUP_DIR: path.join(tmp, 'cli-backups') };
        const run = (script, args = []) => spawnSync(process.execPath, [path.join(__dirname, '..', 'tools', script), ...args], { env, encoding: 'utf8', timeout: 120000 });
        const b = run('backup.js');
        assert.equal(b.status, 0, b.stdout + b.stderr);
        assert.match(b.stdout, /7 tables/);
        const r = run('restore_check.js');
        assert.equal(r.status, 0, r.stdout + r.stderr);
        assert.match(r.stdout, /RESTORE CHECK PASSED/);
        const none = spawnSync(process.execPath, [path.join(__dirname, '..', 'tools', 'restore_check.js'), '--dir', path.join(tmp, 'empty-dir-x')], { env, encoding: 'utf8' });
        assert.notEqual(none.status, 0);
    });

    test('disaster recovery restores into a new empty database only, and copies the uploads back', async () => {
        const b = await createBackup(pool, { dir: backupDir, uploadDir, keep: 10, now: new Date('2026-02-01T10:00:00Z') });
        const admin = await mysql.createConnection(conn);
        await admin.query('DROP DATABASE IF EXISTS cciirdc_test_restored');
        await admin.query('CREATE DATABASE cciirdc_test_restored CHARACTER SET utf8mb4');
        const freshUploads = path.join(tmp, 'restored-uploads');
        try {
            const r = await restoreBackup({ backupDir: b.target, storeDir: path.join(backupDir, 'uploads-store'), connection: conn, targetDb: 'cciirdc_test_restored', uploadDir: freshUploads });
            assert.equal(r.tables, 7);
            assert.equal(r.uploadsCopied, 1);
            assert.ok(fs.existsSync(path.join(freshUploads, 'a.png')));
            const restored = mysql.createPool({ ...conn, database: 'cciirdc_test_restored' });
            const [[row]] = await restored.query("SELECT title_am FROM news WHERE id = 'N-1'");
            assert.equal(row.title_am, 'የኬሚካል ምርምር');
            await restored.end();
            // a second restore into the same (now filled) database is refused
            await assert.rejects(() => restoreBackup({ backupDir: b.target, storeDir: path.join(backupDir, 'uploads-store'), connection: conn, targetDb: 'cciirdc_test_restored' }), /not empty/);
        } finally {
            await admin.query('DROP DATABASE IF EXISTS cciirdc_test_restored');
            await admin.end();
        }
    });

    test('staging anonymization removes personal data and replaces logins', async () => {
        await pool.query("INSERT INTO users (id, username, email, password_hash, role) VALUES ('U2', 'editor', 'real.person@ministry.example', 'oldhash', 'editor')");
        await pool.query("INSERT INTO feedback (id, name, email, message, rating) VALUES ('F-2', 'Real Name', 'real@example.com', 'private words', 4)");
        const lines = [];
        const { staffPassword } = await anonymize(pool, { log: (l) => lines.push(l) });
        assert.ok(staffPassword.length >= 10);
        const [users] = await pool.query('SELECT email, password_hash FROM users');
        assert.ok(users.every((u) => u.email.endsWith('@example.invalid') && u.password_hash !== 'oldhash'));
        const [fb] = await pool.query("SELECT name, email, message FROM feedback WHERE id = 'F-2'");
        assert.deepEqual(fb[0], { name: 'Visitor', email: 'visitor@example.invalid', message: 'Anonymized feedback text' });
        assert.ok(lines.some((l) => /skipped/.test(l)), 'tables that do not exist yet are skipped, not fatal');
    });

    test('anonymization refuses to run outside staging mode or without the database name', () => {
        const run = (extra, env = {}) => spawnSync(process.execPath, [path.join(__dirname, '..', 'tools', 'anonymize_staging.js'), ...extra], { env: { ...process.env, DB_NAME: DB, ...env }, encoding: 'utf8' });
        const noStaging = run(['--confirm', DB], { NOINDEX: 'false' });
        assert.equal(noStaging.status, 2); assert.match(noStaging.stderr, /not a staging copy/);
        const wrongName = run(['--confirm', 'something_else'], { NOINDEX: 'true' });
        assert.equal(wrongName.status, 2); assert.match(wrongName.stderr, /--confirm/);
    });
});
