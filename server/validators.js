// Request validation (zod). Frontend field aliases (camelCase / snake_case) are normalized first.
const { z } = require('zod');
const crypto = require('crypto');

const ID_RE = /^[A-Za-z0-9_-]{1,50}$/;
const str = (max) => z.string().max(max);
const optStr = (max) => z.preprocess((v) => (v == null ? '' : v), z.string().max(max)).optional();
const IMAGE_MAX = 12 * 1024 * 1024; // data URLs until uploads move to files (T-029)

const pick = (o, ...keys) => {
    for (const k of keys) if (o[k] !== undefined && o[k] !== null) return o[k];
    return undefined;
};

const idField = z.string().regex(ID_RE, 'Invalid id').optional();
const statusField = z.enum(['draft', 'in_review', 'published']).optional();

const newsSchema = z.object({
    id: idField, status: statusField,
    title: str(500).min(1),
    titleAm: optStr(500), description: optStr(5000), descriptionAm: optStr(5000),
    content: optStr(2_000_000), contentAm: optStr(2_000_000),
    author: optStr(100), authorAm: optStr(100), date: optStr(50),
    category: optStr(50), tag: optStr(50), imageUrl: optStr(IMAGE_MAX),
});

const serviceSchema = z.object({
    id: idField, status: statusField,
    title: str(500).min(1),
    titleAm: optStr(500), description: optStr(5000), descriptionAm: optStr(5000),
    category: optStr(100), tag: optStr(50), imageUrl: optStr(IMAGE_MAX),
    details: optStr(2_000_000), detailsAm: optStr(2_000_000),
});

const gallerySchema = z.object({
    id: idField, status: statusField,
    title: str(500).min(1),
    titleAm: optStr(500), description: optStr(5000), descriptionAm: optStr(5000),
    date: optStr(50), category: optStr(50),
    location: optStr(1000), locationAm: optStr(1000), imageUrl: optStr(IMAGE_MAX),
});

const resourceSchema = z.object({
    id: idField, status: statusField,
    title: str(500).min(1),
    title_am: optStr(500), type: optStr(50), size: optStr(20), date: optStr(50),
    url: optStr(IMAGE_MAX),
});

const feedbackSchema = z.object({
    name: optStr(255), email: optStr(255), message: optStr(5000),
    rating: z.coerce.number().int().min(0).max(5).nullable().optional(),
});

const contactSchema = z.object({
    kind: z.enum(['contact', 'service_request']).default('contact'),
    name: z.string().trim().min(1).max(255),
    email: z.string().trim().email().max(255),
    organization: optStr(255), jobTitle: optStr(255), subject: optStr(255),
    message: z.string().trim().min(5).max(5000),
});

const clientErrorSchema = z.object({
    message: str(500), stack: optStr(4000), page: optStr(300), source: optStr(60), build: optStr(60),
});

const mediaSchema = z.object({ altEn: optStr(500), altAm: optStr(500) });

const loginSchema = z.object({
    username: str(100).min(1),
    password: str(200).min(1),
});

const userCreateSchema = z.object({
    username: z.string().trim().min(3).max(100),
    email: z.string().trim().email().max(255),
    role: z.enum(['admin', 'editor', 'guest']),
    password: str(200),
});
const userUpdateSchema = z.object({
    username: z.string().trim().min(3).max(100).optional(),
    email: z.string().trim().email().max(255).optional(),
    role: z.enum(['admin', 'editor', 'guest']).optional(),
});

const normalizeNews = (b) => ({
    ...b,
    titleAm: pick(b, 'titleAm', 'title_am'), descriptionAm: pick(b, 'descriptionAm', 'description_am'),
    contentAm: pick(b, 'contentAm', 'content_am'), authorAm: pick(b, 'authorAm', 'author_am'),
    imageUrl: pick(b, 'imageUrl', 'image_url'),
});
const normalizeService = (b) => ({
    ...b,
    titleAm: pick(b, 'titleAm', 'title_am'), descriptionAm: pick(b, 'descriptionAm', 'description_am'),
    detailsAm: pick(b, 'detailsAm', 'details_am'), imageUrl: pick(b, 'imageUrl', 'image_url'),
});
const normalizeGallery = (b) => ({
    ...b,
    titleAm: pick(b, 'titleAm', 'title_am'), descriptionAm: pick(b, 'descriptionAm', 'description_am'),
    locationAm: pick(b, 'locationAm', 'location_am'), imageUrl: pick(b, 'imageUrl', 'image_url'),
});

const newId = (prefix) => `${prefix}-${crypto.randomUUID()}`.slice(0, 50);

// Returns { ok: true, data } or { ok: false, message }.
function validate(schema, body, normalize) {
    const input = normalize ? normalizeSafe(normalize, body) : body;
    const result = schema.safeParse(input);
    if (!result.success) {
        const issue = result.error.issues[0];
        return { ok: false, message: `Invalid ${issue.path.join('.') || 'request'}: ${issue.message}` };
    }
    return { ok: true, data: result.data };
}
const normalizeSafe = (fn, body) => (body && typeof body === 'object' && !Array.isArray(body) ? fn(body) : body);

// Password policy: length-based (NIST style), no composition rules.
function checkPassword(password, minLength) {
    if (typeof password !== 'string' || password.length < minLength) {
        return `Password must be at least ${minLength} characters`;
    }
    if (password.length > 200) return 'Password is too long';
    return null;
}

// site_content keys: allow-list with the roles that may write them.
const CONTENT_KEYS = {
    home_content: ['admin'], about_content: ['admin'], contact_content: ['admin'],
    footer_content: ['admin'], brand_content: ['admin'],
    news_header: ['admin', 'editor'], services_header: ['admin', 'editor'],
    gallery_header: ['admin', 'editor'], resources_header: ['admin', 'editor'],
};

module.exports = {
    validate, checkPassword, newId, CONTENT_KEYS,
    newsSchema, serviceSchema, gallerySchema, resourceSchema, feedbackSchema,
    loginSchema, mediaSchema, clientErrorSchema, contactSchema, userCreateSchema, userUpdateSchema,
    normalizeNews, normalizeService, normalizeGallery,
};
