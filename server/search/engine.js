// A small in-memory search index. It is built from the published content (a few hundred to a few thousand
// items), needs no extra service, and understands Amharic: homophone letters, prefixes such as የ/በ/ለ/ከ,
// and word endings (plurals, ና, ን, ው ...) through consonant-skeleton prefix matching. English words match
// exactly or by prefix. Ranking is TF-IDF with heavier weight for titles.
const { fold, skeleton, hasEthiopic, stripPrefix, words, STOP } = require('./text');

const FIELD_WEIGHT = { title: 6, summary: 3, body: 1 };
const lowerBound = (arr, x) => { let lo = 0; let hi = arr.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid] < x) lo = mid + 1; else hi = mid; } return lo; };
const withPrefix = (sorted, prefix, max = 200) => { const out = []; for (let i = lowerBound(sorted, prefix); i < sorted.length && sorted[i].startsWith(prefix) && out.length < max; i++) out.push(sorted[i]); return out; };

class SearchIndex {
    /**
     * @param {Array<{key:string,type:string,fields:{title?:string[],summary?:string[],body?:string[]}, [k:string]:any}>} docs
     *   `fields.<name>` is a list of texts (e.g. English and Amharic versions).
     */
    constructor(docs, { deferBuild = false } = {}) {
        this.docs = docs;
        this.exact = new Map();  // normalized word -> Map(docIndex -> score)
        this.skel = new Map();   // consonant skeleton -> Map(docIndex -> score)
        if (!deferBuild) { docs.forEach((doc, i) => this.#addDoc(doc, i)); this.#finish(); }
    }

    #finish() {
        this.exactTerms = [...this.exact.keys()].sort();
        this.skelTerms = [...this.skel.keys()].sort();
    }

    /** Builds the index in small slices, yielding to the event loop between them so a big rebuild never freezes the server. */
    static async create(docs, { slice = 20 } = {}) {
        const index = new SearchIndex(docs, { deferBuild: true });
        for (let i = 0; i < docs.length; i++) {
            index.#addDoc(docs[i], i);
            if ((i + 1) % slice === 0) await new Promise((resolve) => setImmediate(resolve));
        }
        index.#finish();
        return index;
    }

    #add(map, term, docIndex, score) {
        let m = map.get(term);
        if (!m) { m = new Map(); map.set(term, m); }
        m.set(docIndex, (m.get(docIndex) || 0) + score);
    }

