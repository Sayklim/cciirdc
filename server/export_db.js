const pool = require('./db');
const fs = require('fs');
const path = require('path');

async function exportDB() {
    const tables = ['users', 'news', 'services', 'gallery', 'resources', 'feedback', 'site_content'];
    let sqlDump = `-- CCIIRDC Database Dump (MySQL 8.4.0 Compatible)\n`;
    sqlDump += `-- Generated on ${new Date().toISOString()}\n\n`;
    
    sqlDump += `SET NAMES utf8mb4;\n`;
    sqlDump += `SET FOREIGN_KEY_CHECKS = 0;\n`;
    sqlDump += `SET TIME_ZONE = '+00:00';\n`;
    sqlDump += `SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';\n\n`;

    try {
        for (const table of tables) {
            sqlDump += `-- Table: ${table}\n`;
            
            // Get table structure
            const [createTable] = await pool.query(`SHOW CREATE TABLE ${table}`);
            sqlDump += `${createTable[0]['Create Table']};\n\n`;

            // Get data
            const [rows] = await pool.query(`SELECT * FROM ${table}`);
            if (rows.length > 0) {
                sqlDump += `INSERT INTO \`${table}\` VALUES \n`;
                const values = rows.map(row => {
                    const rowValues = Object.values(row).map(val => {
                        if (val === null) return 'NULL';
                        if (typeof val === 'string') return `'${val.replace(/'/g, "''")}'`;
                        if (val instanceof Date) return `'${val.toISOString().slice(0, 19).replace('T', ' ')}'`;
                        if (typeof val === 'object') return `'${JSON.stringify(val).replace(/'/g, "''")}'`;
                        return val;
                    });
                    return `(${rowValues.join(', ')})`;
                });
                sqlDump += values.join(',\n') + ';\n\n';
            }
        }
        sqlDump += `SET FOREIGN_KEY_CHECKS = 1;\n`;

        const dumpPath = path.join(__dirname, '..', 'cciirdc_dump.sql');
        fs.writeFileSync(dumpPath, sqlDump);
        console.log(`Database exported successfully to ${dumpPath}`);
        process.exit(0);
    } catch (error) {
        console.error('Export failed:', error);
        process.exit(1);
    }
}

exportDB();
