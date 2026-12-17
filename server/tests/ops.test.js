// Release packaging, smoke test and certificate checker.
process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'cciirdc_test_ops';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-0123456789';
process.env.SITE_URL = 'https://site.example.test';
process.env.UPLOAD_DIR = require('path').join(require('os').tmpdir(), `cciirdc-ops-uploads-${process.pid}`);
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });

const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const tls = require('tls');
const { execFileSync } = require('child_process');
const mysql = require('mysql2/promise');
const AdmZip = require('adm-zip');

const built = fs.existsSync(path.join(__dirname, '..', 'dist', 'index.html'));
let server; let base; let pool;

before(async () => {
    const admin = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT) || 3306, user: process.env.DB_USER, password: process.env.DB_PASSWORD });
    await admin.query('DROP DATABASE IF EXISTS cciirdc_test_ops');
    await admin.query('CREATE DATABASE cciirdc_test_ops CHARACTER SET utf8mb4');
    await admin.end();
    pool = require('../db');
    for (const ddl of fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8').match(/CREATE TABLE IF NOT EXISTS[\s\S]*?;/g)) await pool.query(ddl);
    await require('../migrations/run').runMigrations(pool);
    server = http.createServer(require('../app'));
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
    server.close();
    await pool.end();
    const admin = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT) || 3306, user: process.env.DB_USER, password: process.env.DB_PASSWORD });
    await admin.query('DROP DATABASE IF EXISTS cciirdc_test_ops');
    await admin.end();
});

describe('smoke test', { skip: !built && 'frontend not built' }, () => {
    const { runSmoke } = require('../../scripts/smoke.cjs');
    test('passes against a healthy deployment', async () => {
        const lines = [];
        const r = await runSmoke(base, { log: (l) => lines.push(l) });
        assert.equal(r.failed, 0, lines.filter((l) => l.startsWith('✖')).join('\n'));
        assert.ok(lines.some((l) => l.includes('health endpoint reports ok')));
        assert.ok(lines.some((l) => l.includes('no secrets or source files are downloadable')));
    });
    test('fails when the site is unreachable', async () => {
        const lines = [];
        const down = await runSmoke('http://127.0.0.1:9', { log: (l) => lines.push(l) });
        assert.equal(down.ok, false);
        assert.ok(lines.some((l) => l.startsWith('✖ health endpoint reachable')));
    });
    test('flags a site that blocks all indexing (a staging copy is not the live site)', async () => {
        const script = `process.env.NOINDEX='true';process.env.NODE_ENV='test';process.env.DB_NAME='cciirdc_test_ops';
            const http=require('http');const {runSmoke}=require('../scripts/smoke.cjs');
            const s=http.createServer(require('./app'));s.listen(0,'127.0.0.1',async()=>{
              const lines=[];await runSmoke('http://127.0.0.1:'+s.address().port,{log:l=>lines.push(l)});
              console.log(lines.some(l=>l.includes('robots.txt blocks everything'))?'FLAGGED':'NOT FLAGGED');process.exit(0);});`;
        const r = require('child_process').spawnSync(process.execPath, ['-e', script], { cwd: path.join(__dirname, '..'), encoding: 'utf8', env: process.env, timeout: 60000 });
        assert.match(r.stdout, /FLAGGED/, r.stdout + r.stderr);
    });
});

describe('release package', () => {
    const { collectFiles, createRelease } = require('../../scripts/package-release.cjs');
    test('contains the application and nothing secret', async () => {
        // a throwaway project folder with forbidden files mixed in
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cciirdc-rel-'));
        const w = (f, c = 'x') => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), c); };
        w('package.json', JSON.stringify({ name: 's', version: '9.9.9' })); w('index.js'); w('dist/index.html', '<div id="root"></div>');
        w('routes/a.js'); w('tools/backup.js'); w('.env.example', 'JWT_SECRET=\n');
        w('.env', 'JWT_SECRET=supersecretvalue1234567890'); w('.env.production'); w('dump.sql'); w('old.zip'); w('server.log');
        w('node_modules/x/index.js'); w('uploads/photo.png'); w('backups/b/database.sql.gz'); w('tests/api.test.js'); w('seed_home.js'); w('export.js'); w('migrate.js'); w('key.pem');
        const files = collectFiles(dir);
        assert.deepEqual(files.sort(), ['.env.example', 'dist/index.html', 'index.js', 'package.json', 'routes/a.js', 'tools/backup.js']);

        const r = await createRelease({ outDir: path.join(dir, '_out'), dir, now: new Date('2026-03-04T05:06:07Z') });
        assert.match(path.basename(r.zipPath), /^cciirdc-9\.9\.9-20260304-050607-/);
        const zip = new AdmZip(r.zipPath);
        const names = zip.getEntries().map((e) => e.entryName).sort();
        assert.deepEqual(names, ['.env.example', 'RELEASE.json', 'dist/index.html', 'index.js', 'package.json', 'routes/a.js', 'tools/backup.js']);
        const manifest = JSON.parse(zip.readAsText('RELEASE.json'));
        assert.equal(manifest.version, '9.9.9');
        assert.equal(Object.keys(manifest.files).length, 6);
        assert.match(fs.readFileSync(`${r.zipPath}.sha256`, 'utf8'), new RegExp(r.sha256));
        fs.rmSync(dir, { recursive: true, force: true });
    });
    test('refuses to ship a build-less or secret-bearing tree', () => {
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cciirdc-rel2-'));
        fs.writeFileSync(path.join(dir, 'package.json'), '{}');
        assert.throws(() => collectFiles(dir), /build the frontend first/);
        fs.mkdirSync(path.join(dir, 'dist')); fs.writeFileSync(path.join(dir, 'dist', 'index.html'), 'x');
        fs.writeFileSync(path.join(dir, 'config.js'), 'const x = 1;\nJWT_SECRET=abcdefghijklmnop\n');
        assert.throws(() => collectFiles(dir), /looks like it contains a secret/);
        fs.rmSync(dir, { recursive: true, force: true });
    });
    test('the real server folder packs without secrets', { skip: !built && 'frontend not built' }, () => {
        const files = collectFiles();
        assert.ok(files.includes('index.js') && files.includes('dist/index.html') && files.includes('tools/backup.js') && files.includes('migrations/003_workflow_audit_media_mfa.js'));
        assert.equal(files.some((f) => /(^|\/)\.env$|node_modules|^tests\/|\.sql$|\.zip$|^uploads\//.test(f)), false);
    });
});

describe('certificate check', () => {
    const { checkCertificate } = require('../../scripts/check_ssl.cjs');
    test('reads expiry from a TLS server and reports it as untrusted when self-signed', async () => {
        let pem;
        try { pem = execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-keyout', '-', '-out', '-', '-days', '10', '-subj', '/CN=localhost'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
        catch { return; /* openssl not available: skip */ }
        const key = pem.match(/-----BEGIN PRIVATE KEY-----[\s\S]*?-----END PRIVATE KEY-----/)[0];
        const cert = pem.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/)[0];
        const srv = tls.createServer({ key, cert }, (s) => s.end());
        await new Promise((r) => srv.listen(0, '127.0.0.1', r));
        const r = await checkCertificate('127.0.0.1', { port: srv.address().port });
        srv.close();
        assert.ok(r.daysLeft >= 9 && r.daysLeft <= 10, `days left ${r.daysLeft}`);
        assert.equal(r.authorized, false);
    });
});
