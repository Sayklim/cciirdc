// Search engine tests (no database). The corpus is real Amharic and English text taken from the site's own content.
const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { fold, skeleton, words } = require('../search/text');
const { SearchIndex, snippet } = require('../search/engine');
const { evaluate } = require('../search/evaluate');

const D = (key, type, title, summary = '', body = '', extra = {}) => ({ key, type, fields: { title: [].concat(title), summary: [].concat(summary), body: [].concat(body) }, ...extra });

const corpus = [
    D('n1', 'news', ['Low-carbon cement alternative developed', 'ማዕከሉ ከፍተኛ ጥንካሬ ያለው እና ዝቅተኛ ካርበን የሚለቅ የሲሚንቶ አማራጭ አበለፀገ'], ['A sustainable breakthrough in construction materials.', 'የአገር ውስጥ የእሳተ ገሞራ አመድ ግብዓቶችን በመጠቀም በኮንስትራክሽን ማቴሪያል ዘርፍ የተገኘ ዘላቂ ስኬት።']),
    D('n2', 'news', ['Scaling up local production of adhesives', 'የኢንዱስትሪ ደረጃ ማጣበቂያዎችን በአገር ውስጥ የማምረት ስራ ተጀመረ'], ['Reducing import dependence for wood and furniture chemicals.', 'በእንጨት እና የቤት ዕቃዎች ዘርፍ ለሚያስፈልጉ መሰረታዊ የኬሚካል ግብዓቶች የውጭ ጥገኝነትን መቀነስ።']),
    D('s1', 'service', ['Laboratory testing services', 'የላቦራቶሪ ምርመራ አገልግሎቶች'], ['International-standard laboratory tests for chemical and construction inputs.', 'ዓለም አቀፍ ደረጃዎችን የጠበቁ የላቦራቶሪ ምርመራዎችን ማረጋገጥ።']),
    D('s2', 'service', ['Technical support for factories', 'ለፋብሪካዎች የቴክኒክ ድጋፍ'], ['Capacity building and research for manufacturers and investors.', 'ለፋብሪካዎችና ባለሀብቶች የቴክኒክ ድጋፍ፣ የምርምር ሥራዎችና የአቅም ግንባታ አገልግሎቶች።']),
    D('a1', 'service', ['About the center', 'ስለ ማዕከሉ'], [], ['የኬሚካል እና ኮንስትራክሽን ግብዓቶች ኢንዱስትሪ ምርምርና ልማት ማዕከል (CCIIRDC) በኢንዱስትሪ ሚኒስቴር ስር ተዋቅሮ የሚገኝ ተቋም ነው።']),
    D('r1', 'resource', ['Annual research report 2025', 'ዓመታዊ የምርምር ሪፖርት 2025']),
    D('r2', 'resource', ['Cement quality standard (ES 5)', 'የሲሚንቶ ጥራት ደረጃ']),
];
const index = new SearchIndex(corpus);
const top = (q, n = 1, opts) => index.search(q, opts).results.slice(0, n).map((r) => r.doc.key);

describe('text normalization', () => {
    test('is length-preserving so positions line up with the original', () => {
        const s = 'የኬሚካልና ሠላም ዐቢይ Cement ÀB';
        assert.equal(fold(s).length, s.length);
    });
    test('folds interchangeable Amharic letters', () => {
        assert.equal(fold('ሠላም'), fold('ሰላም'));   // ሠ = ሰ
        assert.equal(fold('ሐመር'), fold('ሀመር'));   // ሐ = ሀ
        assert.equal(fold('ኀይል'), fold('ሀይል'));   // ኀ = ሀ
        assert.equal(fold('ዐለም'), fold('አለም'));   // ዐ = አ
        assert.equal(fold('ፀሐይ'), fold('ጸሀይ'));   // ፀ = ጸ and ሐ = ሀ
        assert.equal(fold('ሡ'), fold('ሱ'));         // same for other vowel orders
        assert.equal(fold('Cement'), 'cement');
    });
    test('skeleton ignores vowels', () => {
        assert.equal(skeleton('ኬሚካል'), skeleton('ኬሚካሎ'));
        assert.notEqual(skeleton('ኬሚካል'), skeleton('ኬሚካ'));
    });
    test('splits words at Ethiopic punctuation', () => {
        assert.deepEqual(words('ኬሚካል፣ ምርምር።').map((w) => w.raw), ['ኬሚካል', 'ምርምር']);
    });
});

