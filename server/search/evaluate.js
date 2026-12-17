// Measures search quality against a list of "this query should find this item" judgements.
// recall@3 = share of queries whose expected item is in the top 3; MRR = mean of 1/rank (1 is perfect).
function evaluate(index, judged) {
    let hits = 0; let reciprocal = 0; const misses = [];
    for (const { query, key } of judged) {
        const keys = index.search(query, { limit: 50 }).results.map((r) => r.doc.key);
        const pos = keys.indexOf(key);
        if (pos >= 0 && pos < 3) hits++;
        if (pos >= 0) reciprocal += 1 / (pos + 1); else misses.push({ query, key });
    }
    const n = judged.length || 1;
    return { queries: judged.length, recallAt3: hits / n, mrr: reciprocal / n, misses };
}

module.exports = { evaluate };
