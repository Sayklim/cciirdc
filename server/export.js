const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

async function exportDatabase() {
    let pool;
    try {
        console.log("Starting database export...");
        
        pool = await mysql.createPool({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
        });

        const [tables] = await pool.query('SHOW TABLES');
        const dbName = process.env.DB_NAME;
        
        let sqlDump = `-- MEIRDC Database Export (Standard Compatibility Mode)\n-- Generated on: ${new Date().toISOString()}\n\n`;
        
        // Use standard compatibility headers that don't require SUPER privileges
        sqlDump += `SET NAMES utf8mb4;\n`;
        sqlDump += `SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;\n`;
        sqlDump += `SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;\n`;
        sqlDump += `SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO';\n\n`;
        
        // We skip CREATE DATABASE as Plesk usually requires you to create it via the UI first
        sqlDump += `USE \`${dbName}\`;\n\n`;

        for (const tableObj of tables) {
            const tableName = Object.values(tableObj)[0];
            console.log(`Exporting table: ${tableName}`);

            // 1. Get Create Table statement
            const [createTable] = await pool.query(`SHOW CREATE TABLE \`${tableName}\``);
            let createSql = createTable[0]['Create Table'];
            
            // CLEANUP / COMPATIBILITY FIXES:
            // 1. Force InnoDB (Required by many strict hosts/plugins like Group Replication)
            createSql = createSql.replace(/ENGINE=\w+/, 'ENGINE=InnoDB');
            
            // 2. Standardize Collation (utf8mb4_0900_ai_ci is 8.0+ specific, unicode_ci is safer)
            createSql = createSql.replace(/utf8mb4_0900_ai_ci/g, 'utf8mb4_unicode_ci');
            
            // 3. Ensure ENGINE=InnoDB is present if it wasn't there at all
            if (!createSql.includes('ENGINE=InnoDB')) {
                createSql = createSql.replace(/(\))(\s*;?\s*$)/, '$1 ENGINE=InnoDB$2');
            }

            sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
            sqlDump += createSql + ';\n\n';

            // 2. Insert Data
            const [rows] = await pool.query(`SELECT * FROM \`${tableName}\``);
            if (rows.length > 0) {
                // Get column names to ensure explicit insert
                const [cols] = await pool.query(`SHOW COLUMNS FROM \`${tableName}\``);
                const colNames = cols.map(c => `\`${c.Field}\``).join(', ');
                
                sqlDump += `INSERT INTO \`${tableName}\` (${colNames}) VALUES \n`;
                const inserts = rows.map(row => {
                    const values = Object.values(row).map(val => {
                        if (val === null) return 'NULL';
                        // mysql2 handles dates, strings, and numbers correctly with escape()
                        // We only JSON.stringify if it's a plain object (for JSON columns)
                        if (typeof val === 'object' && !(val instanceof Date)) {
                           return pool.escape(JSON.stringify(val));
                        }
                        return pool.escape(val);
                    });
                    return `(${values.join(', ')})`;
                });
                sqlDump += inserts.join(',\n') + ';\n\n';
            }
        }

        const outputPath = path.join(__dirname, 'meirdc_dump.sql');
        fs.writeFileSync(outputPath, sqlDump);
        console.log(`\n✅ Success! Database exported to: ${outputPath}`);
        console.log(`You can now import this file into your Plesk server.`);
        
    } catch (error) {
        console.error("Export failed:", error);
    } finally {
        if (pool) await pool.end();
    }
}

exportDatabase();
