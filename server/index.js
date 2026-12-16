// Process entry point (keep this file name: the hosting panel starts `index.js`).
const config = require('./config');
const pool = require('./db');
const app = require('./app');
const { runMigrations } = require('./migrations/run');
const { clearColumnCache } = require('./columns');

if (require.main === module) {
    app.listen(config.port, async () => {
        console.log(`Server running on port ${config.port} (${config.isProduction ? 'production' : 'development'})`);
        try {
            await pool.query('SELECT 1');
            console.log('Database connection OK');
            const applied = await runMigrations(pool);
            clearColumnCache();
            if (applied.length) console.log('Applied migrations:', applied.join(', '));
        } catch (error) {
            console.error('Database connection FAILED:', error.code || error.message);
        }
    });
}

module.exports = app;
