// Builds the website and packs everything that must be uploaded to the server into one zip file.
//
//   node scripts/package-release.cjs [--no-build]
//
// Output: releases/cciirdc-<version>-<date>-<commit>.zip  (+ .sha256).  Unzip it into the application folder on
// the host (see docs/RUNBOOK.md). The zip never contains .env files, node_modules, uploads, backups, database
// dumps or test files; the script refuses to finish if a secret-looking file or text slips in.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { ZipArchive } = require('archiver');

const root = path.resolve(__dirname, '..');
const serverDir = path.join(root, 'server');

// Paths (relative to server/) that are never shipped
const EXCLUDE_DIRS = new Set(['node_modules', 'uploads', 'backups', 'tests', '.git', 'releases']);
const EXCLUDE_FILE = [/^\.env(\..*)?$/i, /\.(sql|zip|log|pem|key|bak|sqlite)$/i, /^(seed_.*|export.*|check_content|migrate)\.js$/, /^\.node-version$/i, /^axe\.min\.js$/];
const ALLOW_FILE = [/^\.env\.example$/i];
const SECRET_TEXT = [/-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, /^\s*(JWT_SECRET|DB_PASSWORD|MFA_KEY)\s*=\s*[^\s#]{8,}/m];

function walk(dir, rel = '') {
    const out = [];
    for (const entry of fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
        const r = rel ? `${rel}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
            if (EXCLUDE_DIRS.has(entry.name)) continue;
            out.push(...walk(dir, r));
        } else if (entry.isFile()) {
            if (ALLOW_FILE.some((p) => p.test(entry.name))) { out.push(r); continue; }
            if (EXCLUDE_FILE.some((p) => p.test(entry.name))) continue;
            out.push(r);
        }
    }
    return out;
}

const sha256 = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/** Files to ship (relative to server/). Throws if the build is missing or a secret-looking file is present. */
function collectFiles(dir = serverDir) {
    if (!fs.existsSync(path.join(dir, 'dist', 'index.html'))) throw new Error('server/dist/index.html is missing: build the frontend first (run without --no-build)');
    const files = walk(dir);
    for (const f of files) {
        const abs = path.join(dir, f);
        if (/\.env$/i.test(f) || /(^|\/)id_rsa/.test(f)) throw new Error(`refusing to ship ${f}`);
        if (/\.(js|json|html|css|txt|md|example|sql)$/i.test(f) && fs.statSync(abs).size < 1024 * 1024) {
            const text = fs.readFileSync(abs, 'utf8');
            for (const re of SECRET_TEXT) if (re.test(text) && !/\.env\.example$/.test(f)) throw new Error(`${f} looks like it contains a secret`);
        }
    }
    return files;
}

function git(args) { try { return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim(); } catch { return ''; } }

async function createRelease({ outDir = path.join(root, 'releases'), dir = serverDir, now = new Date() } = {}) {
    const files = collectFiles(dir);
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    const commit = git(['rev-parse', '--short', 'HEAD']) || 'nogit';
    const dirty = git(['status', '--porcelain']) !== '';
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\..+/, '').replace('T', '-');
    const name = `cciirdc-${pkg.version}-${stamp}-${commit}${dirty ? '-dirty' : ''}`;
    fs.mkdirSync(outDir, { recursive: true });
    const zipPath = path.join(outDir, `${name}.zip`);

    const manifest = {
        name, version: pkg.version, commit, uncommittedChanges: dirty, builtAt: now.toISOString(), node: 'Node.js 20 or newer',
        after_unzip: ['npm ci --omit=dev (in this folder)', 'set environment variables (see .env.example)', 'restart the application', 'node scripts/smoke.cjs <site address> from any computer'],
        files: Object.fromEntries(files.map((f) => [f, sha256(path.join(dir, f))])),
    };

    await new Promise((resolve, reject) => {
        const out = fs.createWriteStream(zipPath);
        const zip = new ZipArchive({ zlib: { level: 9 } });
        out.on('close', resolve); zip.on('error', reject); zip.pipe(out);
        for (const f of files) zip.file(path.join(dir, f), { name: f, date: new Date('2020-01-01T00:00:00Z') }); // fixed timestamps inside the zip
        zip.append(JSON.stringify(manifest, null, 2), { name: 'RELEASE.json', date: new Date('2020-01-01T00:00:00Z') });
        zip.finalize();
    });
    const digest = sha256(zipPath);
    fs.writeFileSync(`${zipPath}.sha256`, `${digest}  ${path.basename(zipPath)}\n`);
    return { zipPath, name, files: files.length, bytes: fs.statSync(zipPath).size, sha256: digest, commit, dirty };
}

module.exports = { collectFiles, createRelease };

if (require.main === module) {
    (async () => {
        if (!process.argv.includes('--no-build')) {
            console.log('Building the frontend (this replaces server/dist)...');
            execFileSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
        }
        const r = await createRelease();
        console.log(`\nRelease ${r.name}`);
        console.log(`  ${r.files} files, ${(r.bytes / 1024 / 1024).toFixed(1)} MB  ->  ${r.zipPath}`);
        console.log(`  SHA-256 ${r.sha256}`);
        if (r.dirty) console.log('  WARNING: there are uncommitted changes. Commit first so this release can be traced to its code.');
    })().catch((e) => { console.error('RELEASE FAILED:', e.message); process.exit(1); });
}
