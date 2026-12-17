// Security middleware: headers, CORS, rate limiting, error handling.
const helmet = require('helmet');
const cors = require('cors');
const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const config = require('./config');
const { logger } = require('./logger');

const tooMany = (message) => ({ message });

const securityHeaders = helmet({
    contentSecurityPolicy: {
        useDefaults: false,
        reportOnly: config.cspReportOnly,
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            // Tailwind/framer-motion emit inline style attributes. Fonts are self-hosted.
            styleSrc: ["'self'", "'unsafe-inline'"],
            fontSrc: ["'self'", 'data:'],
            // Admins can enter external image URLs and base64 uploads
            imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
            connectSrc: ["'self'"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
            frameAncestors: ["'none'"],
            ...(config.isProduction ? { upgradeInsecureRequests: [] } : {}),
        },
    },
    hsts: config.isProduction ? { maxAge: 15552000, includeSubDomains: true } : false,
    crossOriginEmbedderPolicy: false, // would block cross-origin images
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
});

const corsMiddleware = cors({
    origin(origin, callback) {
        // No Origin header = same-origin or non-browser client: allowed (auth still applies).
        if (!origin || config.corsOrigins.includes(origin)) return callback(null, true);
        return callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
});

const limiterBase = { standardHeaders: 'draft-7', legacyHeaders: false };

// 10 failed logins / 15 min per IP + username (successful logins are not counted)
const loginLimiter = rateLimit({
    ...limiterBase, windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.username || '').toLowerCase().slice(0, 100)}`,
    message: tooMany('Too many login attempts. Try again later.'),
});
// Broader per-IP cap on the login route to stop username-spraying
const loginIpLimiter = rateLimit({
    ...limiterBase, windowMs: 15 * 60 * 1000, limit: 50, skipSuccessfulRequests: true,
    message: tooMany('Too many login attempts. Try again later.'),
});
// 10 wrong codes / 15 min per IP (successful requests are not counted)
const mfaLimiter = rateLimit({
    ...limiterBase, windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true,
    message: tooMany('Too many attempts. Try again later.'),
});
const feedbackLimiter = rateLimit({
    ...limiterBase, windowMs: 10 * 60 * 1000, limit: 5,
    message: tooMany('Too many submissions. Please try again later.'),
});
const contactLimiter = rateLimit({
    ...limiterBase, windowMs: 10 * 60 * 1000, limit: 5,
    message: tooMany('Too many messages. Please try again later.'),
});
const uploadLimiter = rateLimit({
    ...limiterBase, windowMs: 10 * 60 * 1000, limit: 60,
    message: tooMany('Too many uploads. Please try again later.'),
});
// Browser crash reports: a few per visitor and window, so a broken page cannot flood the log
const clientErrorLimiter = rateLimit({
    ...limiterBase, windowMs: 10 * 60 * 1000, limit: 20,
    message: tooMany('Too many reports.'),
});
const apiLimiter = rateLimit({
    ...limiterBase, windowMs: 60 * 1000, limit: 300,
    message: tooMany('Too many requests.'),
});

// Logs details server-side only; clients get a generic message.
function handleError(res, error, context = '') {
    logger.error({ reqId: res.req && res.req.id, context, code: error && error.code, msg: error && error.message, stack: error && error.code ? undefined : error && error.stack }, 'request failed');
    if (error && error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'Record already exists' });
    return res.status(500).json({ message: 'Internal server error' });
}

// Final Express error handler (body parse errors, unexpected throws)
function errorMiddleware(err, req, res, next) {
    if (err && (err.status === 404 || err.statusCode === 404)) return res.status(404).json({ message: 'Not found' });
    if (err && (err.type === 'entity.too.large' || err.status === 413)) {
        return res.status(413).json({ message: 'Request body too large' });
    }
    if (err && (err.type === 'entity.parse.failed' || err instanceof SyntaxError)) {
        return res.status(400).json({ message: 'Malformed JSON body' });
    }
    logger.error({ reqId: req.id, msg: err && err.message, stack: err && err.stack }, 'unhandled error');
    return res.status(500).json({ message: 'Internal server error' });
}

module.exports = {
    securityHeaders, corsMiddleware, loginLimiter, loginIpLimiter, mfaLimiter,
    feedbackLimiter, contactLimiter, uploadLimiter, clientErrorLimiter, apiLimiter, handleError, errorMiddleware,
};
