# 07 - Backend Audit

Single file: `server/index.js` (444 lines), `db.js`, CommonJS. Express 5, mysql2 pool (10 connections).

## Confirmed issues
| ID | Issue | Evidence | Recommendation | Effort |
|---|---|---|---|---|
| F-007 | No validation/sanitization; client chooses IDs and dates; 50MB JSON/urlencoded limit | `index.js:13-14` | Schema validation (zod), server-generated IDs (UUID), 1-2MB limit for normal routes and a dedicated upload route | 12-16h |
| F-006 | Raw error messages and SQL state returned; HTTP 500 for validation problems | `index.js:92,121-128` | Central error handler, generic client messages, log details server-side | 4-6h |
| F-005 | No rate limiting | `index.js:59,379` | `express-rate-limit` on login (e.g. 5-10/15min/IP+user) and feedback; lockout/backoff | 4-6h |
| F-009 | Two user stores; `set_password` updates 0 rows silently for new users and returns success | `index.js:96-112` | Real `/api/users` CRUD on `users` table (admin only), remove `users_list` blob; check `affectedRows` | 10-16h |
| F-027 | Deny-list for sensitive content keys | `index.js:328` | Allow-list public keys | 2h |
| (new) Update/delete return success even if 0 rows changed (no 404) | `index.js:155-175` and siblings | Check `affectedRows`; proper 404/409 | 3h |
| (new) `POST /api/content/:key` accepts any key and any JSON body (editors can overwrite anything, e.g. `users_list`) | `index.js:355-366` | Allow-list keys + schema per key; editors limited to content keys | 6-8h |
| (new) Role changes require re-login; role embedded in 8h token; no revocation | `index.js:81-85` | Short access token (15-30 min) + refresh, or server-side session store; `token_version` column | 10-16h |
| (new) No pagination/filters on lists, `SELECT *` including base64 images | `index.js:118,181,238,284` | Paginate; exclude heavy columns in list endpoints; cache headers | 8-12h |
| (new) `app.listen` startup prints DB host/name and runs `SHOW TABLES` | `index.js:424-443` | Reduce to a health check; add `/api/health` | 2h |
| (new) Static `dist` served with default caching; no compression middleware (may be handled by Plesk proxy: Unverified) | `index.js:29` | `compression` or proxy-level gzip/brotli; far-future cache for hashed assets | 2-4h |
| (new) Catch-all skips paths containing `.`, so deep links such as `/news/v1.2` would 404 | `index.js:404` | Match on known asset extensions | 1h |
| (new) No email service, no background jobs, no scheduled tasks; contact/feedback only stored in DB | n/a | Add email notification (SMTP) for feedback/contact after approval | 8-12h |
| (new) Transactions: none; multi-step operations (user create + password) are not atomic | `userService.ts:99-118` | Single endpoint with a transaction | included in F-009 |

## Positives
Parameterized queries everywhere (Confirmed), bcrypt, role middleware reused per route, `jwt.verify` used with explicit secret.

## Architecture decision
Keep a **modular monolith** (Express + MySQL), serving the SPA. No microservices; no evidence of load that would justify them. If the institution later needs services (requests, publications), add them as modules with their own tables and routes.
