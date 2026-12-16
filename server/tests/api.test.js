// API tests. They run against a throwaway local database (cciirdc_test) that this file
// drops and recreates. They refuse to run against any other database name.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true }); // DB host/user only; DB_NAME is forced below
process.env.DB_NAME = 'cciirdc_test';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-0123456789';
process.env.NODE_ENV = 'test';
process.env.JSON_LIMIT = '100kb';
process.env.BCRYPT_COST = '4'; // fast hashing for tests only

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
    assert.deepEqual(await runMigrations(pool), ['001_contact_messages.sql']);
    assert.deepEqual(await runMigrations(pool), [], 'migrations are applied once');
    await seedUser('USR-A', 'admin1', 'admin');
    await seedUser('USR-E', 'editor1', 'editor');
    await seedUser('USR-G', 'guest1', 'guest');
});
after(async () => { await pool.end(); });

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
    test('editor can create and update news, cannot delete; admin can delete; missing -> 404', async () => {
        const ed = await tokenFor('editor1'); const ad = await tokenFor('admin1');
        const c = await request(app).post('/api/news').set(auth(ed)).send({ id: 'N-1', title: 'Title', titleAm: 'አርዕስት' });
        assert.equal(c.status, 201);
        const dup = await request(app).post('/api/news').set(auth(ed)).send({ id: 'N-1', title: 'Again' });
        assert.equal(dup.status, 409);
        assert.equal(JSON.stringify(dup.body).includes('ER_'), false);
        const u = await request(app).put('/api/news/N-1').set(auth(ed)).send({ title: 'Changed', title_am: 'ተቀይሯል' });
        assert.equal(u.status, 200);
        const got = await request(app).get('/api/news/N-1');
        assert.equal(got.body.title, 'Changed'); assert.equal(got.body.title_am, 'ተቀይሯል');
        assert.equal((await request(app).delete('/api/news/N-1').set(auth(ed))).status, 403);
        assert.equal((await request(app).delete('/api/news/N-1').set(auth(ad))).status, 200);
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

describe('frontend serving', () => {
    test('unknown API route is JSON 404; missing asset is 404; SPA route serves index when built', async () => {
        assert.equal((await request(app).get('/api/nope')).status, 404);
        assert.equal((await request(app).get('/assets/missing.js')).status, 404);
        const built = fs.existsSync(path.join(__dirname, '..', 'dist', 'index.html'));
        const r = await request(app).get('/about');
        assert.equal(r.status, built ? 200 : 404);
    });
});
