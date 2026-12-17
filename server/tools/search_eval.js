// Checks search quality with real questions from your visitors and staff.
//
//   node tools/search_eval.js judged.csv
//
// judged.csv: one line per question, "query,type:id" (the item that should be found), UTF-8, for example
//   ሲሚንቶ,news:NEWS-123
//   laboratory tests,service:SRV-7
// The result shows how often the right item is in the top 3 and which questions failed. Collect questions from
// the log lines "search" with total 0, from staff, and from the contact messages; 30-50 judged questions are enough
// to notice when a change makes search worse.
const fs = require('fs');
const { evaluate } = require('../search/evaluate');
const { getIndex } = require('../search/service');
const pool = require('../db');

(async () => {
    const file = process.argv[2];
    if (!file) { console.error('Usage: node tools/search_eval.js judged.csv'); process.exit(2); }
    const judged = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'))
        .map((l) => { const i = l.lastIndexOf(','); return { query: l.slice(0, i).trim(), key: l.slice(i + 1).trim() }; });
    const r = evaluate(await getIndex(), judged);
    console.log(`${r.queries} judged questions: found in the top 3 for ${(r.recallAt3 * 100).toFixed(0)}%, mean reciprocal rank ${r.mrr.toFixed(2)}`);
    r.misses.forEach((m) => console.log(`  NOT FOUND: "${m.query}" should find ${m.key}`));
    await pool.end();
})().catch(async (e) => { console.error('FAILED:', e.message); await pool.end().catch(() => {}); process.exit(1); });
