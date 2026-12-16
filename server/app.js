// Express application assembly (no listening here, so tests can import it).
const config = require('./config'); // validates environment first; exits on unsafe configuration
const express = require('express');
const path = require('path');
const fs = require('fs');
const { securityHeaders, corsMiddleware, errorMiddleware } = require('./security');

const app = express();
app.disable('x-powered-by');
if (config.trustProxy !== false) app.set('trust proxy', config.trustProxy);

app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: config.jsonLimit }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// Simple request logger (path only: query strings may contain sensitive values)
app.use((req, res, next) => {
    if (req.path !== '/api/health') console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Serve the built frontend. Hashed assets are cacheable for a long time; index.html is not.
const distPath = path.resolve(__dirname, 'dist');
app.use(express.static(distPath, {
    setHeaders(res, filePath) {
        if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
        }
    },
}));

app.use('/api', require('./routes'));

// SPA fallback for client-side routes (not for API calls or real static-file requests)
const STATIC_FILE = /\.(js|mjs|css|map|png|jpe?g|gif|svg|webp|avif|ico|json|txt|xml|woff2?|ttf|otf|pdf|webmanifest)$/i;
app.use((req, res, next) => {
    if (req.method !== 'GET' || STATIC_FILE.test(req.path)) return next();
    const indexPath = path.resolve(distPath, 'index.html');
    if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
    res.status(404).send('Frontend not found. Please run "npm run build" first.');
});

app.use(errorMiddleware);

module.exports = app;
