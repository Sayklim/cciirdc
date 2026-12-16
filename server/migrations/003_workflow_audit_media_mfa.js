// Stage 5 schema: publishing workflow columns, revisions, audit log, media library, admin MFA.
// Additive and idempotent. Existing content stays visible: every existing row becomes status 'published'.
// Rollback: the new columns/tables can simply be ignored (or dropped); no existing data is changed.
const CONTENT_TABLES = ['news', 'services', 'gallery', 'resources'];

const hasColumn = async (pool, table, column) => {
    const [rows] = await pool.query(
        'SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?', [table, column]);
    return rows.length > 0;
};
const hasIndex = async (pool, table, index) => {
    const [rows] = await pool.query(
        'SELECT 1 FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = ? AND index_name = ?', [table, index]);
    return rows.length > 0;
};
const addColumn = async (pool, table, column, definition) => {
    if (!(await hasColumn(pool, table, column))) await pool.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
};

async function up(pool) {
    for (const table of CONTENT_TABLES) {
        await addColumn(pool, table, 'status', "ENUM('draft','in_review','published') NOT NULL DEFAULT 'published'");
        await addColumn(pool, table, 'deleted_at', 'TIMESTAMP NULL DEFAULT NULL');
        await addColumn(pool, table, 'updated_at', 'TIMESTAMP NULL DEFAULT NULL');
        await addColumn(pool, table, 'updated_by', 'VARCHAR(100) NULL');
        if (!(await hasIndex(pool, table, `idx_${table}_status`))) {
            await pool.query(`ALTER TABLE ${table} ADD INDEX idx_${table}_status (status, deleted_at)`);
        }
    }

    await pool.query(`CREATE TABLE IF NOT EXISTS content_revisions (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        entity VARCHAR(40) NOT NULL,
        entity_id VARCHAR(100) NOT NULL,
        action VARCHAR(20) NOT NULL,
        status VARCHAR(20) NULL,
        snapshot LONGTEXT NOT NULL,
        user_id VARCHAR(50) NULL,
        username VARCHAR(100) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_revisions_entity (entity, entity_id, id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

    await pool.query(`CREATE TABLE IF NOT EXISTS audit_log (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        user_id VARCHAR(50) NULL,
        username VARCHAR(100) NULL,
        role VARCHAR(20) NULL,
        action VARCHAR(60) NOT NULL,
        entity VARCHAR(40) NULL,
        entity_id VARCHAR(100) NULL,
        summary VARCHAR(255) NULL,
        ip VARCHAR(64) NULL,
        INDEX idx_audit_created (created_at),
        INDEX idx_audit_entity (entity, entity_id),
        INDEX idx_audit_user (username)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

    await pool.query(`CREATE TABLE IF NOT EXISTS media (
        id VARCHAR(50) PRIMARY KEY,
        url VARCHAR(255) NOT NULL,
        original_name VARCHAR(255) NULL,
        mime VARCHAR(100) NULL,
        kind VARCHAR(20) NULL,
        size INT NULL,
        alt_en VARCHAR(500) NULL,
        alt_am VARCHAR(500) NULL,
        uploaded_by VARCHAR(100) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_media_url (url),
        INDEX idx_media_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

    await addColumn(pool, 'users', 'token_version', 'INT NOT NULL DEFAULT 0');
    await addColumn(pool, 'users', 'mfa_secret', 'VARCHAR(255) NULL');
    await addColumn(pool, 'users', 'mfa_enabled', 'TINYINT(1) NOT NULL DEFAULT 0');
    await addColumn(pool, 'users', 'mfa_recovery', 'TEXT NULL');
    await addColumn(pool, 'users', 'mfa_last_step', 'BIGINT NULL');
}

module.exports = { up };
