// Process entry point (keep this file name: the hosting panel starts `index.js`).
const config = require('./config');
const { logger } = require('./logger');
const pool = require('./db');
const app = require('./app');
const { runMigrations } = require('./migrations/run');
const { clearColumnCache } = require('./columns');

if (require.main === module) {
    app.listen(config.port, async () => {
        logger.info({ port: config.port, env: config.isProduction ? 'production' : 'development', noindex: config.noindex, uploadDir: config.uploadDir }, 'server started');
        try {
            await pool.query('SELECT 1');
            logger.info('database connection ok');
            const applied = await runMigrations(pool);
            clearColumnCache();
            if (applied.length) logger.info({ applied }, 'migrations applied');
        } catch (error) {
            logger.error({ code: error.code, msg: error.message }, 'database connection FAILED');
        }
    });
}

module.exports = app;
