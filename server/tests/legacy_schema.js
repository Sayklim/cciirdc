// Run by api.test.js in a child process: the application against a database WITHOUT migrations 001-003
// (what production looks like on the first start after deploying, or if a migration is not permitted).
// The site and admin must keep working with the previous behavior. Exits 0 on success.
process.env.DB_NAME = 'cciirdc_test_legacy';
process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-0123456789';
process.env.NODE_ENV = 'test';
process.env.BCRYPT_COST = '4';
process.env.MFA_KEY = 'test-mfa-key-test-mfa-key-test-mfa-key-1234';
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env'), quiet: true });

const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const request = require('supertest');

(async () => {
    const admin = await mysql.createConnection({ host: process.env.DB_HOST, port: Number(process.env.DB_PORT) || 3306, user: process.env.DB_USER, password: process.env.DB_PASSWORD });
    await admin.query('DROP DATABASE IF EXISTS `cciirdc_test_legacy`');
    await admin.query('CREATE DATABASE `cciirdc_test_legacy` CHARACTER SET utf8mb4');
    await admin.query('USE `cciirdc_test_legacy`');
    for (const ddl of fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8').match(/CREATE TABLE IF NOT EXISTS[\s\S]*?;/g)) await admin.query(ddl);
    const hash = await bcrypt.hash('correct-horse-battery', 4);
    await admin.query("INSERT INTO users (id, username, email, password_hash, role) VALUES ('U1','legacyadmin','a@example.test',?, 'admin'), ('U2','legacyeditor','e@example.test',?, 'editor')", [hash, hash]);
    await admin.end();

    const app = require('../index');
    const pool = require('../db');
    const login = (u) => request(app).post('/api/auth/login').send({ username: u, password: 'correct-horse-battery' });

    const ad = (await login('legacyadmin')).body.token; assert.ok(ad, 'login works without migrations');
    const ed = (await login('legacyeditor')).body.token;
    const auth = (t) => ({ Authorization: `Bearer ${t}` });

    // Old behavior: items are public at once, admin and editors can write, deletes are real deletes
    assert.equal((await request(app).post('/api/news').set(auth(ad)).send({ id: 'L-1', title: 'Legacy item', date: 'March 1, 2026' })).status, 201);
    assert.equal((await request(app).get('/api/news')).body.some((n) => n.id === 'L-1'), true);
    assert.equal((await request(app).get('/api/news/L-1')).status, 200);
    assert.equal((await request(app).put('/api/news/L-1').set(auth(ed)).send({ title: 'Edited' })).status, 200);
    assert.equal((await request(app).get('/api/users').set(auth(ad))).status, 200);
    assert.equal((await request(app).get('/api/auth/me').set(auth(ad))).status, 200);
    assert.equal((await request(app).post('/api/contact').send({ name: 'A', email: 'a@example.test', message: 'hello there friend' })).status, 500, 'contact needs migration 001; it fails cleanly, not the whole site');
    assert.equal((await request(app).post('/api/auth/set_password').set(auth(ad)).send({ userId: 'U1', hash: 'another-long-password' })).status, 200);
    assert.equal((await request(app).delete('/api/news/L-1').set(auth(ad))).status, 200);
    assert.equal((await request(app).get('/api/news/L-1')).status, 404);
    assert.equal((await request(app).get('/api/health')).status, 200);
    await pool.end();
    console.log('legacy schema OK');
})().catch((e) => { console.error(e); process.exit(1); });