describe('searching', () => {
    test('finds English words, prefixes and ignores case', () => {
        assert.equal(top('cement')[0], 'n1');
        assert.deepEqual(top('LABORATORY'), ['s1']);
        assert.equal(top('lab', 3).includes('s1'), true, 'prefix match');
        assert.deepEqual(top('adhesive'), ['n2']);
    });
    test('finds Amharic words with attached prefixes and endings (የኬሚካልና contains ኬሚካል)', () => {
        assert.deepEqual(top('ኬሚካል', 3).slice(0, 2).sort(), ['a1', 'n2'].sort());
        assert.deepEqual(top('ላቦራቶሪ'), ['s1']);
    });
    test('matches inflected forms through the consonant skeleton (singular/plural, case endings)', () => {
        assert.equal(top('ፋብሪካ', 2).includes('s2'), true, 'ፋብሪካ finds ለፋብሪካዎችና');
        assert.equal(top('ምርመራ', 2).includes('s1'), true, 'ምርመራ finds ምርመራዎችን and ምርመራ');
        assert.equal(top('አገልግሎት', 3).includes('s1'), true);
    });
    test('tolerates the other spelling of homophone letters', () => {
        const idx = new SearchIndex([D('x', 'news', ['ሠላም ለሁሉም']), D('y', 'news', ['ሌላ ጽሑፍ'])]);
        assert.deepEqual(idx.search('ሰላም').results.map((r) => r.doc.key), ['x']);
        assert.deepEqual(idx.search('ሠላም').results.map((r) => r.doc.key), ['x']);
    });
    test('finds English and Amharic content with either script, and ranks titles above body text', () => {
        const r = index.search('የሲሚንቶ').results.map((x) => x.doc.key);
        assert.ok(r.includes('n1') && r.includes('r2'));
        const idx = new SearchIndex([D('body', 'news', 'Weekly digest', '', 'a long text about cement here'), D('title', 'news', 'Cement', '', 'misc')]);
        assert.equal(idx.search('cement').results[0].doc.key, 'title');
    });
    test('requires all words, and falls back to partial matches (flagged) when no item has them all', () => {
        const all = index.search('laboratory tests');
        assert.equal(all.partial, false);
        assert.equal(all.results[0].doc.key, 's1');
        const partial = index.search('laboratory spaceship');
        assert.equal(partial.partial, true);
        assert.equal(partial.results[0].doc.key, 's1');
    });
    test('handles empty, short, punctuation-only and huge queries safely', () => {
        for (const q of ['', ' ', 'a', '!!!', '።፣፤', 'x'.repeat(5000), '<script>alert(1)</script>', "' OR 1=1 --"]) {
            const r = index.search(q);
            assert.ok(Array.isArray(r.results));
        }
        assert.equal(index.search('ሲሚንቶ ሲሚንቶ ሲሚንቶ').results.length > 0, true);
    });
    test('filters by type and paginates', () => {
        const r = index.search('ምርምር', { type: 'resource' });
        assert.ok(r.results.length >= 1 && r.results.every((x) => x.doc.type === 'resource'));
        const all = index.search('ምርምር');
        const page2 = index.search('ምርምር', { limit: 1, offset: 1 });
        assert.equal(page2.results.length, Math.min(1, all.total - 1));
        assert.equal(page2.total, all.total);
    });
});

