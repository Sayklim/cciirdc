// API tests. They run against a throwaway local database (cciirdc_test) that this file
// drops and recreates. They refuse to run against any other database name.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true }); // DB host/user only; DB_NAME is forced below
process.env.DB_NAME = 'cciirdc_test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-0123456789';
process.env.NODE_ENV = 'test';
process.env.JSON_LIMIT = '100kb';
process.env.BCRYPT_COST = '4'; // fast hashing for tests only
process.env.SITE_URL = 'https://site.example.test';
process.env.MFA_KEY = 'test-mfa-key-test-mfa-key-test-mfa-key-1234';
process.env.UPLOAD_DIR = require('path').join(require('os').tmpdir(), `cciirdc-test-uploads-${process.pid}`);

const { test, before, after, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const request = require('supertest');
const { runMigrations } = require('../migrations/run');

assert.equal(process.env.DB_NAME, 'cciirdc_test', 'tests must only use the test database');

let app; let pool;
const PW = 'correct-horse-battery';

async function setupDatabase() {
    const admin = await mysql.createConnection({
        host: process.env.DB_HOST, port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER, password: process.env.DB_PASSWORD, multipleStatements: true,
    });
    await admin.query('DROP DATABASE IF EXISTS `cciirdc_test`');
    await admin.query('CREATE DATABASE `cciirdc_test` CHARACTER SET utf8mb4');
    await admin.query('USE `cciirdc_test`');
    const sql = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
    const tables = sql.match(/CREATE TABLE IF NOT EXISTS[\s\S]*?;/g);
    assert.ok(tables && tables.length === 7, 'expected 7 tables in schema.sql');
    for (const ddl of tables) await admin.query(ddl);
    await admin.end();
}

async function seedUser(id, username, role) {
    const hash = await bcrypt.hash(PW, 4);
    await pool.query('INSERT INTO users (id, username, email, password_hash, role) VALUES (?, ?, ?, ?, ?)',
        [id, username, `${username}@example.test`, hash, role]);
}
const login = (username, password = PW) => request(app).post('/api/auth/login').send({ username, password });
async function tokenFor(username) {
    const res = await login(username);
    assert.equal(res.status, 200);
    return res.body.token;
}
const auth = (t) => ({ Authorization: `Bearer ${t}` });

before(async () => {
    await setupDatabase();
    app = require('../index');
    pool = require('../db');
    assert.deepEqual(await runMigrations(pool), ['001_contact_messages.sql', '002_published_at.js', '003_workflow_audit_media_mfa.js']);
    require('../columns').clearColumnCache();
    assert.deepEqual(await runMigrations(pool), [], 'migrations are applied once');
    await seedUser('USR-A', 'admin1', 'admin');
    await seedUser('USR-E', 'editor1', 'editor');
    await seedUser('USR-G', 'guest1', 'guest');
});
after(async () => {
    await pool.end();
    fs.rmSync(process.env.UPLOAD_DIR, { recursive: true, force: true });
});

describe('configuration', () => {
    test('server refuses a weak JWT secret', () => {
        const r = spawnSync(process.execPath, ['-e', "require('./config')"], {
            cwd: path.join(__dirname, '..'), env: { ...process.env, JWT_SECRET: 'short' }, encoding: 'utf8',
        });
        assert.equal(r.status, 1);
        assert.match(r.stderr, /at least 32/);
    });
    test('server refuses a missing JWT secret', () => {
        const r = spawnSync(process.execPath, ['-e', "require('./config')"], {
            cwd: path.join(__dirname, '..'), env: { ...process.env, JWT_SECRET: '' }, encoding: 'utf8',
        });
        assert.equal(r.status, 1);
        assert.match(r.stderr, /not set/);
    });
});

describe('health, headers, cors', () => {
    test('health is ok', async () => {
        const r = await request(app).get('/api/health');
        assert.equal(r.status, 200);
        assert.equal(r.body.status, 'ok');
    });
    test('security headers present, x-powered-by hidden', async () => {
        const r = await request(app).get('/api/health');
        assert.ok(r.headers['content-security-policy'].includes("default-src 'self'"));
        assert.equal(r.headers['x-content-type-options'], 'nosniff');
        assert.equal(r.headers['x-powered-by'], undefined);
    });
    test('cors allows only listed origins', async () => {
        const bad = await request(app).get('/api/health').set('Origin', 'https://evil.example');
        assert.equal(bad.headers['access-control-allow-origin'], undefined);
        const ok = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
        assert.equal(ok.headers['access-control-allow-origin'], 'http://localhost:5173');
    });
    test('oversized body returns 413 without details', async () => {
        const r = await request(app).post('/api/feedback').send({ message: 'x'.repeat(200_000) });
        assert.equal(r.status, 413);
    });
});

describe('authentication', () => {
    test('valid login returns token and user, no hash', async () => {
        const r = await login('admin1');
        assert.equal(r.status, 200);
        assert.equal(r.body.user.role, 'admin');
        assert.ok(r.body.token);
        assert.equal(JSON.stringify(r.body).includes('password'), false);
    });
    test('legacy passwordHash field still works', async () => {
        const r = await request(app).post('/api/auth/login').send({ username: 'admin1', passwordHash: PW });
        assert.equal(r.status, 200);
    });
    test('wrong password and unknown user get the same generic 401', async () => {
        const a = await login('admin1', 'wrong-password-1');
        const b = await login('nobody-here', 'wrong-password-1');
        assert.equal(a.status, 401); assert.equal(b.status, 401);
        assert.deepEqual(a.body, b.body);
    });
    test('missing fields return 400', async () => {
        assert.equal((await request(app).post('/api/auth/login').send({})).status, 400);
    });
    test('login is rate limited per user after repeated failures', async () => {
        let last;
        for (let i = 0; i < 11; i++) last = await login('ratelimited-user', 'bad-password-x');
        assert.equal(last.status, 429);
    });
    test('no token = 401, garbage token = 403', async () => {
        assert.equal((await request(app).get('/api/users')).status, 401);
        assert.equal((await request(app).get('/api/users').set(auth('garbage'))).status, 403);
    });
    test('token signed with another secret is rejected', async () => {
        const jwt = require('jsonwebtoken');
        const forged = jwt.sign({ id: 'USR-A', username: 'admin1', role: 'admin' }, 'x'.repeat(40));
        assert.equal((await request(app).get('/api/users').set(auth(forged))).status, 403);
    });
    test('alg=none token is rejected', async () => {
        const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
        const none = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ id: 'USR-A', role: 'admin' })}.`;
        assert.equal((await request(app).get('/api/users').set(auth(none))).status, 403);
    });
});

describe('role enforcement and records', () => {
    test('editor drafts, admin publishes and trashes; unknown ids -> 404', async () => {
        const ed = await tokenFor('editor1'); const ad = await tokenFor('admin1');
        const c = await request(app).post('/api/news').set(auth(ed)).send({ id: 'N-1', title: 'Title', titleAm: 'አርዕስት' });
        assert.equal(c.status, 201);
        assert.equal(c.body.status, 'draft', 'editors create drafts');
        const dup = await request(app).post('/api/news').set(auth(ed)).send({ id: 'N-1', title: 'Again' });
        assert.equal(dup.status, 409);
        assert.equal(JSON.stringify(dup.body).includes('ER_'), false);
        assert.equal((await request(app).get('/api/news/N-1')).status, 404, 'drafts are not public');
        const u = await request(app).put('/api/news/N-1').set(auth(ed)).send({ title: 'Changed', title_am: 'ተቀይሯል' });
        assert.equal(u.status, 200);
        assert.equal((await request(app).put('/api/news/N-1').set(auth(ed)).send({ title: 'Changed', status: 'published' })).status, 403, 'editors cannot publish');
        assert.equal((await request(app).put('/api/news/N-1').set(auth(ed)).send({ title: 'Changed', status: 'in_review' })).status, 200);
        const pub = await request(app).put('/api/news/N-1').set(auth(ad)).send({ title: 'Changed', title_am: 'ተቀይሯል', status: 'published' });
        assert.equal(pub.status, 200);
        const got = await request(app).get('/api/news/N-1');
        assert.equal(got.body.title, 'Changed'); assert.equal(got.body.title_am, 'ተቀይሯል');
        assert.equal((await request(app).put('/api/news/N-1').set(auth(ed)).send({ title: 'Sneaky edit' })).status, 403, 'editors cannot change published items');
        assert.equal((await request(app).delete('/api/news/N-1').set(auth(ed))).status, 403);
        assert.equal((await request(app).delete('/api/news/N-1').set(auth(ad))).status, 200);
        assert.equal((await request(app).get('/api/news/N-1')).status, 404, 'trashed items are not public');
        assert.equal((await request(app).delete('/api/news/N-1').set(auth(ad))).status, 404);
        assert.equal((await request(app).put('/api/news/N-404').set(auth(ad)).send({ title: 'x' })).status, 404);
    });
    test('guest cannot write; anonymous cannot write', async () => {
        const gu = await tokenFor('guest1');
        assert.equal((await request(app).post('/api/services').set(auth(gu)).send({ title: 'S' })).status, 403);
        assert.equal((await request(app).post('/api/services').send({ title: 'S' })).status, 401);
    });
    test('validation rejects missing title, bad id and oversized fields; id generated when absent', async () => {
        const ad = await tokenFor('admin1');
        assert.equal((await request(app).post('/api/gallery').set(auth(ad)).send({})).status, 400);
        assert.equal((await request(app).post('/api/gallery').set(auth(ad)).send({ id: 'bad id!', title: 'T' })).status, 400);
        assert.equal((await request(app).post('/api/gallery').set(auth(ad)).send({ title: 'x'.repeat(501) })).status, 400);
        assert.equal((await request(app).post('/api/gallery').set(auth(ad)).send({ title: 'Generated id' })).status, 201);
        const list = await request(app).get('/api/gallery');
        assert.match(list.body[0].id, /^GAL-/);
    });
    test('SQL metacharacters in ids are treated as data', async () => {
        const ad = await tokenFor('admin1');
        const r = await request(app).get("/api/news/' OR '1'='1");
        assert.equal(r.status, 404);
        assert.equal((await request(app).delete("/api/news/x' OR '1'='1").set(auth(ad))).status, 404);
    });
    test('role changes apply immediately and deleted users lose access', async () => {
        await seedUser('USR-T', 'temp1', 'editor');
        const t = await tokenFor('temp1');
        assert.equal((await request(app).post('/api/news').set(auth(t)).send({ title: 'ok' })).status, 201);
        await pool.query("UPDATE users SET role='guest' WHERE id='USR-T'");
        assert.equal((await request(app).post('/api/news').set(auth(t)).send({ title: 'no' })).status, 403);
        await pool.query("DELETE FROM users WHERE id='USR-T'");
        assert.equal((await request(app).post('/api/news').set(auth(t)).send({ title: 'no' })).status, 403);
    });
});

describe('users API', () => {
    test('only admins can list; hashes are never returned', async () => {
        const ed = await tokenFor('editor1'); const ad = await tokenFor('admin1');
        assert.equal((await request(app).get('/api/users').set(auth(ed))).status, 403);
        const r = await request(app).get('/api/users').set(auth(ad));
        assert.equal(r.status, 200);
        assert.equal(JSON.stringify(r.body).includes('password'), false);
    });
    test('admin creates a user who can then log in; weak password and duplicates rejected', async () => {
        const ad = await tokenFor('admin1');
        const body = { username: 'newstaff', email: 'new@example.test', role: 'editor', password: 'a-long-enough-pass' };
        assert.equal((await request(app).post('/api/users').set(auth(ad)).send(body)).status, 201);
        assert.equal((await login('newstaff', 'a-long-enough-pass')).status, 200);
        assert.equal((await request(app).post('/api/users').set(auth(ad)).send(body)).status, 409);
        assert.equal((await request(app).post('/api/users').set(auth(ad)).send({ ...body, username: 'other', password: 'short' })).status, 400);
        assert.equal((await request(app).post('/api/users').set(auth(ad)).send({ ...body, username: 'other2', role: 'root' })).status, 400);
    });
    test('cannot delete self or demote/delete the last admin', async () => {
        const ad = await tokenFor('admin1');
        assert.equal((await request(app).delete('/api/users/USR-A').set(auth(ad))).status, 409);
        assert.equal((await request(app).put('/api/users/USR-A').set(auth(ad)).send({ role: 'editor' })).status, 409);
        assert.equal((await request(app).put('/api/users/USR-404').set(auth(ad)).send({ role: 'editor' })).status, 404);
    });
    test('password change: self ok, other user forbidden, unknown user 404, weak rejected', async () => {
        await seedUser('USR-P', 'pwuser', 'editor');
        const pu = await tokenFor('pwuser'); const ad = await tokenFor('admin1');
        const post = (t, b) => request(app).post('/api/auth/set_password').set(auth(t)).send(b);
        assert.equal((await post(pu, { userId: 'USR-A', hash: 'another-long-password' })).status, 403);
        assert.equal((await post(pu, { userId: 'USR-P', hash: 'short' })).status, 400);
        assert.equal((await post(ad, { userId: 'USR-NOPE', hash: 'another-long-password' })).status, 404);
        assert.equal((await post(pu, { userId: 'USR-P', hash: 'brand-new-password-1' })).status, 200);
        assert.equal((await login('pwuser', 'brand-new-password-1')).status, 200);
        assert.equal((await login('pwuser', PW)).status, 401);
    });
});

describe('site content keys', () => {
    test('unknown keys, including the retired users_list, do not exist', async () => {
        const ad = await tokenFor('admin1');
        assert.equal((await request(app).get('/api/content/users_list').set(auth(ad))).status, 404);
        assert.equal((await request(app).post('/api/content/users_list').set(auth(ad)).send([])).status, 404);
        assert.equal((await request(app).post('/api/content/anything_else').set(auth(ad)).send({})).status, 404);
    });
    test('editors may write headers but not home content; anonymous cannot write', async () => {
        const ed = await tokenFor('editor1'); const ad = await tokenFor('admin1');
        assert.equal((await request(app).post('/api/content/news_header').set(auth(ed)).send({ title: 'T' })).status, 200);
        assert.deepEqual((await request(app).get('/api/content/news_header')).body, { title: 'T' });
        assert.equal((await request(app).post('/api/content/home_content').set(auth(ed)).send({ a: 1 })).status, 403);
        assert.equal((await request(app).post('/api/content/home_content').set(auth(ad)).send({ a: 1 })).status, 200);
        assert.equal((await request(app).post('/api/content/home_content').send({ a: 1 })).status, 401);
        assert.equal((await request(app).get('/api/content/footer_content')).status, 404); // allowed key, no row yet
    });
});

describe('feedback', () => {
    test('invalid rating rejected; public posts succeed with server-made ids; rate limited', async () => {
        assert.equal((await request(app).post('/api/feedback').send({ rating: 99 })).status, 400);
        for (let i = 0; i < 4; i++) {
            const r = await request(app).post('/api/feedback').send({ id: 'client-chosen', name: 'A', message: 'hello', rating: 5 });
            assert.equal(r.status, 201);
        }
        const [rows] = await pool.query('SELECT id FROM feedback');
        assert.ok(rows.every((x) => x.id.startsWith('FB-') && x.id !== 'client-chosen'));
        assert.equal((await request(app).post('/api/feedback').send({ message: 'again' })).status, 429);
    });
    test('only staff can read feedback', async () => {
        const gu = await tokenFor('guest1'); const ed = await tokenFor('editor1');
        assert.equal((await request(app).get('/api/feedback')).status, 401);
        assert.equal((await request(app).get('/api/feedback').set(auth(gu))).status, 403);
        assert.equal((await request(app).get('/api/feedback').set(auth(ed))).status, 200);
    });
});

describe('contact messages', () => {
    const valid = { name: 'Abebe Kebede', email: 'abebe@example.test', subject: 'Lab testing', message: 'Please advise on cement testing.' };
    test('validation, honeypot and storage', async () => {
        assert.equal((await request(app).post('/api/contact').send({ ...valid, email: 'not-an-email' })).status, 400);
        assert.equal((await request(app).post('/api/contact').send({ ...valid, message: 'hi' })).status, 400);
        const bot = await request(app).post('/api/contact').send({ ...valid, website: 'http://spam.example' });
        assert.equal(bot.status, 201); // looks successful to the bot
        const ok = await request(app).post('/api/contact').send(valid);
        assert.equal(ok.status, 201);
        const svc = await request(app).post('/api/contact').send({ ...valid, kind: 'service_request', organization: 'Cement PLC', jobTitle: 'QA lead' });
        assert.equal(svc.status, 201);
        const [rows] = await pool.query('SELECT kind, status, organization FROM contact_messages ORDER BY created_at');
        assert.equal(rows.length, 2, 'honeypot submissions are not stored');
        assert.deepEqual(rows.map((r) => r.status), ['new', 'new']);
        assert.equal(rows.find((r) => r.kind === 'service_request').organization, 'Cement PLC');
    });
    test('public form is rate limited', async () => {
        const r = await request(app).post('/api/contact').send(valid); // 6th request from this client
        assert.equal(r.status, 429);
    });
    test('only staff can read; status and delete rules', async () => {
        const gu = await tokenFor('guest1'); const ed = await tokenFor('editor1'); const ad = await tokenFor('admin1');
        assert.equal((await request(app).get('/api/contact')).status, 401);
        assert.equal((await request(app).get('/api/contact').set(auth(gu))).status, 403);
        const list = await request(app).get('/api/contact').set(auth(ed));
        assert.equal(list.status, 200);
        assert.equal(list.body.length, 2);
        assert.ok(list.body[0].createdAt && 'jobTitle' in list.body[0]);
        const id = list.body[0].id;
        assert.equal((await request(app).put(`/api/contact/${id}/status`).set(auth(ed)).send({ status: 'read' })).status, 200);
        assert.equal((await request(app).put(`/api/contact/${id}/status`).set(auth(ed)).send({ status: 'bogus' })).status, 400);
        assert.equal((await request(app).put('/api/contact/NOPE/status').set(auth(ed)).send({ status: 'read' })).status, 404);
        assert.equal((await request(app).delete(`/api/contact/${id}`).set(auth(ed))).status, 403);
        assert.equal((await request(app).delete(`/api/contact/${id}`).set(auth(ad))).status, 200);
        assert.equal((await request(app).delete(`/api/contact/${id}`).set(auth(ad))).status, 404);
    });
});

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
const built = fs.existsSync(path.join(__dirname, '..', 'dist', 'index.html'));

describe('dates', () => {
    const { parseDisplayDate } = require('../dates');
    test('parses the date texts used in content', () => {
        assert.equal(parseDisplayDate('March 16, 2026'), '2026-03-16');
        assert.equal(parseDisplayDate('Mar 5, 2026'), '2026-03-05');
        assert.equal(parseDisplayDate('16 March 2026'), '2026-03-16');
        assert.equal(parseDisplayDate('2026-03-16'), '2026-03-16');
        assert.equal(parseDisplayDate('February 30, 2026'), null);
        assert.equal(parseDisplayDate('soon'), null);
        assert.equal(parseDisplayDate(undefined), null);
    });
});

describe('uploads', () => {
    const up = (t, buf, name = 'x.png') => request(app).post('/api/uploads').set(auth(t)).attach('file', buf, name);
    test('stores a valid image, serves it with safe headers and long caching', async () => {
        const ed = await tokenFor('editor1');
        const r = await up(ed, PNG);
        assert.equal(r.status, 201);
        assert.match(r.body.url, /^\/uploads\/[0-9a-f]{32}\.png$/);
        const f = await request(app).get(r.body.url);
        assert.equal(f.status, 200);
        assert.equal(f.headers['content-type'], 'image/png');
        assert.equal(f.headers['x-content-type-options'], 'nosniff');
        assert.match(f.headers['content-security-policy'], /sandbox/);
        assert.match(f.headers['cache-control'], /immutable/);
    });
    test('judges files by content, not by name or declared type', async () => {
        const ed = await tokenFor('editor1');
        const html = Buffer.from('<html><script>alert(1)</script></html> padding padding');
        assert.equal((await up(ed, html, 'evil.png')).status, 415);
        assert.equal((await up(ed, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>1</script></svg>'), 'a.svg')).status, 415);
        assert.equal((await up(ed, Buffer.from('GIF89a' + 'x'.repeat(30)), 'a.gif')).status, 201);
        const zip = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.alloc(40)]);
        const docx = await up(ed, zip, 'report.docx');
        assert.equal(docx.status, 201);
        assert.match(docx.body.url, /\.docx$/);
        assert.match(docx.body.type, /wordprocessingml/);
        assert.match((await up(ed, zip, 'archive.exe')).body.url, /\.zip$/, 'unknown names are stored as plain zip');
        assert.equal((await up(ed, Buffer.concat([Buffer.from('MZ'), Buffer.alloc(40)]), 'setup.docx')).status, 415, 'executables are rejected whatever the name');
    });
    test('enforces size limits and permissions', async () => {
        const ed = await tokenFor('editor1'); const gu = await tokenFor('guest1');
        const big = Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024 + 1)]);
        assert.equal((await up(ed, big)).status, 413);
        assert.equal((await up(gu, PNG)).status, 403);
        assert.equal((await request(app).post('/api/uploads').attach('file', PNG, 'x.png')).status, 401);
        assert.equal((await request(app).get('/uploads/does-not-exist.png')).status, 404);
    });
});

describe('news dates, lean lists, pagination, caching', () => {
    test('published_at is filled from the date text and drives the order', async () => {
        const ad = await tokenFor('admin1');
        const mk = (id, date) => request(app).post('/api/news').set(auth(ad)).send({ id, title: id, date, content: 'x'.repeat(50), description: 'd', imageUrl: '/images/lab.webp' });
        assert.equal((await mk('D-OLD', 'January 5, 2025')).status, 201);
        assert.equal((await mk('D-NEW', 'March 9, 2026')).status, 201);
        assert.equal((await mk('D-BAD', 'sometime')).status, 201);
        const list = (await request(app).get('/api/news')).body;
        const ids = list.map((x) => x.id);
        assert.ok(ids.indexOf('D-NEW') < ids.indexOf('D-OLD'));
        assert.equal(list.find((x) => x.id === 'D-NEW').published_at, '2026-03-09');
    });
    test('summary leaves out the heavy text; limit/offset paginate with a total header', async () => {
        const full = (await request(app).get('/api/news')).body[0];
        assert.ok('content' in full);
        const lean = (await request(app).get('/api/news?summary=1')).body[0];
        assert.equal('content' in lean, false);
        assert.ok('title' in lean && 'image_url' in lean);
        const page = await request(app).get('/api/news?limit=2&offset=1');
        assert.equal(page.body.length, 2);
        assert.ok(Number(page.headers['x-total-count']) >= 3);
    });
    test('public GETs revalidate with ETag; authenticated responses are never cached', async () => {
        const first = await request(app).get('/api/news?summary=1');
        assert.equal(first.headers['cache-control'], 'no-cache');
        const second = await request(app).get('/api/news?summary=1').set('If-None-Match', first.headers.etag);
        assert.equal(second.status, 304);
        const ad = await tokenFor('admin1');
        assert.match((await request(app).get('/api/users').set(auth(ad))).headers['cache-control'], /no-store/);
    });
});

describe('media migration tool', () => {
    const { migrateMedia } = require('../tools/migrate_media');
    const dataUrl = `data:image/png;base64,${PNG.toString('base64')}`;
    test('dry run changes nothing; apply moves files out of the database and verifies them', async () => {
        await pool.query("INSERT INTO news (id, title, image_url) VALUES ('M-1', 'With embedded image', ?)", [dataUrl]);
        await pool.query("INSERT INTO gallery (id, title, image_url) VALUES ('M-2', 'Same image again', ?)", [dataUrl]);
        await pool.query("INSERT INTO resources (id, title, url) VALUES ('M-3', 'Not an allowed type', 'data:text/html;base64,PGI+eDwvYj4=')");
        await pool.query("INSERT INTO site_content (content_key, content_data) VALUES ('home_content', ?) ON DUPLICATE KEY UPDATE content_data = VALUES(content_data)",
            [JSON.stringify({ heroSlides: [{ image: dataUrl, title: 'x' }], other: 'plain text' })]);

        const dry = await migrateMedia(pool, { apply: false, uploadDir: process.env.UPLOAD_DIR });
        assert.equal(dry.replaced, 3);
        assert.equal(dry.files, 1, 'identical images share one file');
        assert.equal(dry.skipped, 1);
        const [[still]] = await pool.query("SELECT image_url FROM news WHERE id='M-1'");
        assert.ok(still.image_url.startsWith('data:'), 'dry run must not modify the database');

        const done = await migrateMedia(pool, { apply: true, uploadDir: process.env.UPLOAD_DIR });
        assert.deepEqual(done.errors, []);
        const [[row]] = await pool.query("SELECT image_url FROM news WHERE id='M-1'");
        assert.match(row.image_url, /^\/uploads\/m-[0-9a-f]{32}\.png$/);
        assert.deepEqual(fs.readFileSync(path.join(process.env.UPLOAD_DIR, path.basename(row.image_url))), PNG);
        const [[g]] = await pool.query("SELECT image_url FROM gallery WHERE id='M-2'");
        assert.equal(g.image_url, row.image_url);
        const [[c]] = await pool.query("SELECT content_data FROM site_content WHERE content_key='home_content'");
        const content = typeof c.content_data === 'string' ? JSON.parse(c.content_data) : c.content_data;
        assert.equal(content.heroSlides[0].image, row.image_url);
        assert.equal(content.other, 'plain text');
        const [[r3]] = await pool.query("SELECT url FROM resources WHERE id='M-3'");
        assert.ok(r3.url.startsWith('data:text/html'), 'unsupported types are left alone');

        const again = await migrateMedia(pool, { apply: true, uploadDir: process.env.UPLOAD_DIR });
        assert.equal(again.replaced, 0, 'running twice is harmless');
    });
});

describe('robots, sitemap, page heads', () => {
    test('robots.txt blocks private areas and points to the sitemap', async () => {
        const r = await request(app).get('/robots.txt');
        assert.equal(r.status, 200);
        assert.match(r.text, /Disallow: \/admin/);
        assert.match(r.text, /Sitemap: https:\/\/site\.example\.test\/sitemap\.xml/);
    });
    test('sitemap lists pages and content in both languages with hreflang', async () => {
        const r = await request(app).get('/sitemap.xml');
        assert.equal(r.status, 200);
        assert.match(r.headers['content-type'], /xml/);
        assert.match(r.text, /<loc>https:\/\/site\.example\.test\/about<\/loc>/);
        assert.match(r.text, /<loc>https:\/\/site\.example\.test\/en\/about<\/loc>/);
        assert.match(r.text, /<loc>https:\/\/site\.example\.test\/news\/D-NEW<\/loc>/);
        assert.match(r.text, /hreflang="en" href="https:\/\/site\.example\.test\/en\/news\/D-NEW"/);
    });
    test('page heads: language, canonical, hreflang, escaping, 404 and noindex', { skip: !built && 'frontend not built' }, async () => {
        const ad = await tokenFor('admin1');
        await request(app).post('/api/news').set(auth(ad)).send({ id: 'XSS-1', title: 'Hello <script>alert(1)</script> & "quotes"', titleAm: 'ርዕስ', description: 'Short summary', date: 'March 1, 2026' });
        const en = await request(app).get('/en/news/XSS-1');
        assert.equal(en.status, 200);
        assert.match(en.text, /<html lang="en"/);
        assert.match(en.text, /<link rel="canonical" href="https:\/\/site\.example\.test\/en\/news\/XSS-1"/);
        assert.match(en.text, /hreflang="am" href="https:\/\/site\.example\.test\/news\/XSS-1"/);
        assert.equal(en.text.includes('<script>alert(1)</script>'), false, 'titles are escaped');
        assert.match(en.text, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
        assert.match(en.text, /"@type":"NewsArticle"/);
        const am = await request(app).get('/news/XSS-1');
        assert.match(am.text, /<html lang="am"/);
        assert.match(am.text, /<title>ርዕስ \| CCIIRDC<\/title>/);

        assert.equal((await request(app).get('/news/no-such-article')).status, 404);
        assert.equal((await request(app).get('/definitely/not/a/page')).status, 404);
        const login = await request(app).get('/login');
        assert.equal(login.status, 200);
        assert.match(login.headers['x-robots-tag'], /noindex/);
        const home = await request(app).get('/');
        assert.match(home.text, /GovernmentOrganization/);
        assert.match(home.text, /<noscript>[\s\S]*<a href="\/about">/);
    });
    test('text responses are compressed', { skip: !built && 'frontend not built' }, async () => {
        const r = await request(app).get('/').set('Accept-Encoding', 'gzip');
        assert.equal(r.headers['content-encoding'], 'gzip');
    });
});

describe('publishing workflow, trash and version history', () => {
    const mk = (t, id, extra = {}) => request(app).post('/api/news').set(auth(t)).send({ id, title: `Item ${id}`, description: 'd', ...extra });
    test('public lists show published items only; staff scopes show drafts and the trash', async () => {
        const ed = await tokenFor('editor1'); const ad = await tokenFor('admin1');
        await mk(ed, 'W-DRAFT');
        await mk(ad, 'W-LIVE', { status: 'published' });
        await mk(ad, 'W-TRASH', { status: 'published' });
        await request(app).delete('/api/news/W-TRASH').set(auth(ad));
        const pub = (await request(app).get('/api/news')).body.map((x) => x.id);
        assert.ok(pub.includes('W-LIVE') && !pub.includes('W-DRAFT') && !pub.includes('W-TRASH'));
        const adminView = (await request(app).get('/api/news?scope=admin').set(auth(ed))).body;
        assert.ok(adminView.some((x) => x.id === 'W-DRAFT' && x.status === 'draft'));
        assert.ok(!adminView.some((x) => x.id === 'W-TRASH'));
        assert.equal((await request(app).get('/api/news?scope=admin')).status, 401);
        assert.equal((await request(app).get('/api/news?scope=trash').set(auth(ed))).status, 403, 'only administrators see the trash');
        assert.ok((await request(app).get('/api/news?scope=trash').set(auth(ad))).body.some((x) => x.id === 'W-TRASH'));
        assert.equal((await request(app).get('/api/news/W-DRAFT?scope=admin').set(auth(ed))).status, 200, 'staff can preview a draft');
    });
    test('quick status changes follow the same rules', async () => {
        const ed = await tokenFor('editor1'); const ad = await tokenFor('admin1');
        await mk(ed, 'Q-1');
        const put = (t, status) => request(app).put('/api/news/Q-1/status').set(auth(t)).send({ status });
        assert.equal((await put(ed, 'in_review')).status, 200);
        assert.equal((await put(ed, 'published')).status, 403);
        assert.equal((await put(ad, 'bogus')).status, 400);
        assert.equal((await put(ad, 'published')).status, 200);
        assert.equal((await request(app).get('/api/news/Q-1')).status, 200);
        assert.equal((await put(ed, 'draft')).status, 403, 'editors cannot take published items offline');
        assert.equal((await put(ad, 'draft')).status, 200);
        assert.equal((await request(app).get('/api/news/Q-1')).status, 404, 'unpublished items leave the public site');
        const acts = (await request(app).get('/api/news/Q-1/revisions').set(auth(ad))).body.map((r) => r.action);
        assert.deepEqual(acts, ['unpublish', 'publish', 'submit_review', 'create']);
        assert.equal((await request(app).put('/api/news/NOPE/status').set(auth(ad)).send({ status: 'draft' })).status, 404);
    });
    test('restore from trash returns a draft; purge deletes forever', async () => {
        const ad = await tokenFor('admin1');
        assert.equal((await request(app).post('/api/news/W-TRASH/restore').set(auth(ad))).status, 200);
        const back = (await request(app).get('/api/news?scope=admin').set(auth(ad))).body.find((x) => x.id === 'W-TRASH');
        assert.equal(back.status, 'draft', 'restored items are not republished automatically');
        assert.equal((await request(app).delete('/api/news/W-TRASH/purge').set(auth(ad))).status, 404, 'purge works only on trashed items');
        await request(app).delete('/api/news/W-TRASH').set(auth(ad));
        assert.equal((await request(app).delete('/api/news/W-TRASH/purge').set(auth(ad))).status, 200);
        assert.equal((await request(app).get('/api/news?scope=trash').set(auth(ad))).body.some((x) => x.id === 'W-TRASH'), false);
    });
    test('every change is kept as a version that an administrator can restore', async () => {
        const ad = await tokenFor('admin1'); const ed = await tokenFor('editor1');
        await mk(ad, 'V-1', { title: 'First wording', status: 'published' });
        await request(app).put('/api/news/V-1').set(auth(ad)).send({ title: 'Second wording', status: 'published' });
        await request(app).put('/api/news/V-1').set(auth(ad)).send({ title: 'Third wording', status: 'published' });
        const revs = (await request(app).get('/api/news/V-1/revisions').set(auth(ed))).body;
        assert.equal(revs.length, 3);
        assert.deepEqual(revs.map((r) => r.action), ['update', 'update', 'create']);
        const first = revs[revs.length - 1];
        const detail = (await request(app).get(`/api/news/V-1/revisions/${first.id}`).set(auth(ed))).body;
        assert.equal(detail.snapshot.title, 'First wording');
        assert.equal((await request(app).post(`/api/news/V-1/revisions/${first.id}/restore`).set(auth(ed))).status, 403, 'only administrators restore');
        assert.equal((await request(app).post(`/api/news/V-1/revisions/${first.id}/restore`).set(auth(ad))).status, 200);
        assert.equal((await request(app).get('/api/news/V-1')).body.title, 'First wording');
        assert.equal((await request(app).get('/api/news/V-1/revisions').set(auth(ad))).body[0].action, 'restore_version');
        assert.equal((await request(app).get('/api/news/V-1/revisions')).status, 401);
    });
    test('page content keeps a history too', async () => {
        const ad = await tokenFor('admin1');
        await request(app).post('/api/content/about_content').set(auth(ad)).send({ title: 'v1' });
        await request(app).post('/api/content/about_content').set(auth(ad)).send({ title: 'v2' });
        const revs = (await request(app).get('/api/content/about_content/revisions').set(auth(ad))).body;
        assert.ok(revs.length >= 2);
        assert.equal((await request(app).post(`/api/content/about_content/revisions/${revs[1].id}/restore`).set(auth(ad))).status, 200);
        assert.deepEqual((await request(app).get('/api/content/about_content')).body, { title: 'v1' });
    });
    test('drafts and trashed items are missing from the sitemap and page heads', { skip: !built && 'frontend not built' }, async () => {
        const sm = (await request(app).get('/sitemap.xml')).text;
        assert.equal(sm.includes('/news/W-DRAFT'), false);
        assert.ok(sm.includes('/news/V-1'));
        assert.equal((await request(app).get('/news/W-DRAFT')).status, 404);
    });
});

describe('audit log, permissions, media library', () => {
    test('actions are recorded with who, what and where; only administrators read it; entries cannot be changed', async () => {
        const ad = await tokenFor('admin1'); const ed = await tokenFor('editor1');
        const log = await request(app).get('/api/audit?limit=200').set(auth(ad));
        assert.equal(log.status, 200);
        const actions = log.body.map((e) => e.action);
        for (const a of ['auth.login', 'auth.login_failed', 'news.create', 'news.publish', 'news.delete', 'news.restore', 'news.purge', 'news.restore_version', 'content.update', 'user.create', 'user.password_changed']) {
            assert.ok(actions.includes(a), `missing audit action ${a}`);
        }
        const entry = log.body.find((e) => e.action === 'news.publish');
        assert.ok(entry.username && entry.role && entry.entityId && entry.ip && entry.createdAt);
        assert.equal((await request(app).get('/api/audit').set(auth(ed))).status, 403);
        assert.equal((await request(app).get('/api/audit')).status, 401);
        assert.equal((await request(app).delete('/api/audit/1').set(auth(ad))).status, 404, 'there is no delete');
        const filtered = await request(app).get('/api/audit?action=news.&user=admin1').set(auth(ad));
        assert.ok(filtered.body.length > 0 && filtered.body.every((e) => e.action.startsWith('news.') && e.username === 'admin1'));
        assert.ok(Number(filtered.headers['x-total-count']) >= filtered.body.length);
    });
    test('/auth/me reports what the signed-in user may do', async () => {
        const ed = (await request(app).get('/api/auth/me').set(auth(await tokenFor('editor1')))).body;
        assert.equal(ed.permissions['content.publish'], false);
        assert.equal(ed.permissions['content.create'], true);
        assert.equal(ed.permissions['audit.read'], false);
        const ad = (await request(app).get('/api/auth/me').set(auth(await tokenFor('admin1')))).body;
        assert.equal(ad.permissions['content.publish'], true);
        assert.equal(ad.permissions['audit.read'], true);
        assert.equal(ad.mfa.available, true);
    });
    test('uploads appear in the media library with alt text; used files cannot be deleted', async () => {
        const ed = await tokenFor('editor1'); const ad = await tokenFor('admin1');
        const up = await request(app).post('/api/uploads').set(auth(ed)).attach('file', PNG, 'lab photo.png');
        const lib = (await request(app).get('/api/media').set(auth(ed))).body;
        const item = lib.find((m) => m.url === up.body.url);
        assert.ok(item && item.name === 'lab photo.png' && item.kind === 'image' && item.uploadedBy === 'editor1');
        assert.equal((await request(app).put(`/api/media/${item.id}`).set(auth(ed)).send({ altEn: 'A laboratory', altAm: 'ላቦራቶሪ' })).status, 200);
        assert.equal((await request(app).get('/api/media?kind=image').set(auth(ed))).body.find((m) => m.id === item.id).altAm, 'ላቦራቶሪ');
        assert.equal((await request(app).get('/api/media')).status, 401);
        assert.equal((await request(app).get('/api/media').set(auth(await tokenFor('guest1')))).status, 403);

        await request(app).post('/api/news').set(auth(ad)).send({ id: 'MEDIA-USE', title: 'Uses the file', imageUrl: up.body.url, status: 'published' });
        const used = await request(app).delete(`/api/media/${item.id}`).set(auth(ad));
        assert.equal(used.status, 409);
        assert.equal(used.body.usedBy[0].id, 'MEDIA-USE');
        assert.equal((await request(app).delete(`/api/media/${item.id}`).set(auth(ed))).status, 403);
        await request(app).delete('/api/news/MEDIA-USE').set(auth(ad));
        await request(app).delete('/api/news/MEDIA-USE/purge').set(auth(ad));
        assert.equal((await request(app).delete(`/api/media/${item.id}`).set(auth(ad))).status, 200);
        assert.equal((await request(app).get(up.body.url)).status, 404, 'the file is removed from disk');
    });
});

describe('two-factor authentication and sessions', () => {
    const mfa = require('../mfa');
    const ensureLoginOk = async (u, p) => (await login(u, p));
    test('enroll, sign in with a code (once only), recovery codes, admin reset', async () => {
        await seedUser('USR-M', 'mfauser', 'admin');
        const t = await tokenFor('mfauser');
        assert.equal((await request(app).post('/api/auth/mfa/enable').set(auth(t)).send({ code: '123456' })).status, 400, 'setup must come first');
        const setup = await request(app).post('/api/auth/mfa/setup').set(auth(t));
        assert.equal(setup.status, 200);
        assert.match(setup.body.otpauthUri, /^otpauth:\/\/totp\//);
        const [[stored]] = await pool.query("SELECT mfa_secret FROM users WHERE id='USR-M'");
        assert.equal(stored.mfa_secret.includes(setup.body.secret), false, 'the secret is stored encrypted');

        const bad = await request(app).post('/api/auth/mfa/enable').set(auth(t)).send({ code: '000000' });
        assert.equal(bad.status, 400);
        const step = mfa.currentStep();
        const enable = await request(app).post('/api/auth/mfa/enable').set(auth(t)).send({ code: mfa.hotp(setup.body.secret, step) });
        assert.equal(enable.status, 200);
        assert.equal(enable.body.recoveryCodes.length, 8);

        // password alone no longer signs in
        const first = await login('mfauser');
        assert.equal(first.status, 200);
        assert.equal(first.body.mfaRequired, true);
        assert.equal(first.body.token, undefined);
        assert.equal((await request(app).get('/api/users').set(auth(first.body.mfaToken))).status, 403, 'the half-finished sign-in token is not a session');

        // a wrong code fails; the next step's code works once and cannot be replayed
        assert.equal((await request(app).post('/api/auth/mfa/verify').send({ mfaToken: first.body.mfaToken, code: '000000' })).status, 401);
        const code = mfa.hotp(setup.body.secret, step + 1);
        const ok = await request(app).post('/api/auth/mfa/verify').send({ mfaToken: first.body.mfaToken, code });
        assert.equal(ok.status, 200);
        assert.equal((await request(app).get('/api/users').set(auth(ok.body.token))).status, 200);
        const again = await login('mfauser');
        assert.equal((await request(app).post('/api/auth/mfa/verify').send({ mfaToken: again.body.mfaToken, code })).status, 401, 'a code cannot be used twice');

        // a recovery code works once
        const rec = enable.body.recoveryCodes[0];
        const viaRecovery = await request(app).post('/api/auth/mfa/verify').send({ mfaToken: again.body.mfaToken, code: rec });
        assert.equal(viaRecovery.status, 200);
        const third = await login('mfauser');
        assert.equal((await request(app).post('/api/auth/mfa/verify').send({ mfaToken: third.body.mfaToken, code: rec })).status, 401, 'recovery codes are single-use');

        // an administrator can reset a colleague who lost their phone
        const ad = await tokenFor('admin1');
        assert.equal((await request(app).post('/api/users/USR-M/mfa/reset').set(auth(ad))).status, 200);
        assert.equal((await login('mfauser')).body.mfaRequired, undefined);
        assert.equal((await request(app).post('/api/users/USR-NOPE/mfa/reset').set(auth(ad))).status, 404);
        assert.equal((await request(app).post('/api/users/USR-M/mfa/reset').set(auth(await tokenFor('editor1')))).status, 403);
    });
    test('a password change or "sign out everywhere" ends other sessions', async () => {
        await seedUser('USR-S', 'sessuser', 'editor');
        const t1 = await tokenFor('sessuser'); const t2 = await tokenFor('sessuser');
        assert.equal((await request(app).get('/api/auth/me').set(auth(t1))).status, 200);
        assert.equal((await request(app).post('/api/auth/logout_all').set(auth(t1))).status, 200);
        assert.equal((await request(app).get('/api/auth/me').set(auth(t1))).status, 403);
        assert.equal((await request(app).get('/api/auth/me').set(auth(t2))).status, 403);

        const t3 = await tokenFor('sessuser'); const t4 = await tokenFor('sessuser');
        const change = await request(app).post('/api/auth/set_password').set(auth(t3)).send({ userId: 'USR-S', hash: 'a-brand-new-long-pass' });
        assert.equal(change.status, 200);
        assert.ok(change.body.token, 'the changing session gets a fresh token');
        assert.equal((await request(app).get('/api/auth/me').set(auth(t4))).status, 403, 'other sessions end');
        assert.equal((await request(app).get('/api/auth/me').set(auth(t3))).status, 403);
        assert.equal((await request(app).get('/api/auth/me').set(auth(change.body.token))).status, 200);
    });
    test('REQUIRE_ADMIN_MFA needs a key to start', () => {
        const r = spawnSync(process.execPath, ['-e', "require('./config')"], {
            cwd: path.join(__dirname, '..'), env: { ...process.env, REQUIRE_ADMIN_MFA: 'true', MFA_KEY: '' }, encoding: 'utf8',
        });
        assert.equal(r.status, 1);
        assert.match(r.stderr, /MFA_KEY/);
    });
});

describe('deploying before the migrations have run', () => {
    test('the site and admin keep working on the old schema', () => {
        const r = spawnSync(process.execPath, [path.join(__dirname, 'legacy_schema.js')], { encoding: 'utf8', timeout: 120000 });
        assert.equal(r.status, 0, r.stdout + r.stderr);
        assert.match(r.stdout, /legacy schema OK/);
    });
});

describe('operations: logging, browser error reports, staging mode', () => {
    test('every response carries a request id; a sane incoming id is kept', async () => {
        const a = await request(app).get('/api/health');
        assert.match(a.headers['x-request-id'], /^[0-9a-f-]{36}$/);
        const b = await request(app).get('/api/health').set('X-Request-Id', 'trace-abc-12345');
        assert.equal(b.headers['x-request-id'], 'trace-abc-12345');
        const c = await request(app).get('/api/health').set('X-Request-Id', 'bad id with spaces <script>');
        assert.notEqual(c.headers['x-request-id'], 'bad id with spaces <script>');
    });
    test('health reports the version and stays cheap', async () => {
        const r = await request(app).get('/api/health');
        assert.equal(r.body.status, 'ok');
        assert.equal(r.body.version, require('../package.json').version);
    });
    test('browser crash reports are validated and rate limited', async () => {
        const ok = await request(app).post('/api/client-errors').send({ message: 'x is undefined', stack: 'at f (a.js:1)', page: '/news', source: 'react.errorBoundary' });
        assert.equal(ok.status, 204);
        assert.equal((await request(app).post('/api/client-errors').send({})).status, 400);
        assert.equal((await request(app).post('/api/client-errors').send({ message: 'x'.repeat(501) })).status, 400);
    });
    test('log lines are JSON, carry the request id and never contain credentials', async () => {
        const { Writable } = require('stream');
        const pino = require('pino');
        const lines = [];
        const sink = new Writable({ write(chunk, _e, cb) { lines.push(chunk.toString()); cb(); } });
        const log = pino({ redact: { paths: ['password', '*.password', 'token', 'req.headers.authorization'], censor: '[redacted]' } }, sink);
        log.info({ reqId: 'r1', password: 'hunter2', user: { password: 'hunter2' }, req: { headers: { authorization: 'Bearer secret-token' } } }, 'probe');
        const out = lines.join('');
        assert.equal(out.includes('hunter2'), false);
        assert.equal(out.includes('secret-token'), false);
        assert.equal(JSON.parse(out).reqId, 'r1');
        // the application logger uses the same redaction list
        assert.match(require('fs').readFileSync(path.join(__dirname, '..', 'logger.js'), 'utf8'), /req\.headers\.authorization/);
    });
    test('staging mode (NOINDEX=true) blocks indexing everywhere', () => {
        const script = `
            process.env.NOINDEX='true';process.env.NODE_ENV='test';process.env.DB_NAME='cciirdc_test';
            const request=require('supertest');const app=require('./app');
            (async()=>{
              const r=await request(app).get('/robots.txt');
              const h=await request(app).get('/api/health');
              if(!/Disallow: \\/\\s*$/m.test(r.text)||/Allow: \\//.test(r.text)) throw new Error('robots: '+r.text);
              if(!/noindex/.test(h.headers['x-robots-tag']||'')) throw new Error('no header');
              console.log('noindex OK');process.exit(0);
            })().catch(e=>{console.error(e);process.exit(1)});`;
        const r = spawnSync(process.execPath, ['-e', script], {
            cwd: path.join(__dirname, '..'), encoding: 'utf8', timeout: 60000,
            env: { ...process.env, JWT_SECRET: process.env.JWT_SECRET },
        });
        assert.equal(r.status, 0, r.stdout + r.stderr);
        assert.match(r.stdout, /noindex OK/);
    });
});

describe('search', () => {
    const search = (q, extra = '') => request(app).get(`/api/search?q=${encodeURIComponent(q)}${extra}`);
    test('finds published content in both languages; drafts, trash and legacy images stay out', async () => {
        const ad = await tokenFor('admin1'); const ed = await tokenFor('editor1');
        const mk = (id, body, t = ad) => request(app).post('/api/news').set(auth(t)).send({ id, status: 'published', ...body });
        await mk('S-CEMENT', { title: 'Volcanic ash cement trial', titleAm: 'የሲሚንቶ ሙከራ ውጤት', description: 'Pilot of a low-carbon blend', descriptionAm: 'ዝቅተኛ ካርበን የሚለቅ ድብልቅ', content: 'Full text mentions limestone calcination.', imageUrl: '/images/lab.webp' });
        await mk('S-LEGACY', { title: 'Legacy image article about cement', imageUrl: 'data:image/png;base64,AAAA' });
        await request(app).post('/api/news').set(auth(ed)).send({ id: 'S-DRAFT', title: 'Secret draft about cement' });
        await mk('S-TRASH', { title: 'Trashed cement story' });
        await request(app).delete('/api/news/S-TRASH').set(auth(ad));

        const en = (await search('cement')).body;
        const ids = en.results.map((r) => r.id);
        assert.ok(ids.includes('S-CEMENT') && ids.includes('S-LEGACY'));
        assert.equal(ids.includes('S-DRAFT'), false, 'drafts are never searchable');
        assert.equal(ids.includes('S-TRASH'), false);
        assert.equal(en.results.find((r) => r.id === 'S-LEGACY').image, null, 'base64 images are not returned');
        const am = (await search('ሲሚንቶ')).body;
        assert.equal(am.results[0].id, 'S-CEMENT');
        assert.equal(am.results[0].path, '/news/S-CEMENT');
        assert.equal(am.results[0].title, 'የሲሚንቶ ሙከራ ውጤት');
        assert.equal((await search('ሲሚንቶ', '&lang=en')).body.results[0].title, 'Volcanic ash cement trial');
        const body = (await search('calcination')).body;
        assert.equal(body.results[0].id, 'S-CEMENT');
        const snip = body.results[0].snippet;
        assert.equal(snip.text.slice(...snip.matches[0]), 'calcination.'.slice(0, 11));
    });
    test('the index follows changes at once', async () => {
        const ad = await tokenFor('admin1');
        assert.equal((await search('zirconium')).body.total, 0);
        await request(app).post('/api/news').set(auth(ad)).send({ id: 'S-NEW', title: 'Zirconium coating study', status: 'published' });
        assert.equal((await search('zirconium')).body.results[0].id, 'S-NEW');
        await request(app).put('/api/news/S-NEW/status').set(auth(ad)).send({ status: 'draft' });
        assert.equal((await search('zirconium')).body.total, 0, 'unpublishing removes it from search');
    });
    test('validates input and filters by type', async () => {
        assert.equal((await search('a')).status, 400);
        assert.equal((await request(app).get('/api/search')).status, 400);
        assert.equal((await search('x'.repeat(101))).status, 400);
        const r = (await search('cement', '&type=service')).body;
        assert.equal(r.results.every((x) => x.type === 'service'), true);
        const limited = (await search('cement', '&limit=1&offset=0')).body;
        assert.equal(limited.results.length, 1);
        assert.ok(limited.total >= 2);
        assert.equal((await search("' OR 1=1 --")).status, 200);
        assert.equal((await search('<img src=x onerror=alert(1)>')).status, 200);
    });
    test('search pages are not indexed by search engines', { skip: !built && 'frontend not built' }, async () => {
        const r = await request(app).get('/search?q=cement');
        assert.equal(r.status, 200);
        assert.match(r.headers['x-robots-tag'], /noindex/);
        assert.match(r.text, /<meta name="robots" content="noindex, follow"/);
    });
});

describe('open data', () => {
    test('lists the datasets and states clearly that no licence is chosen yet', async () => {
        const r = (await request(app).get('/api/open-data')).body;
        assert.equal(r.license, null);
        assert.match(r.licenseNote, /not yet chosen/);
        assert.deepEqual(r.datasets.map((d) => d.id), ['news', 'services', 'resources', 'gallery']);
        assert.match(r.datasets[0].csv, /^https:\/\/site\.example\.test\/api\/open-data\/news\.csv$/);
    });
    test('JSON contains only published items, with absolute links and no images', async () => {
        const ad = await tokenFor('admin1');
        await request(app).post('/api/news').set(auth(ad)).send({ id: 'OD-LIVE', title: 'Open "data" item', titleAm: 'ክፍት መረጃ', description: 'line one\nline two', status: 'published', imageUrl: '/images/lab.webp' });
        await request(app).post('/api/news').set(auth(ad)).send({ id: 'OD-DRAFT', title: 'Not public', status: 'draft' });
        const r = await request(app).get('/api/open-data/news.json');
        assert.equal(r.status, 200);
        assert.match(r.headers['cache-control'], /public/);
        const item = r.body.items.find((i) => i.id === 'OD-LIVE');
        assert.equal(item.url, 'https://site.example.test/news/OD-LIVE');
        assert.equal(r.body.items.some((i) => i.id === 'OD-DRAFT'), false);
        assert.equal(JSON.stringify(r.body).includes('imageUrl'), false);
        assert.equal(r.body.count, r.body.items.length);
    });
    test('CSV opens correctly in a spreadsheet: BOM, quoting, Amharic, and no formula injection', async () => {
        const ad = await tokenFor('admin1');
        await request(app).post('/api/news').set(auth(ad)).send({ id: 'OD-CSV', title: '=HYPERLINK("http://evil.example")', titleAm: 'ሲሚንቶ, ኬሚካል', description: 'say "hi"\nsecond line', status: 'published' });
        const r = await request(app).get('/api/open-data/news.csv').buffer(true).parse((res, cb) => { const chunks = []; res.on('data', (c) => chunks.push(c)); res.on('end', () => cb(null, Buffer.concat(chunks))); });
        assert.match(r.headers['content-type'], /text\/csv; charset=utf-8/);
        assert.match(r.headers['content-disposition'], /attachment; filename="cciirdc-news\.csv"/);
        const text = r.body.toString('utf8');
        assert.equal(text.charCodeAt(0), 0xfeff);
        assert.match(text.split('\r\n')[0], /^\uFEFFid,title_en,title_am,/);
        const row = text.split('\r\n').find((l) => l.startsWith('OD-CSV,')) || text.slice(text.indexOf('OD-CSV,'));
        assert.ok(row.includes(`"'=HYPERLINK(""http://evil.example"")"`), 'formula-looking text is neutralized and quoted');
        assert.ok(text.includes('"ሲሚንቶ, ኬሚካል"'));
        assert.ok(text.includes('"say ""hi""\nsecond line"'));
    });
    test('unknown datasets and traversal attempts return 404', async () => {
        for (const p of ['users.json', 'news.xml', '..%2Fusers.json', 'news', 'constructor.json']) assert.equal((await request(app).get(`/api/open-data/${p}`)).status, 404, p);
    });
});

describe('frontend serving', () => {
    test('unknown API route is JSON 404; missing asset is 404; SPA route serves index when built', async () => {
        assert.equal((await request(app).get('/api/nope')).status, 404);
        assert.equal((await request(app).get('/assets/missing.js')).status, 404);
        const built = fs.existsSync(path.join(__dirname, '..', 'dist', 'index.html'));
        const r = await request(app).get('/about');
        assert.equal(r.status, built ? 200 : 404);
    });
});
