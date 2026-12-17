// Express application assembly (no listening here, so tests can import it).
const config = require('./config'); // validates environment first; exits on unsafe configuration
const express = require('express');
const path = require('path');
const compression = require('compression');
const { securityHeaders, corsMiddleware, errorMiddleware } = require('./security');
const seo = require('./seo');
const { requestLogger } = require('./logger');

const app = express();
app.disable('x-powered-by');
if (config.trustProxy !== false) app.set('trust proxy', config.trustProxy);

app.use(compression()); // gzip/deflate for text responses (HTML, JS, CSS, JSON)
app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: config.jsonLimit }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

if (config.noindex) {
    // Staging: never let search engines index this copy
    app.use((req, res, next) => { res.setHeader('X-Robots-Tag', 'noindex, nofollow'); next(); });
}
app.use(requestLogger); // request id + one JSON line per request (path only: query strings may hold sensitive values)

// Uploaded images/documents: random immutable names, so they can be cached for a year.
// The sandbox CSP and nosniff keep uploaded files from ever being executed as pages.
app.use('/uploads', express.static(config.uploadDir, {
    index: false, dotfiles: 'deny', fallthrough: false, maxAge: '365d', immutable: true,
    setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    },
}));

// Serve the built frontend. Hashed assets are cacheable for a long time; HTML is served by seo.pageHandler.
const distPath = path.resolve(__dirname, 'dist');
app.use(express.static(distPath, {
    index: false,
    setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
        }
    },
}));

app.get('/robots.txt', seo.robots);
app.get('/sitemap.xml', seo.sitemap);

app.use('/api', require('./routes'));

// Client-side routes: the app shell with page-specific head data (not for real static-file requests)
const STATIC_FILE = /\.(js|mjs|css|map|png|jpe?g|gif|svg|webp|avif|ico|json|txt|xml|woff2?|ttf|otf|pdf|webmanifest)$/i;
app.use((req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method) || STATIC_FILE.test(req.path)) return next();
    return seo.pageHandler(req, res, next);
});

app.use(errorMiddleware);

module.exports = app;
