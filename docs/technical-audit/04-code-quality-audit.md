# 04 - Code Quality and Architecture Audit

Measured: `tsc` clean; ESLint 63 errors / 1 warning; 6 tests, 4 fail (no backend). Source about 9,700 lines in `src/pages`, `components`, `services`.

## Findings
| ID | What / where | Why it matters | Fix (effort) | Alternative | Risk |
|---|---|---|---|---|---|
| F-015 | All 7 resource groups and auth in one 444-line `server/index.js`; CRUD repeated per table; `try/catch` copies; no transactions | Hard to test and change; inconsistent errors | Split into `routes/`, `middleware/`, `services/`, `config/`; keep behavior identical (16-24h) | Keep one file but add helper `crud(table, fields)` (6-8h) | Low if API contract tests exist first |
| F-014 | Tests call live API; no server tests; 63 lint errors (`no-explicit-any` etc.) | No safety net for refactoring | Mock `fetch` in unit tests, add API tests with supertest against a test DB (16-24h); fix lint (8-12h) | Quarantine failing tests only | Low |
| F-013 | 3 `dist` copies, zips, `scratch/` patch scripts, `server/add*Toasts.js`, `check_*`, `tmp/` in the tree | Confusion about what is live; secret leakage vectors | Move to an `archive/` outside the web root after approval (2-4h) | Delete (needs explicit authorization) | Low |
| F-019 | Mixed legacy names (TIDI/ETIDI/MEIRDC/tirdc) | Confusing for maintainers | Rename keys with a session-key migration (2-3h) | Leave | Logs out admins once |
| F-025 | Dead/unused config and dependencies | Noise, install size | Verify then remove (2-4h) | | Low |
| (new) Oversized components | `HomeManager.tsx` 1,092 lines; five other admin managers 400-550 lines; `Admin.tsx` 380 | Duplication, hard to modify | Extract shared form, list and bilingual-field components (24-40h) | Leave until Stage 3 | Medium |
| (new) Repeated `cn()` helper | The same `cn` function is re-declared in many files while `src/lib/utils.ts` exists | Duplication | Import from `lib/utils` (1-2h) | | Low |
| (new) Service layer duplicates | Each `*Service.ts` re-implements fetch, mapping, snake/camel handling and fallbacks; `api` helper in `apiConfig.ts` is not used by `newsService` | Inconsistent error handling | One typed API client with timeout, retries and error classes (8-12h) | | Low |
| (new) Hardcoded values | Brand text, Unsplash URLs, fallback copy, LinkedIn link of an individual in `Footer.tsx:216` | Content in code; third-party hotlinks can break | Move to CMS content; self-host images (8-16h) | | Low |

## Not found
No circular dependencies were checked with a tool yet (to be done with `madge` in the implementation phase). No SQL injection pattern was found in `index.js`: all queries use placeholders (Confirmed).

## Strengths
Lazy-loaded routes (`App.tsx:13-23`), `ErrorBoundary`, typed services, clear folder naming (`pages/components/services/context`), skeleton components exist.

## Target structure (summary; full version in doc 21)
`server/src/{config,middleware,routes,services,db,validators}` plus `server/migrations`; `src/{app,features/<module>,shared/{ui,api,i18n}}`.
