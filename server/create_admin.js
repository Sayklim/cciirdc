// Creates (or, with --reset, resets the password of) an administrator account.
// Credentials come from environment variables so nothing is stored in code or shell history files:
//   ADMIN_USERNAME=... ADMIN_EMAIL=... ADMIN_PASSWORD=... node create_admin.js [--reset]
//   ADMIN_USERNAME=... node create_admin.js --reset-mfa     (locked out of two-factor authentication: turns it off for that user)
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const pool = require('./db');

(async () => {
    const { ADMIN_USERNAME: username, ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
    const reset = process.argv.includes('--reset');
    if (process.argv.includes('--reset-mfa')) {
        if (!username) { console.error('Set ADMIN_USERNAME.'); process.exit(1); }
        try {
            const [r] = await pool.query('UPDATE users SET mfa_enabled = 0, mfa_secret = NULL, mfa_recovery = NULL, mfa_last_step = NULL, token_version = token_version + 1 WHERE username = ?', [username]);
            console.log(r.affectedRows ? 'Two-factor authentication turned off for that user.' : 'No such user.');
            process.exit(r.affectedRows ? 0 : 1);
        } catch (error) { console.error('Failed:', error.code || error.message); process.exit(1); }
    }
    if (!username || !password || (!email && !reset)) {
        console.error('Set ADMIN_USERNAME, ADMIN_PASSWORD and (for new accounts) ADMIN_EMAIL.');
        process.exit(1);
    }
    if (password.length < 10) {
        console.error('Password must be at least 10 characters.');
        process.exit(1);
    }
    try {
        const hash = await bcrypt.hash(password, 12);
        const [rows] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
        if (rows.length && !reset) {
            console.error('User already exists. Use --reset to change the password.');
            process.exit(1);
        }
        if (rows.length) {
            await pool.query("UPDATE users SET password_hash = ?, role = 'admin' WHERE id = ?", [hash, rows[0].id]);
            console.log('Administrator password reset.');
        } else {
            await pool.query(
                "INSERT INTO users (id, username, email, password_hash, role) VALUES (?, ?, ?, ?, 'admin')",
                [`USR-${crypto.randomUUID()}`.slice(0, 50), username, email, hash]
            );
            console.log('Administrator created.');
        }
        process.exit(0);
    } catch (error) {
        console.error('Failed:', error.code || error.message);
        process.exit(1);
    }
})();
