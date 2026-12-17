// Receives crash reports from the browser (React error boundary, uncaught errors) and writes them to the
// log, so problems visitors hit become visible without a third-party service. Nothing is stored in the database.
const express = require('express');
const { logger } = require('../logger');
const { clientErrorLimiter } = require('../security');
const V = require('../validators');

const router = express.Router();

router.post('/', clientErrorLimiter, (req, res) => {
    const parsed = V.validate(V.clientErrorSchema, req.body);
    if (!parsed.ok) return res.status(400).json({ message: parsed.message });
    const e = parsed.data;
    logger.warn({
        reqId: req.id, clientError: { message: e.message, stack: e.stack, page: e.page, source: e.source, build: e.build },
        userAgent: String(req.headers['user-agent'] || '').slice(0, 200), ip: req.ip,
    }, 'client error');
    res.status(204).end();
});

module.exports = router;
