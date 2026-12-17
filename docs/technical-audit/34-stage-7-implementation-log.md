# 34 - Stage 7 Implementation Log (local only)

Date: 2026-12-17. Tasks T-048 (advanced bilingual search) and, in reduced form, T-049 (open data). **T-049 dashboards and T-050 AI were assessed, not built** (see doc 35: they need institutional decisions and data). Nothing deployed.

## What was built
| Area | Result |
|---|---|
| Search engine | In-memory index over published news, services, gallery and documents, both languages together. Understands Amharic one-syllable prefixes (የ, በ, ለ, ከ), word endings and plural forms (through consonant skeletons), interchangeable letters (ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, ጸ/ፀ) and English words/prefixes; TF-IDF ranking with title boost; all-words match first, partial matches flagged; excerpts with the matching words marked |
| API | `GET /api/search?q=&type=&lang=&limit=&offset=`: published items only (never drafts or trashed items), base64 legacy images never returned, input limits (2-100 characters), rebuilds after any change made through the API (and at most every minute otherwise), sliced build that never freezes the server |
| Search page | `/search` and `/en/search`: accessible form (`role="search"`, labels), type filters, result count announced politely, highlighted excerpts built from ranges (content cannot inject markup), partial-match and no-result help, error state, "show more"; search icon in the navigation (desktop and mobile); not indexed by search engines |
| Tuning tools | `tools/search_eval.js` (recall@3 and rank on judged questions you collect); zero-result queries logged (60 characters, nothing else) |
| Open data | `/open-data` page and `/api/open-data/{news,services,resources,gallery}.{json,csv}`; published items only; Excel-safe CSV with BOM, quoting and formula-injection protection; no licence is claimed until `OPEN_DATA_LICENSE` is set |

## Measured
- Search quality on 17 judged questions built from the site's own Amharic and English text: top-3 recall 100%, MRR 0.97. **Small, invented set: a sanity check only.**
- Speed: 2.7 / 8.9 / 20 ms per query and 9 / 31 / 88 MB of memory for 500 / 2,000 / 5,000 items (long texts). Index build 1.4 s at 500 items (sliced into small steps).
- Tests: API 69 + search engine 17 (server total 103 including backup and operations tests, all pass), frontend 63 pass, `tsc` and ESLint clean. Browser (local): Amharic and English searches, highlighted word inside an inflected Amharic word, localized links, 0 accessibility violations from axe on the search page.

## Not verified
- Real visitors' questions: nobody has judged search on real queries. The Amharic letter folding and prefix rules are standard heuristics but were **not reviewed by a native speaker**; please have one test 30 or more real searches (and review the Amharic page text I wrote: search and open-data strings).
- Search over documents' contents (PDF text) does not exist yet; documents are found by title and type only.
- Misspellings are not corrected (no "did you mean").

## Deployment notes
New optional setting `OPEN_DATA_LICENSE` (text such as "CC BY 4.0"; leave empty until decided). The search index lives in memory per server process: it rebuilds itself after changes; nothing to configure.

## Decisions for you
See doc 35 section 6 (open-data licence and publication, AI/outside-service policy, who collects real questions, which statistics). Still open from earlier: Stage 5 questions (publications, laboratory directory, request tracking) and Stage 6 hosting items.
