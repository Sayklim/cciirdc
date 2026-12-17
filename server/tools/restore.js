// Disaster recovery: restores a backup into a NEW, EMPTY database and copies the uploaded files back.
//
//   node tools/restore.js --backup <name|latest> --target-db <new empty database> [--dir <backup folder>] [--uploads <UPLOAD_DIR>]
//
// It refuses to write into a database that already has tables, and verifies checksums before and after,
// so it cannot damage a running site. Afterwards point DB_NAME at the restored database and restart.
// Steps for a real recovery are in docs/RUNBOOK.md.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { restoreDump, tableDigest, listTables, sha256File } = require('./dbdump');
const { findBackup } = require('./restore_check');

async function restoreBackup({ backupDir, storeDir, connection, targetDb, uploadDir }) {
    const manifest = JSON.parse(await fs.promises.readFile(path.join(backupDir, 'manifest.json'), 'utf8'));
    const dumpFile = path.join(backupDir, manifest.database.file);
    if ((await sha256File(dumpFile)) !== manifest.database.sha256) throw new Error('the backup file is damaged (checksum mismatch); try an older backup');
    for (const [file, hash] of Object.entries(manifest.uploads)) {
        const f = path.join(storeDir, file);
        if (!fs.existsSync(f) || (await sha256File(f)) !== hash) throw new Error(`uploaded file ${file} is missing or damaged in the backup`);
    }

    const pool = await mysql.createPool({ ...connection, database: targetDb, connectionLimit: 2 });
    try {
        if ((await listTables(pool)).length > 0) throw new Error(`database ${targetDb} is not empty; create a new empty database and use that`);
        const statements = await restoreDump(pool, dumpFile);
        for (const [table, expected] of Object.entries(manifest.database.tables)) {
            const actual = await tableDigest(pool, table);
            if (actual.rows !== expected.rows || actual.digest !== expected.digest) throw new Error(`table ${table} did not restore identically`);
        }
        let copied = 0;
        if (uploadDir) {
            await fs.promises.mkdir(uploadDir, { recursive: true });
            for (const file of Object.keys(manifest.uploads)) {
                const to = path.join(uploadDir, file);
                if (!fs.existsSync(to)) { await fs.promises.copyFile(path.join(storeDir, file), to); copied++; }
            }
        }
        return { statements, tables: Object.keys(manifest.database.tables).length, uploadsCopied: copied, createdAt: manifest.createdAt };
    } finally { await pool.end(); }
}

module.exports = { restoreBackup };

if (require.main === module) {
    require('../config');
    const arg = (flag, fallback) => { const i = process.argv.indexOf(flag); return i > 0 ? process.argv[i + 1] : fallback; };
    const dir = path.resolve(arg('--dir', process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups')));
    const targetDb = arg('--target-db');
    if (!targetDb) { console.error('Usage: node tools/restore.js --backup <name|latest> --target-db <new empty database> [--uploads <folder>]'); process.exit(2); }
    findBackup(dir, arg('--backup', 'latest'))
        .then((backupDir) => restoreBackup({
            backupDir, storeDir: path.join(dir, 'uploads-store'), targetDb, uploadDir: arg('--uploads'),
            connection: { host: process.env.DB_HOST, port: Number(process.env.DB_PORT) || 3306, user: process.env.DB_USER, password: process.env.DB_PASSWORD },
        }).then((r) => ({ r, backupDir })))
        .then(({ r, backupDir }) => {
            console.log(`RESTORED ${path.basename(backupDir)} (made ${r.createdAt}) into ${targetDb}: ${r.tables} tables verified identical.`);
            if (arg('--uploads')) console.log(`  ${r.uploadsCopied} uploaded file(s) copied to ${arg('--uploads')}.`);
            console.log(`  Next: set DB_NAME=${targetDb}, restart the application, run the smoke test.`);
        })
        .catch((e) => { console.error('RESTORE FAILED:', e.message); process.exit(1); });
}
