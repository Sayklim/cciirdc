// Parses the free-text dates stored in content ("March 16, 2026", "2026-03-16", "16 March 2026")
// into a YYYY-MM-DD string, or null when the text is not a recognizable date.
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

const monthIndex = (name) => {
    const n = name.toLowerCase();
    const i = MONTHS.findIndex((m) => m === n || m.slice(0, 3) === n.slice(0, 3));
    return i < 0 ? -1 : i + 1;
};
const pad = (n) => String(n).padStart(2, '0');
const valid = (y, m, d) => {
    if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1) return false;
    return d <= new Date(Date.UTC(y, m, 0)).getUTCDate();
};

function parseDisplayDate(text) {
    if (typeof text !== 'string') return null;
    const s = text.trim();
    let m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ].*)?$/.exec(s))) {
        const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
        return valid(y, mo, d) ? `${y}-${pad(mo)}-${pad(d)}` : null;
    }
    if ((m = /^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/.exec(s))) {
        const mo = monthIndex(m[1]); const d = Number(m[2]); const y = Number(m[3]);
        return mo > 0 && valid(y, mo, d) ? `${y}-${pad(mo)}-${pad(d)}` : null;
    }
    if ((m = /^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\.?,?\s+(\d{4})$/.exec(s))) {
        const mo = monthIndex(m[2]); const d = Number(m[1]); const y = Number(m[3]);
        return mo > 0 && valid(y, mo, d) ? `${y}-${pad(mo)}-${pad(d)}` : null;
    }
    return null;
}

module.exports = { parseDisplayDate };
