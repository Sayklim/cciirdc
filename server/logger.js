// Structured (JSON-lines) logging. One line per event, so logs can be searched, counted and alerted on.
// Output goes to stdout; the hosting panel / process manager keeps and rotates it.
// LOG_LEVEL: debug | info (default) | warn | error | silent
const pino = require('pino');
const crypto = require('crypto');

const logger = pino({
    level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'silent' : 'info'),
    base: { app: 'cciirdc' },
    timestamp: pino.stdTimeFunctions.isoTime,
    // Never write credentials or tokens into logs
    redact: { paths: ['req.headers.authorization', 'password', '*.password', 'token', '*.token', 'mfaToken', 'code', 'hash'], censor: '[redacted]' },
});

const ID_OK = /^[A-Za-z0-9._-]{8,64}$/;

/** Gives every request an id (kept if the proxy already sent a sane X-Request-Id) and logs one line per finished request. */
function requestLogger(req, res, next) {
    const incoming = req.headers['x-request-id'];
    req.id = typeof incoming === 'string' && ID_OK.test(incoming) ? incoming : crypto.randomUUID();
    res.setHeader('X-Request-Id', req.id);
    const started = process.hrtime.bigint();
    res.on('finish', () => {
        if (req.path === '/api/health') return; // uptime monitors call this constantly
        const ms = Number(process.hrtime.bigint() - started) / 1e6;
        const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
        logger[level]({
            reqId: req.id, method: req.method, path: req.path, status: res.statusCode, ms: Math.round(ms),
            ip: req.ip, user: req.user ? req.user.username : undefined, bytes: Number(res.getHeader('content-length')) || undefined,
        }, 'request');
    });
    next();
}

module.exports = { logger, requestLogger };
