// Central, validated configuration. The server refuses to start with unsafe settings.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

const isProduction = process.env.NODE_ENV === 'production';
const MIN_SECRET_LENGTH = 32;

function fatal(message) {
    // Never print secret values, only what is wrong.
    console.error(`[config] FATAL: ${message}`);
    process.exit(1);
}

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
    fatal('JWT_SECRET is not set. Generate one with: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'hex\'))"');
}
if (jwtSecret.length < MIN_SECRET_LENGTH) {
    fatal(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters.`);
}

const splitList = (value) => (value || '').split(',').map((s) => s.trim()).filter(Boolean);

// Browser origins allowed to call the API from another origin.
// Same-origin requests (production: SPA served by this server) need no entry.
const corsOrigins = splitList(process.env.CORS_ORIGINS);
if (!isProduction && corsOrigins.length === 0) {
    corsOrigins.push('http://localhost:5173', 'http://127.0.0.1:5173');
}

// Number of reverse proxies in front of Node (Plesk/nginx = usually 1). Needed so
// rate limiting sees the real client IP. Verify with the hosting administrator.
const trustProxy = process.env.TRUST_PROXY !== undefined
    ? (Number.isNaN(Number(process.env.TRUST_PROXY)) ? process.env.TRUST_PROXY : Number(process.env.TRUST_PROXY))
    : (isProduction ? 1 : false);

// Public origin used in sitemap, canonical and social-preview URLs. Set SITE_URL per environment.
const siteUrl = (process.env.SITE_URL || 'https://cciirc.gov.et').replace(/\/+$/, '');

// Uploaded images/documents live here, OUTSIDE the deployed build so redeploys never erase them.
// Point UPLOAD_DIR at a persistent folder on the host (it must be writable by the Node user).
const uploadDir = path.resolve(process.env.UPLOAD_DIR || path.join(__dirname, 'uploads'));

// Editors normally submit work for review and administrators publish. Set EDITORS_CAN_PUBLISH=true to
// keep the older behavior where editors publish and change live content directly.
const editorsCanPublish = process.env.EDITORS_CAN_PUBLISH === 'true';

// Admin two-factor authentication (TOTP). MFA_KEY (32+ chars, keep it stable: it encrypts the stored
// secrets) switches the feature on; REQUIRE_ADMIN_MFA=true then forces every administrator to enroll.
const mfaKey = process.env.MFA_KEY && process.env.MFA_KEY.length >= 32 ? process.env.MFA_KEY : null;
const requireAdminMfa = process.env.REQUIRE_ADMIN_MFA === 'true';
if (requireAdminMfa && !mfaKey) fatal('REQUIRE_ADMIN_MFA=true needs MFA_KEY (at least 32 characters).');

// Staging copy: ask search engines not to index anything (robots.txt Disallow: / and X-Robots-Tag on every response).
const noindex = process.env.NOINDEX === 'true';

module.exports = {
    isProduction,
    noindex,
    editorsCanPublish,
    mfaKey,
    requireAdminMfa,
    siteUrl,
    uploadDir,
    maxImageBytes: 5 * 1024 * 1024,
    maxDocumentBytes: 20 * 1024 * 1024,
    port: Number(process.env.PORT) || 5000,
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
    corsOrigins,
    trustProxy,
    cspReportOnly: process.env.CSP_REPORT_ONLY === 'true',
    jsonLimit: process.env.JSON_LIMIT || '25mb', // lower after media moves out of the database (T-029)
    bcryptCost: Number(process.env.BCRYPT_COST) || 12,
    minPasswordLength: 10,
};
