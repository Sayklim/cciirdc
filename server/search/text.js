// Text normalization for searching Amharic (Ethiopic script) and English together.
// Every step maps one character to one character, so positions in the normalized text equal positions in
// the original text (needed to cut snippets and mark the matching words).

const ETHIOPIC_FIRST = 0x1200;
const ETHIOPIC_LAST = 0x137f;

// Amharic has letter groups that are pronounced the same but written differently (ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, ጸ/ፀ);
// writers mix them freely. Each group is folded onto one form, for all seven vowel orders alike.
const HOMOPHONE_ROW = new Map([
    [0x1210, 0x1200], [0x1280, 0x1200], // ሐ ኀ -> ሀ
    [0x1220, 0x1230],                    // ሠ -> ሰ
    [0x12d0, 0x12a0],                    // ዐ -> አ
    [0x1340, 0x1338],                    // ፀ -> ጸ
]);

const isEthiopic = (cp) => cp >= ETHIOPIC_FIRST && cp <= ETHIOPIC_LAST;
const rowOf = (cp) => cp - ((cp - ETHIOPIC_FIRST) & 7); // first character of the syllable's consonant row

/** Folds one character: lower case for Latin, homophone folding for Ethiopic. Always returns exactly one UTF-16 unit. */
function foldChar(ch) {
    const cp = ch.codePointAt(0);
    if (isEthiopic(cp)) {
        const row = rowOf(cp);
        const target = HOMOPHONE_ROW.get(row);
        return target === undefined ? ch : String.fromCharCode(target + (cp - row));
    }
    const lower = ch.toLowerCase();
    return lower.length === ch.length ? lower : ch;
}

const fold = (text) => Array.from(String(text ?? ''), foldChar).join('');

/** Consonant skeleton: every Ethiopic syllable reduced to its consonant row, ignoring the vowel. */
function skeleton(token) {
    return Array.from(token, (ch) => {
        const cp = ch.codePointAt(0);
        return isEthiopic(cp) ? String.fromCharCode(rowOf(cp)) : ch;
    }).join('');
}

const hasEthiopic = (token) => /[\u1200-\u137f]/.test(token);

// One-syllable prefixes that are written attached to the next word: የ (of), በ (in/by), ለ (for), ከ (from).
const PREFIXES = ['የ', 'በ', 'ለ', 'ከ'];
const stripPrefix = (token) => (hasEthiopic(token) && token.length >= 4 && PREFIXES.includes(token[0]) ? token.slice(1) : null);

// Tiny stop list: only dropped when the query has other words.
const STOP = new Set(['እና', 'ነው', 'ወይም', 'ግን', 'ላይ', 'ውስጥ', 'ወደ', 'the', 'and', 'of', 'in', 'to', 'a', 'an', 'for', 'is', 'on', 'with', 'at', 'by']);

/** Words of a text with their positions in the ORIGINAL text. */
function words(text) {
    const out = [];
    const re = /[\p{L}\p{N}]+/gu;
    let m;
    while ((m = re.exec(text)) !== null) out.push({ start: m.index, end: m.index + m[0].length, raw: m[0], norm: fold(m[0]) });
    return out;
}

module.exports = { fold, skeleton, hasEthiopic, stripPrefix, words, STOP, foldChar };