    #addDoc(doc, i) {
        for (const [field, weight] of Object.entries(FIELD_WEIGHT)) {
            for (const text of doc.fields[field] || []) {
                if (!text) continue;
                for (const w of words(text)) {
                    const variants = [[w.norm, 1]];
                    const stripped = stripPrefix(w.norm);
                    if (stripped) variants.push([stripped, 0.9]);
                    for (const [term, f] of variants) {
                        if (term.length < 2) continue;
                        this.#add(this.exact, term, i, weight * f);
                        if (hasEthiopic(term)) this.#add(this.skel, skeleton(term), i, weight * f);
                    }
                }
            }
        }
    }

    /** Candidate (docIndex -> match strength) for one query word, best kind of match per document. */
    #matchWord(token) {
        const hits = new Map(); // docIndex -> best score contribution
        const put = (map, strength) => {
            if (!map) return;
            for (const [d, s] of map) { const v = strength * (1 + Math.log(s)); if (v > (hits.get(d) || 0)) hits.set(d, v); }
        };
        const variants = [[token, 1]];
        const stripped = stripPrefix(token);
        if (stripped) variants.push([stripped, 0.9]);
        for (const [t, f] of variants) {
            put(this.exact.get(t), 1.0 * f);
            if (hasEthiopic(t)) {
                const s = skeleton(t);
                put(this.skel.get(s), 0.7 * f);                                         // same consonants, other vowels
                if (s.length >= 3) for (const term of withPrefix(this.skelTerms, s)) if (term !== s) put(this.skel.get(term), 0.5 * f); // longer words that start with it
            } else if (t.length >= 3) {
                for (const term of withPrefix(this.exactTerms, t)) if (term !== t) put(this.exact.get(term), 0.6 * f); // English: prefix
            }
        }
        return hits;
    }

    /** Returns { total, partial, results: [{ doc, score, matchedTokens }] } sorted by relevance. */
    search(query, { type, limit = 20, offset = 0 } = {}) {
        let tokens = words(query).map((w) => w.norm).filter((t) => t.length >= 2);
        const useful = tokens.filter((t) => !STOP.has(t));
        if (useful.length > 0) tokens = useful;
        tokens = [...new Set(tokens)].slice(0, 8);
        if (tokens.length === 0) return { total: 0, partial: false, results: [], tokens };

        const N = this.docs.length;
        const perToken = tokens.map((t) => this.#matchWord(t));
        const idf = perToken.map((h) => Math.log(1 + (N + 1) / (h.size + 1)));
        const scores = new Map(); const matched = new Map();
        perToken.forEach((hits, ti) => {
            for (const [d, s] of hits) {
                scores.set(d, (scores.get(d) || 0) + s * idf[ti]);
                matched.set(d, (matched.get(d) || 0) + 1);
            }
        });

        const phrase = fold(query).trim();
        let ranked = [...scores.entries()].map(([d, score]) => {
            const doc = this.docs[d];
            let s = score;
            if (tokens.length > 1 && (doc.fields.title || []).some((t) => fold(t).includes(phrase))) s *= 1.5; // the whole phrase in the title
            return { doc, score: s, matchedTokens: matched.get(d) };
        }).filter((r) => !type || r.doc.type === type);

        const all = ranked.filter((r) => r.matchedTokens === tokens.length);
        let partial = false;
        if (all.length > 0) ranked = all;
        else { partial = true; ranked = ranked.map((r) => ({ ...r, score: r.score * (r.matchedTokens / tokens.length) })); }

        ranked.sort((a, b) => b.score - a.score || String(b.doc.date || '').localeCompare(String(a.doc.date || '')));
        return { total: ranked.length, partial, tokens, results: ranked.slice(offset, offset + limit) };
    }
}

/** Marks where the query words occur in `text` (any word that matches the way the index matches). */
function findMatches(text, tokens) {
    const wanted = tokens.map((t) => ({ t, stripped: stripPrefix(t), s: hasEthiopic(t) ? skeleton(t) : null }));
    const out = [];
    for (const w of words(text)) {
        const ws = hasEthiopic(w.norm) ? skeleton(w.norm) : null;
        const wStripped = stripPrefix(w.norm);
        const ok = wanted.some(({ t, stripped, s }) => {
            const candidates = [t, stripped].filter(Boolean);
            const mine = [w.norm, wStripped].filter(Boolean);
            if (candidates.some((c) => mine.includes(c))) return true;
            if (s && ws) { // Amharic: same consonants, or a longer word that starts with them
                const sk = [s, stripped ? skeleton(stripped) : null].filter(Boolean);
                const wk = [ws, wStripped ? skeleton(wStripped) : null].filter(Boolean);
                return sk.some((a) => wk.some((b) => (b === a) || (a.length >= 3 && b.startsWith(a))));
            }
            return !s && t.length >= 3 && mine.some((m) => m.startsWith(t)); // English prefix
        });
        if (ok) out.push([w.start, w.end]);
    }
    return out;
}

/** A short excerpt around the first match, with the match ranges relative to the excerpt. */
function snippet(text, tokens, size = 180) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return null;
    const matches = findMatches(clean, tokens);
    if (matches.length === 0) return null;
    let start = Math.max(0, matches[0][0] - Math.floor(size / 3));
    if (start > 0) { const sp = clean.lastIndexOf(' ', start); start = sp >= 0 ? sp + 1 : start; }
    let end = Math.min(clean.length, start + size);
    if (end < clean.length) { const sp = clean.indexOf(' ', end); end = sp >= 0 && sp - end < 20 ? sp : end; }
    const prefix = start > 0 ? '… ' : '';
    const text2 = prefix + clean.slice(start, end) + (end < clean.length ? ' …' : '');
    const shift = prefix.length - start;
    return { text: text2, matches: matches.filter(([a, b]) => a >= start && b <= end).map(([a, b]) => [a + shift, b + shift]) };
}

module.exports = { SearchIndex, snippet, findMatches };
