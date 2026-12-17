// Public search over published news, services, gallery and resources, in Amharic and English.
const express = require('express');
const { getIndex } = require('../search/service');
const { snippet } = require('../search/engine');
const { hasEthiopic } = require('../search/text');
const { handleError } = require('../security');
const { logger } = require('../logger');
const { badRequest } = require('./http');

const router = express.Router();
const PATHS = { news: (id) => `/news/${encodeURIComponent(id)}`, service: (id) => `/services/${encodeURIComponent(id)}`, gallery: () => '/gallery', resource: () => '/downloads' };
const TYPES = ['news', 'service', 'gallery', 'resource'];

router.get('/', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (q.length < 2) return badRequest(res, 'Type at least 2 characters');
    if (q.length > 100) return badRequest(res, 'The search text is too long (100 characters at most)');
    const type = TYPES.includes(req.query.type) ? req.query.type : undefined;
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);
    const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
    const lang = req.query.lang === 'en' ? 'en' : 'am';
    try {
        const started = Date.now();
        const index = await getIndex();
        const found = index.search(q, { type, limit, offset });
        const results = found.results.map(({ doc, score }) => {
            // Prefer text in the script the person typed (they most likely want to read that language)
            const wantAm = hasEthiopic(q);
            const order = wantAm ? [...doc.texts.summary, ...doc.texts.body] : [...doc.texts.summary.slice().reverse(), ...doc.texts.body.slice().reverse()];
            let snip = null;
            for (const t of order) { snip = snippet(t, found.tokens); if (snip) break; }
            if (!snip) { const first = order.find(Boolean); if (first) snip = { text: String(first).replace(/\s+/g, ' ').slice(0, 160), matches: [] }; }
            return {
                type: doc.type, id: doc.id,
                title: (lang === 'am' && doc.titleAm) || doc.titleEn || doc.titleAm || '', titleEn: doc.titleEn || null, titleAm: doc.titleAm || null,
                snippet: snip, image: doc.image || null, category: doc.category || null, date: doc.date || null,
                path: PATHS[doc.type](doc.id), fileUrl: doc.fileUrl || undefined, score: Math.round(score * 100) / 100,
            };
        });
        // Privacy: the text of a search is logged only when nothing was found (to improve search), cut short
        logger.info({ reqId: req.id, total: found.total, ms: Date.now() - started, zeroResultQuery: found.total === 0 ? q.slice(0, 60) : undefined }, 'search');
        res.json({ query: q, total: found.total, partial: found.partial, results, tookMs: Date.now() - started });
    } catch (error) { handleError(res, error, 'search'); }
});

module.exports = router;
