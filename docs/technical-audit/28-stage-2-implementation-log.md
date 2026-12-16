# 28 - Stage 2 Implementation Log (local only)

Date: 2026-12-16. Tasks T-015 to T-021. Nothing deployed.

## Results (measured)
| Check | Before Stage 2 | After |
|---|---|---|
| ESLint | 63 errors, 1 warning | **0** |
| `tsc` | clean | clean (`tsc -b` also clean) |
| Frontend tests | 6 tests, 4 failing (needed a live backend) | **19 tests, 19 passing**, no backend needed |
| API tests | 28 passing | 28 passing (same contract after the refactor) |
| `npm audit` (frontend, all deps) | 12 (10 high, via puppeteer) | **2** (i18next moderate, i18next-http-backend low) |
| `npm audit` (server) | 2 moderate (dev) | unchanged |

## Changes
| Task | What was done |
|---|---|
| T-015 | `server/index.js` (444 lines, one file) split into `app.js`, `middleware/auth.js`, `routes/{auth,users,content,feedback,crud,index,http}.js`. News, services, gallery and resources share one CRUD router. `index.js` stays the entry file for the host. API behavior unchanged (tests prove it). |
| T-016 | Existing 28 API tests kept as the safety net for the refactor. |
| T-017 | All 57 `any` types replaced with real types; 6 React-hook lint errors fixed (derived state instead of effects: Navbar menu, ImageUpload, AuthContext session, news feed); unused code removed. Old tests rewritten with mocked `fetch`; added tests for the API client and session handling. Vitest no longer picks up server tests; a `localStorage` shim works around Node 25's experimental global. |
| T-018 | One typed API client (`src/lib/apiConfig.ts`): `ApiError`, 15 s timeout, server error messages, `getOrNull`. All content services use it. **Admin save failures now surface as errors** (before, failed saves were silently ignored). |
| T-019 | Removed after verifying they are unused: `puppeteer` (only used by the archived scratch scripts), `tailwind.config.js` (Tailwind 4 uses CSS config; no `@config` directive). Kept on purpose: `i18next-browser-languagedetector` (to be used by T-027), `autoprefixer` (harmless). |
| T-020 | Package renamed `cciirdc-web`; session key `etidi_session` -> `cciirdc_session` (old key is deleted on load, so everyone signs in once more). Remaining old names only in `server/export.js` / `seed_home.js` text. |
| T-021 | `docs/DEVELOPMENT.md`, real README, npm scripts (`test`, `test:server`, `typecheck`). |

## Verified in a browser against the local test database
Home page loads; login through the real form; dashboard; creating a user in the admin panel; the new user can log in with the right role; only the new session key is stored.

## Not verified
Click-through of every admin manager (news, services, gallery, resources, home, about, contact, footer) after the API-client change. They compile and use the same endpoints, but a human pass on a staging copy is needed (use the regression checklist in `17-testing-strategy.md`). The server and UI also were not run against production data.

## Behavior changes to know about
1. Everyone is signed out once (session key rename).
2. Save errors in the admin panel now appear as "failed" toasts instead of being hidden.
3. API calls from the browser time out after 15 s.

## Remaining open
i18next major upgrade (2 advisories); JWT in localStorage / MFA (T-040); `server/export.js` and `seed_*.js` still use the DB credentials directly and old naming; frontend bundle sizes unchanged (Stage 3/4).
