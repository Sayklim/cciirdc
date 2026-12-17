// Post-deployment smoke test: read-only checks that the site is up and correctly configured.
//
//   node scripts/smoke.cjs https://your-site.example            (public checks only)
//   SMOKE_USER=name SMOKE_PASS=secret node scripts/smoke.cjs https://your-site.example   (adds a sign-in check)
//
// Exit code 0 = all required checks passed. Warnings (slow responses, missing compression) do not fail the run.
// It only sends GET requests (plus one sign-in when SMOKE_USER is set); it creates and changes nothing.
const tls = require('tls');

async function runSmoke(baseUrl, { user = process.env.SMOKE_USER, pass = process.env.SMOKE_PASS, slowMs = 2000, log = console.log } = {}) {
    const base = baseUrl.replace(/\/+$/, '');
    const results = [];
    const record = (level, name, detail = '') => { results.push({ level, name, detail }); log(`${level === 'ok' ? '✔' : level === 'warn' ? '!' : '✖'} ${name}${detail ? ` - ${detail}` : ''}`); };
    const ok = (c, name, detail, level = 'fail') => record(c ? 'ok' : level, name, c ? '' : detail);

    const get = async (path, opts = {}) => {
        const started = Date.now();
        const res = await fetch(base + path, { redirect: 'manual', headers: { 'Accept-Encoding': 'gzip, br', ...(opts.headers || {}) } });
        const ms = Date.now() - started;
        const body = opts.binary ? null : await res.text();
        if (ms > slowMs) record('warn', `${path} is slow`, `${ms} ms`);
        return { res, body, ms };
    };

    // 1. application and database
    try {
        const { res, body } = await get('/api/health');
        let json = {}; try { json = JSON.parse(body); } catch { /* not JSON */ }
        ok(res.status === 200 && json.status === 'ok', 'health endpoint reports ok', `HTTP ${res.status} ${body.slice(0, 80)}`);
        if (json.version) record('ok', `running version ${json.version}`);
    } catch (e) { record('fail', 'health endpoint reachable', e.message); return finish(results); }

    // 2. the app shell and its security headers
    const home = await get('/');
    ok(home.res.status === 200 && /<div id="root">/.test(home.body), 'home page serves the application', `HTTP ${home.res.status}`);
    const h = home.res.headers;
    ok(/default-src 'self'/.test(h.get('content-security-policy') || ''), 'Content-Security-Policy header present', 'missing', 'fail');
    ok(h.get('x-content-type-options') === 'nosniff', 'X-Content-Type-Options: nosniff', 'missing');
    ok(!h.get('x-powered-by'), 'X-Powered-By hidden', 'server announces its framework', 'warn');
    if (base.startsWith('https://')) ok(/max-age=\d{6,}/.test(h.get('strict-transport-security') || ''), 'HSTS enabled', 'missing (is NODE_ENV=production set?)', 'warn');
    ok(/<title>[^<]{3,}<\/title>/.test(home.body) && /rel="canonical"/.test(home.body), 'page head has title and canonical link', 'missing');
    ok(!!h.get('x-request-id'), 'responses carry a request id', 'missing (old version?)', 'warn');

    // 3. an actual built asset, with caching and compression
    const asset = (home.body.match(/\/assets\/[^"']+\.js/) || [])[0];
    if (asset) {
        const a = await get(asset, { binary: true });
        ok(a.res.status === 200, 'main script loads', `HTTP ${a.res.status}`);
        ok(/immutable/.test(a.res.headers.get('cache-control') || ''), 'assets are cached long-term', a.res.headers.get('cache-control') || 'no header', 'warn');
        ok(['gzip', 'br'].includes(a.res.headers.get('content-encoding')), 'assets are compressed', 'no content-encoding (proxy may compress; verify)', 'warn');
    } else record('fail', 'main script is referenced by the page', 'no /assets/*.js link found');

    // 4. SEO files and routing
    const robots = await get('/robots.txt');
    ok(robots.res.status === 200 && /Sitemap:/.test(robots.body), 'robots.txt present with sitemap link', `HTTP ${robots.res.status}`);
    if (/Disallow: \/\s*$/m.test(robots.body)) record('warn', 'robots.txt blocks everything', 'fine for staging, WRONG for the live site');
    const sitemap = await get('/sitemap.xml');
    ok(sitemap.res.status === 200 && /<urlset/.test(sitemap.body), 'sitemap.xml present', `HTTP ${sitemap.res.status}`);
    const missing = await get('/this-page-does-not-exist-smoke');
    ok(missing.res.status === 404, 'unknown pages return 404', `HTTP ${missing.res.status}`);
    const en = await get('/en/about');
    ok(en.res.status === 200 && /<html lang="en"/.test(en.body), 'English pages are served under /en', `HTTP ${en.res.status}`);
    const login = await get('/login');
    ok(/noindex/.test(login.res.headers.get('x-robots-tag') || ''), 'sign-in page is not indexed', 'missing X-Robots-Tag');

    // 5. public API
    for (const path of ['/api/news?summary=1', '/api/services?summary=1', '/api/gallery', '/api/resources']) {
        const r = await get(path);
        let arr = null; try { arr = JSON.parse(r.body); } catch { /* ignore */ }
        ok(r.res.status === 200 && Array.isArray(arr), `${path} returns a list`, `HTTP ${r.res.status}`);
    }
    const unknownApi = await get('/api/nope');
    ok(unknownApi.res.status === 404, 'unknown API routes return 404', `HTTP ${unknownApi.res.status}`);
    const guarded = await get('/api/users');
    ok(guarded.res.status === 401, 'staff API refuses anonymous requests', `HTTP ${guarded.res.status}`);
    const secrets = await Promise.all(['/.env', '/server/.env', '/package.json', '/server/index.js', '/backups/', '/server.zip'].map((p) => get(p)));
    ok(secrets.every((s) => !/JWT_SECRET|DB_PASSWORD|"dependencies"/.test(s.body)), 'no secrets or source files are downloadable', 'a sensitive file is served!');

    // 6. optional: sign in with a monitoring account
    if (user && pass) {
        const res = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: user, password: pass }) });
        const data = await res.json().catch(() => ({}));
        ok(res.ok && (data.token || data.mfaRequired), 'monitoring account can sign in', `HTTP ${res.status}`);
        if (res.ok && data.token) {
            const me = await fetch(`${base}/api/auth/me`, { headers: { Authorization: `Bearer ${data.token}` } });
            ok(me.ok, 'signed-in session works', `HTTP ${me.status}`);
        }
    }

    return finish(results);
}

function finish(results) {
    const failed = results.filter((r) => r.level === 'fail').length;
    const warned = results.filter((r) => r.level === 'warn').length;
    return { ok: failed === 0, failed, warned, results };
}

module.exports = { runSmoke };

if (require.main === module) {
    const url = process.argv[2];
    if (!url || !/^https?:\/\//.test(url)) { console.error('Usage: node scripts/smoke.cjs https://your-site.example'); process.exit(2); }
    runSmoke(url).then((r) => {
        console.log(`\n${r.ok ? 'SMOKE TEST PASSED' : 'SMOKE TEST FAILED'} (${r.failed} failed, ${r.warned} warnings)`);
        process.exit(r.ok ? 0 : 1);
    }).catch((e) => { console.error('SMOKE TEST ERROR:', e.message); process.exit(1); });
}
