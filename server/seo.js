// Search-engine and social-preview support: robots.txt, sitemap.xml and per-page <head> data
// injected into the single-page app shell (title, description, canonical, hreflang, Open Graph, JSON-LD).
// The page body is still rendered by the browser; this makes the metadata and links visible to
// crawlers and link-preview bots that do not run JavaScript.
const fs = require('fs');
const path = require('path');
const pool = require('./db');
const config = require('./config');
const { logger } = require('./logger');

const distPath = path.resolve(__dirname, 'dist');
const PAGES = ['/', '/about', '/services', '/news', '/gallery', '/downloads', '/open-data', '/contact'];
const NAV_KEYS = { '/': 'nav.home', '/about': 'nav.about', '/services': 'nav.services', '/news': 'nav.news', '/gallery': 'nav.gallery', '/downloads': 'nav.downloads', '/open-data': 'openData.title', '/contact': 'nav.contact' };
const HOME_TITLE = 'CCIIRDC | Ethiopian Chemical & Construction Research';
const ORG_NAME = 'Chemical and Construction Inputs Industry Research and Development Center';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const trunc = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t; };

// URL scheme: Amharic (default) keeps the original paths; English lives under /en.
const urlFor = (lang, base) => (lang === 'en' ? (base === '/' ? '/en' : `/en${base}`) : base);
const abs = (p) => `${config.siteUrl}${p}`;

function resolveRoute(pathname) {
    let p = pathname.replace(/\/+$/, '') || '/';
    let lang = 'am';
    if (p === '/en') { lang = 'en'; p = '/'; } else if (p.startsWith('/en/')) { lang = 'en'; p = p.slice(3); }
    if (PAGES.includes(p)) return { lang, base: p, kind: 'page' };
    let m;
    if ((m = /^\/news\/([^/]+)$/.exec(p))) return { lang, base: p, kind: 'news', id: decodeURIComponentSafe(m[1]) };
    if ((m = /^\/services\/([^/]+)$/.exec(p))) return { lang, base: p, kind: 'service', id: decodeURIComponentSafe(m[1]) };
    if (p === '/login' || p === '/admin' || p.startsWith('/admin/')) return { lang, base: p, kind: 'private' };
    if (p === '/search') return { lang, base: p, kind: 'search' };
    return { lang, base: p, kind: 'unknown' };
}
function decodeURIComponentSafe(s) { try { return decodeURIComponent(s); } catch { return s; } }

// ---- template and translations (cached; re-read when the build changes) ----
let template = { mtime: 0, html: '' };
function getTemplate() {
    const file = path.join(distPath, 'index.html');
    let stat;
    try { stat = fs.statSync(file); } catch { return null; }
    if (stat.mtimeMs !== template.mtime) template = { mtime: stat.mtimeMs, html: fs.readFileSync(file, 'utf8') };
    return template.html;
}
const translations = {};
function t(lang) {
    if (!translations[lang]) {
        try { translations[lang] = JSON.parse(fs.readFileSync(path.join(distPath, 'locales', lang, 'translation.json'), 'utf8')); }
        catch { translations[lang] = {}; }
    }
    return translations[lang];
}
const dig = (obj, key) => key.split('.').reduce((o, k) => (o ? o[k] : undefined), obj);

const imageUrl = (value) => {
    if (typeof value === 'string' && /^https?:\/\//.test(value)) return value;
    if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) return abs(value);
    return abs('/logo.png'); // data: URLs and empty values
};

async function loadDetail(route) {
    const table = route.kind === 'news' ? 'news' : 'services';
    const extra = route.kind === 'news' ? ', published_at, created_at' : '';
    let rows;
    try {
        [rows] = await pool.query(`SELECT title, title_am, description, description_am, image_url${extra} FROM ${table} WHERE id = ? AND status = 'published' AND deleted_at IS NULL`, [route.id]);
    } catch {
        // published_at / status columns may not exist before migrations 002/003
        [rows] = await pool.query(`SELECT title, title_am, description, description_am, image_url, created_at FROM ${table} WHERE id = ?`, [route.id]);
    }
    return rows[0] || null;
}

