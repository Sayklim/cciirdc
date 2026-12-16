# 01 - Project Discovery

## 1. Inventory summary
- Project root: `Chemical/`. 299 files outside `node_modules`. **Not a git repository**, so there is no history, branches, or review trail.
- Local folder name and package name differ from the product: package `tirdc`, session key `etidi_session`, a fallback JWT string and a seed password mention older names (TIDI/ETIDI/MEIRDC). Rebranding is incomplete.

## 2. Actual technology stack (discovered)
| Layer | Technology | Evidence |
|---|---|---|
| Frontend | React 19, TypeScript 5.9, Vite 7, Tailwind 4, React Router 7, Framer Motion, Recharts, react-hot-toast, lucide-react | `package.json` |
| i18n | i18next + http-backend + browser-languagedetector (detector installed but not used) | `src/i18n.ts` |
| Backend | Node.js (`.node-version` = 20), Express 5, CommonJS, `mysql2`, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv` | `server/package.json`, `server/index.js` |
| Database | MySQL/MariaDB, 7 tables | `server/schema.sql`, dumps |
| Hosting model | One Node process serves both the API and the built SPA (`server/dist`) | `server/index.js:23-29,401-417`, `vite.config.ts:13` |
| Tests | Vitest + jsdom + Testing Library; 2 test files, 6 tests | `src/__tests__/` |
| CMS | Custom React admin at `/admin` | `src/pages/Admin.tsx`, `src/components/admin/*` |
| Package managers | npm (root + `server/`, two lockfiles) | |
| CI/CD, Docker, Plesk config | **None found in source** | Unverified |

Not present: backend framework structure (no routers/controllers/services layer), ORM, migrations tool, upload endpoint, email service, search, rate limiting, security headers, logging library, `.env.example`.

## 3. Directory map
```
Chemical/
  src/                  React SPA (pages 11, components ~40, services 11, context 1)
  public/               logo.png, images (3 PNGs, ~2.3MB), locales/{am,en}/translation.json (~20KB total)
  server/
    index.js            ALL API routes (444 lines)
    db.js               mysql2 pool (10 connections)
    schema.sql          DDL + seeded admin
    migrate.js seed_*.js export*.js check_*.js  one-off maintenance scripts
    dist/ dist_good/ "dist_good 2"/   three copies of built frontend (3.9MB each)
    *.zip, *.sql dumps, .env
  scratch/ tmp/         one-off code-rewrite scripts (regex patchers)
  cciirdc_dump.sql (3.9MB), server/production_dump.sql, server/tidi(WAMP).sql
  *.png screenshots, Screenshot/, "Haftamu Feedback/" (docx/doc/images - stakeholder content input)
  cciirdc_executive_presentation.html, Email address (cciirc.gov.et).pdf
```
`src/data/*.ts` holds static seed/fallback news, services and resources used when the API is unavailable (not yet traced fully).

## 4. Routing
Frontend (`src/App.tsx`, `BrowserRouter`, lazy-loaded pages): `/`, `/about`, `/services`, `/services/:id`, `/news`, `/news/:id`, `/gallery`, `/downloads`, `/contact`, `/login`, `/admin/*` (guarded). There are no `/am` or `/en` URL prefixes; language lives only in client state.

## 5. API surface (all in `server/index.js`)
| Route | Auth | Lines |
|---|---|---|
| POST `/api/auth/login` | public | 59 |
| POST `/api/auth/set_password` | JWT (self or admin) | 96 |
| GET `/api/news`, `/api/news/:id` | public | 116, 132 |
| POST/PUT `/api/news` | admin, editor | 142, 155 |
| DELETE `/api/news/:id` | admin | 168 |
| `/api/services`, `/api/gallery`, `/api/resources` | same pattern (GET public, write admin/editor, delete admin) | 179-324 |
| GET `/api/content/:key` | public, except key `users_list` (admin) | 328 |
| POST `/api/content/:key` | admin, editor | 355 |
| GET `/api/feedback` | admin, editor | 370 |
| POST `/api/feedback` | **public, no limit** | 379 |
| DELETE `/api/feedback/:id` | admin | 392 |
| SPA catch-all | | 402 |

## 6. Authentication and authorization (as implemented)
- Login: username plus password, bcrypt compare, HS256 JWT (8h) containing id, username, role (`index.js:59-94`). The client sends the raw password in a field named `passwordHash` (misleading name).
- Token is stored in `localStorage` (`userService.ts:24-55`). Expiry is also checked client-side only.
- Roles: `admin`, `editor`, `guest` (`schema.sql:10`). Route guard on the frontend allows `guest` into `/admin/*`; server-side enforcement is per-route via `authorizeRoles`.
- Two parallel user stores: the `users` table (used for login) and a JSON list under `site_content.users_list` (used by the admin User Manager UI; `userService.ts:91-147`). New users are created in the JSON list and then `set_password` updates `users` by id, which has no matching row. See F-009.

## 7. Data model (7 tables, `server/schema.sql`)
`users`, `news`, `services`, `gallery`, `resources`, `site_content` (key to JSON blob), `feedback`. No foreign keys. All primary keys are client-supplied `VARCHAR(50)`. Dates are `VARCHAR`. Images stored as `LONGTEXT` (data URLs, e.g. base64 PNG/JPEG found in `cciirdc_dump.sql`).

## 8. Representative workflows traced
- **Public page**: browser loads SPA from Express static, then `fetch('/api/...')` through `src/lib/apiConfig.ts`, which returns JSON that the service layer maps to the UI. Falls back to `src/data/*` in places (partially traced).
- **Language**: `lng: 'am'` hard-coded, translations via `/locales/{lng}/translation.json`, content has `*_am` columns. Persistence of the choice not yet verified.
- **Admin login**: login form, POST `/api/auth/login`, JWT into localStorage, `/admin` guard, then calls with `Authorization: Bearer`.
- **Content publish**: admin form, POST/PUT, immediately live. There is no draft, review, scheduling, or versioning.
- **File upload**: no server upload endpoint. `ImageUpload`/`FileUpload` convert files to base64 (2MB and 5MB client limits) and store them in the database. The Express body limit is 50MB.
- **Search**: only a client-side `CommandPalette`; no server search. Not yet traced in detail.
- **Contact/feedback**: public POST `/api/feedback`; the Contact page also holds editable contact content under `site_content`.

## 9. Local verification results (measured, 2026-12-16, local machine only)
| Check | Result |
|---|---|
| `tsc -p tsconfig.app.json --noEmit` | Passes with no type errors |
| `eslint src` | **64 problems (63 errors, 1 warning)**, mostly `no-explicit-any` |
| `vitest run` | **4 failed, 2 passed** (6 tests). Failures are `ECONNREFUSED :5000`: tests call the real API, so they depend on a running backend |
| `npm audit --omit=dev` (frontend) | 4 vulnerabilities (2 high: `react-router`, `react-router-dom`; 2 moderate: `i18next`, `i18next-http-backend`) |
| `npm audit` (server) | **10 vulnerabilities: 1 critical (`proxy-addr`), 5 high (`body-parser`, `brace-expansion`, `mysql2`, `path-to-regexp`, `picomatch`), 4 moderate** |
| Production build | **Not run on purpose.** `vite.config.ts:13-14` sets `outDir: server/dist` with `emptyOutDir: true`, which would erase the current build copy. |

Audit results come from npm's advisory service and need confirmation against upstream advisories before remediation (Phase 7). `proxy-addr` and others may be transitive; reachability is not yet assessed.

## 10. Unverifiable from source (information needed)
Plesk Node.js settings (version, startup file, env vars), whether Apache/Nginx proxies to Node, document root, SSL/TLS, backups, cron, logs, DB host exposure and grants, which of the three `dist*` folders is live, live URL behavior, analytics, email setup for `@cciirc.gov.et` (a PDF on mailbox setup is present but not analyzed), and whether production data matches `production_dump.sql`.
