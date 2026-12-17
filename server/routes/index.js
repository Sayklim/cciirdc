// Mounts every API route group under /api.
const express = require('express');
const pool = require('../db');
const V = require('../validators');
const crudRouter = require('./crud');
const { apiLimiter } = require('../security');
const { logger } = require('../logger');
const config = require('../config');
const pkg = require('../package.json');

const api = express.Router();

api.get('/health', async (req, res) => {
    try {
        await pool.query('SELECT 1');
        res.json({ status: 'ok', uptime: Math.round(process.uptime()), version: pkg.version });
    } catch (error) {
        logger.error({ code: error.code, msg: error.message }, 'health check: database unavailable');
        res.status(503).json({ status: 'unavailable' });
    }
});

api.use(apiLimiter);
// Public GET responses may be stored by the browser but must be revalidated (ETag) before reuse,
// so admin edits show immediately while unchanged content costs only a tiny 304.
api.use((req, res, next) => { if (req.method === 'GET') res.set('Cache-Control', 'no-cache'); next(); });
api.use('/auth', require('./auth'));
api.use('/users', require('./users'));
api.use('/content', require('./content'));
api.use('/feedback', require('./feedback'));
api.use('/contact', require('./contact'));
api.use('/client-errors', require('./client-errors'));
api.use('/search', require('./search'));
api.use('/open-data', require('./open-data'));
api.use('/uploads', require('./uploads'));
api.use('/media', require('./media'));
api.use('/audit', require('./audit'));

api.use('/news', crudRouter({
    table: 'news', label: 'News', idPrefix: 'NEWS', schema: V.newsSchema, normalize: V.normalizeNews, getById: true, dated: true, heavy: ['content', 'content_am'],
    columns: [['title', 'title'], ['title_am', 'titleAm'], ['description', 'description'], ['description_am', 'descriptionAm'],
        ['content', 'content'], ['content_am', 'contentAm'], ['author', 'author'], ['author_am', 'authorAm'],
        ['date', 'date'], ['category', 'category'], ['tag', 'tag'], ['image_url', 'imageUrl']],
}));
api.use('/services', crudRouter({
    table: 'services', label: 'Service', idPrefix: 'SVC', schema: V.serviceSchema, normalize: V.normalizeService, getById: true, heavy: ['details', 'details_am'],
    columns: [['title', 'title'], ['title_am', 'titleAm'], ['description', 'description'], ['description_am', 'descriptionAm'],
        ['category', 'category'], ['tag', 'tag'], ['image_url', 'imageUrl'], ['details', 'details'], ['details_am', 'detailsAm']],
}));
api.use('/gallery', crudRouter({
    table: 'gallery', label: 'Gallery item', idPrefix: 'GAL', schema: V.gallerySchema, normalize: V.normalizeGallery, dated: true,
    columns: [['title', 'title'], ['title_am', 'titleAm'], ['description', 'description'], ['description_am', 'descriptionAm'],
        ['date', 'date'], ['category', 'category'], ['location', 'location'], ['location_am', 'locationAm'], ['image_url', 'imageUrl']],
}));
api.use('/resources', crudRouter({
    table: 'resources', label: 'Resource', idPrefix: 'RES', schema: V.resourceSchema, dated: true,
    columns: [['title', 'title'], ['title_am', 'title_am'], ['type', 'type'], ['size', 'size'], ['date', 'date'], ['url', 'url']],
}));

// Unknown API routes
api.use((req, res) => res.status(404).json({ message: 'API Route not found' }));

module.exports = api;