function jsonLd(obj) {
    return `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
}

/** Builds the head data for a resolved route. Returns { status, meta } */
async function buildMeta(route) {
    const lang = route.lang;
    const tr = t(lang);
    const description = tr.meta && tr.meta.description ? tr.meta.description : '';
    const meta = {
        lang, title: HOME_TITLE, description, image: abs('/logo.png'), robots: null,
        canonical: abs(urlFor(lang, route.base)), alternates: null, ld: [], noscriptLinks: true, noscriptBody: '',
    };
    if (route.kind === 'page') {
        meta.title = route.base === '/' ? HOME_TITLE : `${dig(tr, NAV_KEYS[route.base]) || route.base.slice(1)} | CCIIRDC`;
        meta.alternates = { am: abs(urlFor('am', route.base)), en: abs(urlFor('en', route.base)) };
        if (route.base === '/') {
            meta.ld.push({
                '@context': 'https://schema.org', '@type': 'GovernmentOrganization', name: ORG_NAME, alternateName: 'CCIIRDC',
                url: config.siteUrl, logo: abs('/logo.png'), areaServed: 'ET',
            });
        }
        return { status: 200, meta };
    }
    if (route.kind === 'news' || route.kind === 'service') {
        const row = await loadDetail(route);
        if (!row) { meta.robots = 'noindex'; return { status: 404, meta }; }
        const title = (lang === 'am' && row.title_am) || row.title;
        const desc = trunc((lang === 'am' && row.description_am) || row.description || description, 200);
        meta.title = `${title} | CCIIRDC`;
        meta.description = desc;
        meta.image = imageUrl(row.image_url);
        meta.alternates = { am: abs(urlFor('am', route.base)), en: abs(urlFor('en', route.base)) };
        meta.noscriptBody = `<h1>${esc(title)}</h1><p>${esc(desc)}</p>`;
        if (route.kind === 'news') {
            const published = row.published_at || row.created_at;
            meta.ld.push({
                '@context': 'https://schema.org', '@type': 'NewsArticle', headline: trunc(title, 110), description: desc,
                image: [meta.image], inLanguage: lang, mainEntityOfPage: meta.canonical,
                datePublished: published ? new Date(published).toISOString() : undefined,
                publisher: { '@type': 'Organization', name: ORG_NAME, logo: { '@type': 'ImageObject', url: abs('/logo.png') } },
            });
        }
        return { status: 200, meta };
    }
    if (route.kind === 'search') {
        meta.title = `${dig(tr, 'search.title') || 'Search'} | CCIIRDC`;
        meta.robots = 'noindex, follow'; // result pages are not worth indexing
        meta.alternates = null;
        return { status: 200, meta };
    }
    if (route.kind === 'private') { meta.robots = 'noindex, nofollow'; meta.title = 'Staff sign-in | CCIIRDC'; return { status: 200, meta }; }
    meta.robots = 'noindex'; // unknown route: the app shows its 404 page, crawlers get a real 404
    return { status: 404, meta };
}

function applyMeta(html, meta) {
    let out = html
        .replace(/<html lang="[^"]*"/, `<html lang="${meta.lang}"`)
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
        .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`)
        .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(meta.title)}$2`)
        .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`)
        .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${esc(meta.image)}$2`);

    const head = [];
    head.push(`<link rel="canonical" href="${esc(meta.canonical)}" />`);
    head.push(`<meta property="og:url" content="${esc(meta.canonical)}" />`);
    head.push(`<meta property="og:locale" content="${meta.lang === 'en' ? 'en_US' : 'am_ET'}" />`);
    if (meta.alternates) {
        head.push(`<link rel="alternate" hreflang="am" href="${esc(meta.alternates.am)}" />`);
        head.push(`<link rel="alternate" hreflang="en" href="${esc(meta.alternates.en)}" />`);
        head.push(`<link rel="alternate" hreflang="x-default" href="${esc(meta.alternates.am)}" />`);
    }
    if (meta.robots) head.push(`<meta name="robots" content="${esc(meta.robots)}" />`);
    for (const ld of meta.ld) head.push(jsonLd(ld));
    out = out.replace('</head>', `  ${head.join('\n  ')}\n</head>`);

    // Crawlable fallback content for visitors/bots without JavaScript
    const links = PAGES.map((p) => `<a href="${esc(urlFor(meta.lang, p))}">${esc(dig(t(meta.lang), NAV_KEYS[p]) || p)}</a>`).join(' | ');
    out = out.replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript><p>${esc('This website needs JavaScript. | ይህ ድረ-ገጽ ጃቫስክሪፕት ያስፈልገዋል።')}</p>${meta.noscriptBody}<nav>${links}</nav></noscript>`);
    return out;
}

