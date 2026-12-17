// Makes a COPY of the production database safe to use on the staging site: removes personal data and
// disables every real login. Run it right after restoring a production backup into the staging database.
//
//   NOINDEX=true node tools/anonymize_staging.js --confirm <database name>
//
// Safety guards: it only runs when NOINDEX=true (staging mode) and when the database name you type equals
// DB_NAME. It prints a new password for the staging administrator account(s); real passwords and two-factor
// settings are replaced. NEVER run it on the live database (the guards exist to stop that).
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

async function anonymize(pool, { log = () => {} } = {}) {
    const staffPassword = crypto.randomBytes(9).toString('base64url');
    const hash = await bcrypt.hash(staffPassword, 12);
    const run = async (label, sql, params = []) => { try { const [r] = await pool.query(sql, params); log(`${label}: ${r.affectedRows} row(s)`); } catch (e) { if (e.code !== 'ER_NO_SUCH_TABLE' && e.code !== 'ER_BAD_FIELD_ERROR') throw e; log(`${label}: skipped (${e.code})`); } };

    await run('contact messages emptied', 'DELETE FROM contact_messages');
    await run('feedback made anonymous', "UPDATE feedback SET name = 'Visitor', email = 'visitor@example.invalid', message = CASE WHEN message IS NULL OR message = '' THEN message ELSE 'Anonymized feedback text' END");
    await run('audit log addresses removed', "UPDATE audit_log SET ip = NULL");
    await run('users: addresses, passwords and sessions replaced',
        "UPDATE users SET email = CONCAT(username, '@example.invalid'), password_hash = ?", [hash]);
    await run('users: two-factor settings cleared', 'UPDATE users SET mfa_enabled = 0, mfa_secret = NULL, mfa_recovery = NULL, mfa_last_step = NULL, token_version = token_version + 1');
    await run('version history emptied', 'DELETE FROM content_revisions');
    return { staffPassword };
}

module.exports = { anonymize };

if (require.main === module) {
    const config = require('../config');
    const arg = (flag) => { const i = process.argv.indexOf(flag); return i > 0 ? process.argv[i + 1] : undefined; };
    if (!config.noindex) { console.error('Refusing to run: this is not a staging copy (NOINDEX=true is not set).'); process.exit(2); }
    if (arg('--confirm') !== process.env.DB_NAME) { console.error(`Refusing to run: pass --confirm ${process.env.DB_NAME || '<database name>'} to confirm the database to change.`); process.exit(2); }
    const pool = require('../db');
    anonymize(pool, { log: (l) => console.log('  ' + l) })
        .then(async ({ staffPassword }) => {
            console.log(`\nDone. Every staff account on this staging copy now has the password:  ${staffPassword}`);
            console.log('Keep it out of chat and email; change it when you invite colleagues.');
            await pool.end();
        })
        .catch(async (e) => { console.error('FAILED:', e.message); await pool.end().catch(() => {}); process.exit(1); });
}