describe('snippets', () => {
    test('cuts an excerpt around the match and reports the marked ranges', () => {
        const text = 'ማዕከሉ ' + 'ቃል '.repeat(60) + 'የኬሚካልና ኮንስትራክሽን ግብዓቶች ዘርፍ ' + 'ቃል '.repeat(40);
        const s = snippet(text, ['ኬሚካል']);
        assert.ok(s.text.length < 260 && s.text.startsWith('… '));
        assert.equal(s.matches.length, 1);
        const [a, b] = s.matches[0];
        assert.equal(s.text.slice(a, b), 'የኬሚካልና');
    });
    test('returns null when the text has no match', () => {
        assert.equal(snippet('ምንም የለም', ['cement']), null);
    });
});

describe('quality on a small judged set (recall@3 and mean reciprocal rank)', () => {
    // [query, the item that should be found]
    const judged = [
        ['cement', 'n1'], ['ሲሚንቶ', 'n1'], ['የሲሚንቶ አማራጭ', 'n1'], ['adhesives', 'n2'], ['ማጣበቂያ', 'n2'],
        ['laboratory tests', 's1'], ['ላቦራቶሪ', 's1'], ['ምርመራ', 's1'], ['factories support', 's2'], ['ፋብሪካ', 's2'],
        ['ባለሀብቶች', 's2'], ['investors', 's2'], ['annual report', 'r1'], ['ሪፖርት', 'r1'], ['quality standard', 'r2'],
        ['ደረጃ', 'r2'], ['ኢንዱስትሪ ሚኒስቴር', 'a1'], ['ሠላም', null],
    ].filter(([, expected]) => expected);
    test('meets the minimum quality bar', () => {
        let hits = 0; let rr = 0;
        const misses = [];
        for (const [q, expected] of judged) {
            const keys = index.search(q).results.map((r) => r.doc.key);
            const pos = keys.indexOf(expected);
            if (pos >= 0 && pos < 3) hits++;
            if (pos >= 0) rr += 1 / (pos + 1); else misses.push(q);
        }
        const recall = hits / judged.length; const mrr = rr / judged.length;
        console.log(`search quality: recall@3 ${(recall * 100).toFixed(0)}%, MRR ${mrr.toFixed(2)} on ${judged.length} judged queries; missed: ${misses.join(', ') || 'none'}`);
        assert.ok(recall >= 0.9, `recall@3 ${recall}`);
        assert.ok(mrr >= 0.8, `MRR ${mrr}`);
    });
});

describe('building', () => {
    test('the sliced async build gives the same answers and lets other work run in between', async () => {
        let ticks = 0;
        const timer = setInterval(() => { ticks++; }, 0);
        const many = Array.from({ length: 400 }, (_, i) => D(`k${i}`, 'news', `Item ${i} cement`, 'ሲሚንቶ ምርምር', 'laboratory testing text '.repeat(200)));
        const built = await SearchIndex.create(many, { slice: 10 });
        clearInterval(timer);
        assert.ok(ticks > 0, 'the event loop was not blocked for the whole build');
        const sync = new SearchIndex(corpus);
        const async_ = await SearchIndex.create(corpus);
        assert.deepEqual(async_.search('ኬሚካል').results.map((r) => r.doc.key), sync.search('ኬሚካል').results.map((r) => r.doc.key));
        assert.equal(built.search('item 399').results[0].doc.key, 'k399');
    });
});

describe('evaluation helper', () => {
    test('reports recall, rank and the questions that failed', () => {
        const r = evaluate(index, [
            { query: 'cement', key: 'n1' },            // rank 1
            { query: 'ላቦራቶሪ', key: 's1' },            // rank 1
            { query: 'zirconium', key: 'n1' },         // not found
        ]);
        assert.equal(r.queries, 3);
        assert.ok(Math.abs(r.recallAt3 - 2 / 3) < 1e-9);
        assert.ok(Math.abs(r.mrr - 2 / 3) < 1e-9);
        assert.deepEqual(r.misses, [{ query: 'zirconium', key: 'n1' }]);
    });
});