/** Express handler for every non-API, non-asset GET: serves the app shell with page-specific head data. */
async function pageHandler(req, res, next) {
    const html = getTemplate();
    if (html === null) return res.status(404).send('Frontend not found. Please run "npm run build" first.');
    try {
        const route = resolveRoute(req.path);
        const { status, meta } = await buildMeta(route);
        res.status(status).set('Content-Type', 'text/html; charset=utf-8').set('Cache-Control', 'no-cache');
        if (meta.robots) res.set('X-Robots-Tag', meta.robots);
        res.send(applyMeta(html, meta));
    } catch (error) {
        logger.error({ code: error.code, msg: error.message, path: req.path }, 'page render failed (plain shell served)');
        res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(html); // fall back to the plain shell
    }
}

// ---- robots.txt and sitemap.xml ----
function robots(req, res) {
    if (config.noindex) return res.type('text/plain').send('User-agent: *\nDisallow: /\n');
    res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(
        ['User-agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /login', 'Disallow: /api/', 'Disallow: /en/admin', 'Disallow: /en/login',
            '', `Sitemap: ${config.siteUrl}/sitemap.xml`, ''].join('\n')
    );
}

async function sitemap(req, res) {
    try {
        const entries = PAGES.map((p) => ({ base: p, lastmod: null }));
        let news = []; let services = [];
        const live = " WHERE status = 'published' AND deleted_at IS NULL";
        try { [news] = await pool.query(`SELECT id, COALESCE(published_at, DATE(created_at)) AS d FROM news${live} ORDER BY created_at DESC LIMIT 5000`); }
        catch { [news] = await pool.query('SELECT id, DATE(created_at) AS d FROM news ORDER BY created_at DESC LIMIT 5000'); }
        try { [services] = await pool.query(`SELECT id, DATE(created_at) AS d FROM services${live} ORDER BY created_at DESC LIMIT 5000`); }
        catch { [services] = await pool.query('SELECT id, DATE(created_at) AS d FROM services ORDER BY created_at DESC LIMIT 5000'); }
        for (const r of news) entries.push({ base: `/news/${encodeURIComponent(r.id)}`, lastmod: r.d });
        for (const r of services) entries.push({ base: `/services/${encodeURIComponent(r.id)}`, lastmod: r.d });

        const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null);
        const url = (e, lang) => {
            const alt = (l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(abs(urlFor(l, e.base)))}"/>`;
            return `<url><loc>${esc(abs(urlFor(lang, e.base)))}</loc>${e.lastmod ? `<lastmod>${day(e.lastmod)}</lastmod>` : ''}${alt('am')}${alt('en')}<xhtml:link rel="alternate" hreflang="x-default" href="${esc(abs(urlFor('am', e.base)))}"/></url>`;
        };
        const body = entries.flatMap((e) => [url(e, 'am'), url(e, 'en')]).join('\n');
        res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(
            `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`
        );
    } catch (error) {
        logger.error({ code: error.code, msg: error.message }, 'sitemap failed');
        res.status(500).type('text/plain').send('Sitemap unavailable');
    }
}

module.exports = { pageHandler, robots, sitemap, resolveRoute, urlFor };
