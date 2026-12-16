// Time-based one-time passwords (RFC 6238: HMAC-SHA1, 30 s steps, 6 digits) for administrator sign-in,
// plus encrypted storage of the shared secret and one-time recovery codes. No external services.
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const config = require('./config');

const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const STEP_SECONDS = 30;

function base32Encode(buf) {
    let bits = 0; let value = 0; let out = '';
    for (const byte of buf) {
        value = (value << 8) | byte; bits += 8;
        while (bits >= 5) { out += B32[(value >>> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits > 0) out += B32[(value << (5 - bits)) & 31];
    return out;
}
function base32Decode(str) {
    let bits = 0; let value = 0; const out = [];
    for (const ch of str.replace(/=+$/, '').toUpperCase()) {
        const idx = B32.indexOf(ch);
        if (idx < 0) throw new Error('invalid base32');
        value = (value << 5) | idx; bits += 5;
        if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
    }
    return Buffer.from(out);
}

const generateSecret = () => base32Encode(crypto.randomBytes(20));

function hotp(secretBase32, counter) {
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(BigInt(counter));
    const hmac = crypto.createHmac('sha1', base32Decode(secretBase32)).update(buf).digest();
    const offset = hmac[hmac.length - 1] & 0x0f;
    const code = ((hmac[offset] & 0x7f) << 24) | (hmac[offset + 1] << 16) | (hmac[offset + 2] << 8) | hmac[offset + 3];
    return String(code % 1_000_000).padStart(6, '0');
}
const currentStep = (now = Date.now()) => Math.floor(now / 1000 / STEP_SECONDS);

/**
 * Checks a code against the previous, current and next time step (clock drift).
 * Returns the matching step (so it can be stored and never accepted twice) or null.
 */
function verifyTotp(secretBase32, code, lastUsedStep = null, now = Date.now()) {
    const clean = String(code || '').replace(/\s+/g, '');
    if (!/^\d{6}$/.test(clean)) return null;
    const step = currentStep(now);
    for (const candidate of [step, step - 1, step + 1]) {
        if (lastUsedStep != null && candidate <= Number(lastUsedStep)) continue;
        const expected = hotp(secretBase32, candidate);
        if (crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(clean))) return candidate;
    }
    return null;
}

const otpauthUri = (secret, account) =>
    `otpauth://totp/${encodeURIComponent(`CCIIRDC:${account}`)}?secret=${secret}&issuer=CCIIRDC&algorithm=SHA1&digits=6&period=${STEP_SECONDS}`;

// ---- encryption of the stored secret (AES-256-GCM; key from MFA_KEY, which must stay stable) ----
const key = () => crypto.createHash('sha256').update(String(config.mfaKey)).digest();
function encrypt(text) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv);
    const enc = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), enc]).toString('base64');
}
function decrypt(payload) {
    const raw = Buffer.from(payload, 'base64');
    const decipher = crypto.createDecipheriv('aes-256-gcm', key(), raw.subarray(0, 12));
    decipher.setAuthTag(raw.subarray(12, 28));
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8');
}

// ---- recovery codes: 8 single-use codes, shown once, stored hashed ----
async function newRecoveryCodes() {
    const codes = Array.from({ length: 8 }, () => {
        const raw = crypto.randomBytes(5).toString('hex'); // 10 hex chars
        return `${raw.slice(0, 5)}-${raw.slice(5)}`;
    });
    const hashes = await Promise.all(codes.map((c) => bcrypt.hash(c, 8)));
    return { codes, hashes };
}
/** Returns the remaining hashes if `code` matched one (that one is consumed), or null. */
async function consumeRecoveryCode(hashes, code) {
    const clean = String(code || '').trim().toLowerCase();
    if (!/^[0-9a-f]{5}-[0-9a-f]{5}$/.test(clean)) return null;
    for (let i = 0; i < hashes.length; i++) {
        if (await bcrypt.compare(clean, hashes[i])) return hashes.filter((_, j) => j !== i);
    }
    return null;
}

module.exports = {
    generateSecret, hotp, verifyTotp, currentStep, otpauthUri, encrypt, decrypt, newRecoveryCodes, consumeRecoveryCode, base32Encode, base32Decode,
};
