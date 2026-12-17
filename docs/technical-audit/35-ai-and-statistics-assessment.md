# 35 - AI-assisted search and content, and statistics dashboards: assessment and decision paper

Stage 7 asked for "AI-assisted knowledge search", "AI-assisted content management" and "statistics dashboards / open data". Only the parts that need no new decisions were built (Amharic-aware keyword search, open data lists). The rest is **not built on purpose**: it needs choices that belong to the institution, and building it first would risk wrong answers published under a government name. This paper says what is feasible, what could go wrong, and what must be decided first.

## 1. What exists now (measured locally)
- Keyword search that understands Amharic prefixes (የ, በ, ለ, ከ), word endings, interchangeable letters (ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, ጸ/ፀ) and English prefixes. On 17 judged questions written from the site's own text it found the right item in the top 3 for 100% of questions (mean reciprocal rank 0.97). **That is a sanity check on a tiny invented set, not evidence of real-world quality**: real visitors ask different things.
- Speed (measured): 2.7 ms per query at 500 items, 8.9 ms at 2,000 and 20 ms at 5,000; the index is built in slices and held in memory (about 9 MB at 500 items, 88 MB at 5,000 with long texts). Above roughly 2,000 items a database or search server should be considered.
- `tools/search_eval.js` measures quality on questions you collect, so every future change can be judged by numbers.
- Zero-result searches are written to the log (query text cut to 60 characters, never anything else about the visitor), so the real gaps become visible.

## 2. AI-assisted knowledge search (T-050)
| Option | What it does | Needs | Main risks | Verdict |
|---|---|---|---|---|
| A. Current keyword search | exact/inflected words | nothing new | misses synonyms and questions in full sentences | done |
| B. Semantic search (embeddings) | finds items by meaning ("cement strength testing" finds "compressive strength laboratory") | an embedding model that handles Amharic; a place to run it | Amharic quality varies by model and is **unverified for this domain**; hosted models send the text to a third party; self-hosting needs more memory/CPU than a typical shared Plesk plan | evaluate offline first |
| C. Question answering (retrieval + generated answer with citations) | answers "What tests do you offer for paint?" in a paragraph | B, plus a language model | wrong or invented answers (hallucination), worse in Amharic; answers appear under the institution's name; cost per question; abuse and prompt injection through uploaded documents; privacy of questions | only after B proves useful and governance exists |
Preconditions before anything beyond A: (1) at least a few hundred published items with Amharic text, or the searchable PDF library; (2) 50+ real questions collected and judged; (3) a measured baseline from A; (4) a written policy on sending content or questions to an outside service (public content is low-risk to send; visitors' questions may be personal), data residency and cost ceiling; (5) a named owner who reviews wrong answers monthly; (6) a visible notice that answers are machine-generated, with links to sources, and the ability to switch the feature off.
Proposed path: Phase 0 collect questions (now, from logs and staff); Phase 1 one-week offline test of two or three embedding models on the judged set, adopt only if it beats keyword search clearly; Phase 2 hybrid search (keyword + meaning); Phase 3 optional "answer from the documents" that first shows the matching passages and only later generates sentences, always with citations and a refusal when unsure. Rough effort: Phase 1 16-24 h, Phase 2 40-60 h, Phase 3 60-100 h, plus running cost (unknown until a provider is chosen).

## 3. AI-assisted content management
Possible: draft translation between English and Amharic, summaries, suggested alt text. Rules I would insist on: a person reviews and edits every suggestion before it is saved; nothing is published automatically; suggestions are labelled in the version history; Amharic machine translation is often poor for technical terms, so a native reviewer must check. Not built; low priority until the workflow (Stage 5) is in daily use and translation backlog is measured.

## 4. Statistics dashboards and industry portals (T-049)
**Blocked on data, not on code.** Needed from the institution: which indicators (for example production volumes, laboratory samples tested, number of firms served), who owns each, source and method, update frequency (monthly/quarterly), approval rule before publication, and caveats to show beside each chart.
Proposed design once decided: two tables (`indicators`, `indicator_values` with period, value, source, status), the same draft/review/publish workflow and audit log as news, accessible charts that always come with a data table, and a CSV/JSON download per indicator through the open-data mechanism. Estimate 80-160 h depending on the number of indicators and the need for import from spreadsheets.

## 5. Open data (built)
`/open-data` and `/api/open-data/*.csv|json` publish lists of what is already public (news, services, documents, gallery descriptions). Spreadsheet-safe CSV (Amharic opens correctly in Excel, text beginning with `=`, `+`, `-`, `@` is neutralized). **No licence has been chosen**: the page and the files say so until `OPEN_DATA_LICENSE` is set. Please decide the licence (and whether to publish this at all) before launch.

## 6. Decisions needed
1. Is publishing the open-data lists approved, and under which licence?
2. May news/service text be sent to an outside provider for search or drafting purposes (yes/no/only self-hosted)? Who owns the decision?
3. Who will collect 50 real questions and judge the results (30-60 minutes with two staff members)?
4. Which statistics, if any, should be published first, and who is accountable for them?
