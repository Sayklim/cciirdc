// Creates a backup: a database dump plus a checksummed copy of the uploaded files.
//
//   node tools/backup.js [--dir <backup folder>] [--keep <number of backups to keep>]
//
// Folder layout (default <backup folder> = ./backups, or BACKUP_DIR):
//   cciirdc-YYYYMMDD-HHMMSS/database.sql.gz   the database
//   cciirdc-YYYYMMDD-HHMMSS/manifest.json     what is inside, with checksums (used by restore_check.js)
//   uploads-store/<file>                      every uploaded file (new ones are copied, files never change)
// Run it daily (cron / Plesk "Scheduled Tasks") and copy the folder OFF the server. A backup that has never
// been restored is only a hope: run tools/restore_check.js after the first backup and then regularly.
const fs = require('fs');
const path = require('path');
const config = require('../config');
const { dumpDatabase, sha256File } = require('./dbdump');
const pkg = require('../package.json');

const stamp = (d = new Date()) => d.toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');

async function listUploads(dir) {
    try { return (await fs.promises.readdir(dir, { withFileTypes: true })).filter((e) => e.isFile()).map((e) => e.name); }
    catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}

async function createBackup(pool, { dir, uploadDir, keep = 14, now = new Date() }) {
    const name = `cciirdc-${stamp(now)}`;
    const target = path.join(dir, name);
    const store = path.join(dir, 'uploads-store');
    await fs.promises.mkdir(target, { recursive: true });
    await fs.promises.mkdir(store, { recursive: true });

    const dumpFile = path.join(target, 'database.sql.gz');
    const { tables } = await dumpDatabase(pool, dumpFile);

    const uploads = {};
    for (const file of await listUploads(uploadDir)) {
        const from = path.join(uploadDir, file);
        const hash = await sha256File(from);
        const to = path.join(store, file);
        if (!fs.existsSync(to)) await fs.promises.copyFile(from, to);
        else if ((await sha256File(to)) !== hash) throw new Error(`stored copy of ${file} differs from the original`);
        uploads[file] = hash;
    }

    const manifest = {
        createdAt: now.toISOString(), appVersion: pkg.version,
        database: { file: 'database.sql.gz', sha256: await sha256File(dumpFile), bytes: fs.statSync(dumpFile).size, tables },
        uploads,
    };
    await fs.promises.writeFile(path.join(target, 'manifest.json'), JSON.stringify(manifest, null, 2), { mode: 0o600 });

    const pruned = await prune(dir, keep);
    return { name, target, tables: Object.keys(tables).length, rows: Object.values(tables).reduce((n, t) => n + t.rows, 0), uploads: Object.keys(uploads).length, bytes: manifest.database.bytes, pruned };
}

/** Keeps the newest `keep` backups; removes older ones and stored uploads that no remaining backup refers to. */
async function prune(dir, keep) {
    const backups = (await fs.promises.readdir(dir, { withFileTypes: true })).filter((e) => e.isDirectory() && /^cciirdc-\d{8}-\d{6}$/.test(e.name)).map((e) => e.name).sort();
    const old = backups.slice(0, Math.max(0, backups.length - keep));
    for (const b of old) await fs.promises.rm(path.join(dir, b), { recursive: true, force: true });
    const referenced = new Set();
    for (const b of backups.slice(old.length)) {
        try { Object.keys(JSON.parse(await fs.promises.readFile(path.join(dir, b, 'manifest.json'), 'utf8')).uploads).forEach((f) => referenced.add(f)); } catch { /* unreadable manifest: keep its files */ return old.length; }
    }
    for (const f of await listUploads(path.join(dir, 'uploads-store'))) if (!referenced.has(f)) await fs.promises.rm(path.join(dir, 'uploads-store', f), { force: true });
    return old.length;
}

module.exports = { createBackup, prune };

if (require.main === module) {
    const arg = (flag, fallback) => { const i = process.argv.indexOf(flag); return i > 0 ? process.argv[i + 1] : fallback; };
    const pool = require('../db');
    createBackup(pool, { dir: path.resolve(arg('--dir', process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups'))), uploadDir: config.uploadDir, keep: Number(arg('--keep', 14)) })
        .then(async (r) => {
            console.log(`Backup ${r.name} written to ${r.target}`);
            console.log(`  ${r.tables} tables, ${r.rows} rows, ${(r.bytes / 1024).toFixed(0)} KB compressed; ${r.uploads} uploaded files; ${r.pruned} old backup(s) removed`);
            console.log('  Next: copy the backup folder off this server, and run tools/restore_check.js to prove it can be restored.');
            await pool.end();
        })
        .catch(async (e) => { console.error('BACKUP FAILED:', e.message); await pool.end().catch(() => {}); process.exit(1); });
}
