const pool = require('./db');

async function check() {
    try {
        const [rows] = await pool.query('SELECT * FROM site_content');
        console.log('--- SITE CONTENT ---');
        rows.forEach(row => {
            console.log(`KEY: ${row.content_key}`);
            console.log(`DATA: ${JSON.stringify(row.content_data, null, 2).substring(0, 500)}...`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
