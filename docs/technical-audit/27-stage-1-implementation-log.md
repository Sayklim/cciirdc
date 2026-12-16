# 27 - Stage 0-1 Implementation Log (local only)

Date: 2026-12-16. Everything below was done and tested locally. Nothing was deployed or run against production.

## Done
| Task | Result | Finding |
|---|---|---|
| T-004 Git | Local repo initialized; baseline commit before any change; secrets/dumps/zips/builds ignored | F-003 |
| T-010 Artifacts | Moved (not deleted) to `C:\Users\User1\Desktop\Chemical-archive-2026-12-16`: 3 dist copies incl. the previous production build, zips, 3 SQL dumps, password script, DB screenshot, the mailbox PDF (not opened), `scratch/`, `tmp/`, patch scripts | F-013, F-028 |
| T-005 JWT secret | `server/config.js`: server exits if `JWT_SECRET` is missing or under 32 chars; fallback removed | F-001 |
| T-002 (code side) | `set_admin_password.js` archived; default admin and password hint removed from `schema.sql`; `create_admin.js` added (credentials from env vars) | F-002 |
| T-006 Rate limits | Login: 10 failed attempts/15 min per IP+username, 50 per IP; feedback: 5/10 min; API: 300/min | F-005 |
| T-007 Headers/CORS | helmet + CSP (self, Google Fonts, https/data images), HSTS in production, CORS allow-list (`CORS_ORIGINS`) | F-004 |
| T-008 Errors | Generic client errors; details only in server log; duplicates -> 409 | F-006 |
| T-009 Validation/limits | zod schemas on all write routes; JSON limit 50MB -> 25MB (lower after media moves out of DB); server-made feedback ids; 404 when update/delete matches nothing | F-007 |
| T-012 Health | `GET /api/health` (DB ping); startup no longer prints DB host/tables | F-015 |
| T-013 Users | `/api/users` CRUD on the `users` table; last-admin and self-delete protection (transactional); password policy min 10; admin UI now uses it; token is re-checked against the DB each request (deleted users/role changes apply at once) | F-009, F-008 (partly) |
| T-014 Content keys | Allow-list of 9 keys; `users_list` retired; editors may write only the four `*_header` keys (matches the admin UI) | F-009, F-027 |
| T-011 Dependencies | Server: 10 -> 2 moderate (dev-only nodemon chain). Frontend production deps: 4 -> 2 (i18next moderate, i18next-http-backend low; need a major upgrade, deferred). Remaining 10 high are the dev-only puppeteer chain | F-012 |
| Other | SPA fallback no longer breaks paths with dots; long-cache headers on hashed assets; `.env.example`; real README | |

## Verification (measured)
- `server`: 28 API tests, **28 pass** (auth, forged/alg=none tokens, roles, validation, rate limits, headers, CORS, users, content keys, feedback). They use a throwaway database `cciirdc_test` and refuse any other name.
- Frontend: `tsc` clean; production build succeeds (to a temp folder, then installed into `server/dist`); lint unchanged at 64 existing problems (none in touched files).
- Manual: built site served locally under the new CSP: home and `/admin` load with **no CSP violations**; login, user list, SPA route and 404 behavior checked in the browser.
- Not fixed/tested: the 4 failing frontend unit tests (Stage 2, T-017).

## Behavior changes to know about
1. **The server will not start** without a `JWT_SECRET` of 32+ characters. The value currently in the local `server/.env` is shorter, so it must be replaced.
2. Users that were "created" in the old admin panel only existed in a JSON list and could never log in; they are not in the `users` table. Recreate them in the new User screen.
3. Editors can no longer write home/about/contact/footer/brand content through the API (the UI already hid it).
4. Passwords need 10+ characters (admin panel text updated).
5. API errors now return `{ "message": ... }` only.
6. Login field is now `password` (the old `passwordHash` name is still accepted).

## Deployment checklist (you, on Plesk)
1. Back up the DB and the current app folder.
2. Set environment variables: `JWT_SECRET` (new random 48+ chars), `NODE_ENV=production`, DB settings, optionally `TRUST_PROXY` (1 if Plesk's nginx/Apache proxies to Node; confirm with the host), `CORS_ORIGINS` only if needed.
3. Upload `server/` (without `.env`, `node_modules`, tests optional) including the new `server/dist`; run `npm ci --omit=dev` in `server/`.
4. Restart the app. Check `https://<site>/api/health`, the home page, and login.
5. Reset the admin password (admin panel > Security, 10+ chars) and recreate any staff users.
6. If something looks broken in the browser console about CSP, set `CSP_REPORT_ONLY=true`, restart, and tell me what is blocked.
7. Rollback: restore the old folder and env (the previous frontend build is in the archive folder `dist_previous_production_build`; the previous server code is in the baseline git commit; and keep your own pre-deploy backup).

## Still open from Stages 0-1
T-001 (exposure checks on the live host: skipped by your decision, so do these in Plesk: make sure no `.env`, dump or zip is under a web-served folder), T-002 (rotate secret and password on the server: yours), T-003 (Plesk info), T-011 remainder (i18next major upgrade; remove puppeteer dev dependency after approval), JWT still in `localStorage` and no MFA (T-040), password change does not ask for the current password.
