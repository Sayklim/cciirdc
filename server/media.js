// File-type detection by content (magic bytes), never by the client-supplied name or MIME type.
// Only formats that cannot carry active content are allowed (no SVG/HTML).
const ALLOWED = {
    png:  { mime: 'image/png',       kind: 'image' },
    jpg:  { mime: 'image/jpeg',      kind: 'image' },
    gif:  { mime: 'image/gif',       kind: 'image' },
    webp: { mime: 'image/webp',      kind: 'image' },
    pdf:  { mime: 'application/pdf', kind: 'document' },
    // Office documents are ZIP (docx/xlsx/pptx) or OLE (doc/xls/ppt) containers; they are only ever
    // downloaded (nosniff + sandbox CSP on /uploads), never rendered by the browser.
    docx: { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', kind: 'document' },
    xlsx: { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', kind: 'document' },
    pptx: { mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', kind: 'document' },
    zip:  { mime: 'application/zip', kind: 'document' },
    doc:  { mime: 'application/msword', kind: 'document' },
    xls:  { mime: 'application/vnd.ms-excel', kind: 'document' },
    ppt:  { mime: 'application/vnd.ms-powerpoint', kind: 'document' },
};
const ZIP_FAMILY = ['docx', 'xlsx', 'pptx', 'zip'];
const OLE_FAMILY = ['doc', 'xls', 'ppt'];

function detectType(buf) {
    if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
    if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
    if (buf.slice(0, 6).toString('latin1') === 'GIF87a' || buf.slice(0, 6).toString('latin1') === 'GIF89a') return 'gif';
    if (buf.slice(0, 4).toString('latin1') === 'RIFF' && buf.slice(8, 12).toString('latin1') === 'WEBP') return 'webp';
    if (buf.slice(0, 5).toString('latin1') === '%PDF-') return 'pdf';
    return null;
}

const extOf = (hint) => {
    const h = String(hint || '').toLowerCase();
    const byMime = Object.entries(ALLOWED).find(([, v]) => v.mime === h);
    if (byMime) return byMime[0];
    return (h.split('.').pop() || '').replace(/[^a-z0-9]/g, '');
};

/**
 * Returns { type, mime, kind } for an allowed buffer, or null.
 * `hint` (file name or MIME type) only chooses between formats that share a container signature.
 */
function classify(buf, hint) {
    const type = detectType(buf);
    if (type) return { type, ...ALLOWED[type] };
    if (Buffer.isBuffer(buf) && buf.length >= 8) {
        const ext = extOf(hint);
        if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) {
            const t = ZIP_FAMILY.includes(ext) ? ext : 'zip';
            return { type: t, ...ALLOWED[t] };
        }
        if (buf.slice(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) && OLE_FAMILY.includes(ext)) {
            return { type: ext, ...ALLOWED[ext] };
        }
    }
    return null;
}

const DATA_URL = /^data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/i;
/** Decodes a base64 data URL into a Buffer, or null if it is not one. */
function decodeDataUrl(value) {
    if (typeof value !== 'string' || !value.startsWith('data:')) return null;
    const m = DATA_URL.exec(value);
    if (!m) return null;
    return Object.assign(Buffer.from(m[2].replace(/\s+/g, ''), 'base64'), { declaredMime: m[1] });
}

module.exports = { classify, detectType, decodeDataUrl, ALLOWED };
