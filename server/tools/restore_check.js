// Proves a backup can be restored: restores it into a temporary database, compares every table with the
// fingerprints recorded at backup time, checks the uploaded files, then removes the temporary database.
//
//   node tools/restore_check.js [--backup <backup name or folder>|latest] [--dir <backup folder>] [--target-db <existing EMPTY database>]
//
// Needs permission to CREATE DATABASE (or pass --target-db with an empty database you may write to).
// It never touches the live database. Exit code 0 = the backup is good; anything else = do not trust it.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { restoreDump, tableDigest, listTables, sha256File, q } = require('./dbdump');

async function findBackup(dir, which) {
    if (which && which !== 'latest') return fs.existsSync(which) ? path.resolve(which) : path.join(dir, which);
    const names = (await fs.promises.readdir(dir)).filter((n) => /^cciirdc-\d{8}-\d{6}$/.test(n)).sort();
    if (names.length === 0) throw new Error(`no backups found in ${dir}`);
    return path.join(dir, names[names.length - 1]);
}

async function restoreCheck({ backupDir, storeDir, connection, targetDb }) {
    const problems = [];
    const manifest = JSON.parse(await fs.promises.readFile(path.join(backupDir, 'manifest.json'), 'utf8'));
    const dumpFile = path.join(backupDir, manifest.database.file);

    if ((await sha256File(dumpFile)) !== manifest.database.sha256) {
        return { ok: false, problems: ['the database file does not match its recorded checksum (damaged or altered)'], tables: 0 };
    }

    const admin = await mysql.createConnection(connection);
    const tempName = targetDb || `restore_check_${Date.now()}`;
    const created = !targetDb;
    let checked = 0;
    try {
        if (created) await admin.query(`CREATE DATABASE ${q(tempName)} CHARACTER SET utf8mb4`);
        const restored = await mysql.createPool({ ...connection, database: tempName, connectionLimit: 2 });
        try {
            if ((await listTables(restored)).length > 0) throw new Error(`target database ${tempName} is not empty`);
            await restoreDump(restored, dumpFile);
            const have = await listTables(restored);
            for (const [table, expected] of Object.entries(manifest.database.tables)) {
                if (!have.includes(table)) { problems.push(`table ${table} is missing after restore`); continue; }
                const actual = await tableDigest(restored, table);
                if (actual.rows !== expected.rows) problems.push(`table ${table}: ${actual.rows} rows restored, ${expected.rows} expected`);
                else if (actual.digest !== expected.digest) problems.push(`table ${table}: contents differ from the backup`);
                checked++;
            }
            for (const t of have) if (!manifest.database.tables[t]) problems.push(`unexpected table ${t} after restore`);
        } finally { await restored.end(); }
    } finally {
        if (created) await admin.query(`DROP DATABASE IF EXISTS ${q(tempName)}`).catch(() => {});
        await admin.end();
    }

    for (const [file, hash] of Object.entries(manifest.uploads)) {
        const f = path.join(storeDir, file);
        if (!fs.existsSync(f)) problems.push(`uploaded file ${file} is missing from the backup`);
        else if ((await sha256File(f)) !== hash) problems.push(`uploaded file ${file} does not match its checksum`);
    }
    return { ok: problems.length === 0, problems, tables: checked, uploads: Object.keys(manifest.uploads).length, createdAt: manifest.createdAt };
}

module.exports = { restoreCheck, findBackup };

if (require.main === module) {
    require('../config'); // loads .env
    const arg = (flag, fallback) => { const i = process.argv.indexOf(flag); return i > 0 ? process.argv[i + 1] : fallback; };
    const dir = path.resolve(arg('--dir', process.env.BACKUP_DIR || path.join(__dirname, '..', 'backups')));
    findBackup(dir, arg('--backup', 'latest'))
        .then((backupDir) => restoreCheck({
            backupDir, storeDir: path.join(dir, 'uploads-store'), targetDb: arg('--target-db'),
            connection: { host: process.env.DB_HOST, port: Number(process.env.DB_PORT) || 3306, user: process.env.DB_USER, password: process.env.DB_PASSWORD },
        }).then((r) => ({ r, backupDir })))
        .then(({ r, backupDir }) => {
            if (r.ok) { console.log(`RESTORE CHECK PASSED for ${path.basename(backupDir)} (made ${r.createdAt}): ${r.tables} tables identical, ${r.uploads} uploaded files verified.`); }
            else { console.error(`RESTORE CHECK FAILED for ${path.basename(backupDir)}:`); r.problems.forEach((p) => console.error('  - ' + p)); process.exit(1); }
        })
        .catch((e) => { console.error('RESTORE CHECK FAILED:', e.message); process.exit(1); });
}
