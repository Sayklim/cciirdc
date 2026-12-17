# Findings Register (preliminary, from Phase 1 discovery)

Confidence: C = Confirmed in code, P = Potential. Severity is provisional until the Phase 7 deep review. No live testing was done. No CVSS scores yet.

| ID | Title | Sev | Evidence | Conf | Class |
|---|---|---|---|---|---|
| F-001 | Hardcoded fallback JWT secret: if `JWT_SECRET` is unset, tokens are signed with a known string, so anyone could forge an admin token | High (Critical if the env var is missing in production) | `server/index.js:31` | C (the code) / P (whether production uses it) | CWE-798, A02 |
| F-002 | Plaintext admin password in source and printed to logs by a maintenance script | High | `server/set_admin_password.js:5,13`; a seed-password comment in `server/schema.sql:93` | C | CWE-798/312 |
| F-003 | Secrets and data in the project tree: `server/.env`, three SQL dumps (including `production_dump.sql`), zip archives. `.gitignore` does not exclude `.env`; the folder is not under git and may be copied or zipped into the web root | High (potential) | project root, `server/`, `.gitignore` | C (presence) / P (exposure) | A05 |
| F-004 | Wide-open CORS (`cors()`), no security headers, no CSP | Medium | `index.js:12` | C | A05 |
| F-005 | No rate limiting or lockout on `/api/auth/login` or public `POST /api/feedback`; enables brute force and spam | High | `index.js:59,379` | C | CWE-307, A07 |
| F-006 | Raw DB error messages (`error.message`, `sqlState`, `errno`) are returned to clients | Medium | `index.js:92,121-128` and others | C | CWE-209 |
| F-007 | No server-side input validation, length limits or sanitization on writes. Client-supplied primary keys. `express.json` limit is 50MB (memory DoS) | Medium | `index.js:13-14,142-166,379-390` | C | CWE-20/400 |
| F-008 | JWT stored in `localStorage` (XSS-exposed), no revocation or logout invalidation, role baked into the token for 8h. XSS surface appears low: no `dangerouslySetInnerHTML` found in `src` | Medium | `userService.ts:24-55` | C | A07 |
| F-009 | Split user store: admin UI manages `site_content.users_list` while login uses `users`. New users get no login row; `set_password` silently updates 0 rows. Editors can also overwrite `users_list` through the generic content endpoint | High (functional + integrity) | `userService.ts:91-159`; `index.js:96-112,328-366` | C | A01/A04 |
| F-010 | Role `guest` allowed into `/admin` UI. API still enforces per-route roles, so this is UX/least-privilege only | Low | `App.tsx:106` | C | |
| F-011 | Images and documents are stored as base64 in LONGTEXT columns, and list endpoints return all rows with `SELECT *`, so payloads are large. No pagination | High (performance) | `schema.sql:28,41,58`; `index.js:118,181,238,284` | C | |
| F-012 | Dependency vulnerabilities: server 10 (1 critical, 5 high), frontend 4 (2 high) per `npm audit` | High | audit output (2026-12-16) | C (reported) / P (reachability) | A06 |
| F-013 | Dev, build and backup artifacts in the deployment tree: 3 copies of `dist`, zips, one-off patch scripts (`scratch/`, `server/add*Toasts.js`), `check_db_temp.js` | Medium | directory listing | C | maintainability |
| F-014 | Tests depend on a live backend; 4 of 6 fail. No server tests. Lint has 63 errors | Medium | local run | C | |
| F-015 | Single 444-line `server/index.js`: no layering, duplicated CRUD, no transactions, no logging library, console diagnostics (DB host/name) at startup | Medium | `index.js` | C | |
| F-016 | Index/SEO and i18n gaps: static `<html lang="en">` and one title, no meta descriptions or OG tags, favicon points to missing `/logo.jpg` (only `logo.png` exists), Amharic is the hard-coded default with no URL localization, Google Fonts loaded from a third party | Medium | `index.html`, `i18n.ts`, `public/` | C | |
| F-017 | `api` client returns only `statusText` for failures, with no timeout or retry. Weak handling of slow connections | Low | `apiConfig.ts` | C | |
| F-018 | Dates stored as `VARCHAR`, no foreign keys, no indexes beyond PKs, no soft-delete or audit trail | Medium | `schema.sql` | C | |
| F-019 | Incomplete rebrand: TIDI/ETIDI/MEIRDC identifiers in session key, fallback secret, package name | Low | `userService.ts:22`, `index.js:31` | C | |

Needs separate authorization: live-site checks (TLS, headers, exposed paths such as `/.env` or `/server.zip`). I have not touched the live site.

## Added during Phases 2-18
| ID | Title | Sev | Evidence | Conf | Class |
|---|---|---|---|---|---|
| F-020 | Contact form does nothing: `onSubmit` only calls `preventDefault`, with no state, no handler and no backend route. Visitors believe a message was sent. | High (functional) | `src/pages/Contact.tsx:160` | C | |
| F-021 | SEO baseline missing: no `robots.txt` or sitemap in `public/`, client-rendered SPA with one static title and no per-page meta, canonical or hreflang | High (discoverability) | `public/`, `index.html` | C | |
| F-022 | Language choice is not persisted, URLs carry no language, and `i18next-browser-languagedetector` is installed but never used; `lng` is hard-coded to `am` | Medium | `i18n.ts:9-10`, `Navbar.tsx:36-39` | C | |
| F-023 | Accessibility gaps in code: labels not tied to inputs (no `htmlFor`/`id`), icon-only buttons without accessible names, mobile menu without `aria-expanded`, text sizes of 8-10px widely used. Only 29 `aria-`/`alt=` hits across `src`; 3 `loading="lazy"` | High | `Contact.tsx:163-185`, `Login.tsx:71,85`, `Navbar.tsx:188-204` | C (code) / P (user impact; not tested with AT) | WCAG 1.3.1, 4.1.2, 1.4.4 |
| F-024 | Admin write modules show to `guest` in the UI nav, and rating-only feedback is saved as name "Anonymous"/email "n/a" with client-made IDs (`FB-${Date.now()}`) | Low | `Admin.tsx:113-120`, `FeedbackSection.tsx:38,50` | C | |
| F-025 | Unused or stale config: `tailwind.config.js` is a v3-style file while Tailwind 4 is used via PostCSS, so it is probably ignored; the language-detector dependency is unused; `puppeteer` is a heavy dev dependency | Low | `tailwind.config.js`, `package.json` | P | |
| F-026 | Bundle weight (raw file sizes, not gzip): `vendor-charts` 363KB, `index` 226KB, `Admin` 197KB, CSS 160KB. Charts and Admin are not preloaded on the home page, which is good | Medium | `server/dist/assets` | C (sizes) / P (impact) | |
| F-027 | `GET /api/content/:key` is public for every key except `users_list`; any sensitive key added later would be exposed by default (deny-list instead of allow-list) | Low | `index.js:328-353` | C | A01 |
| F-028 | Database dump files contain a real bcrypt hash of the admin account and are stored in the project tree (extends F-003) | High | `cciirdc_dump.sql` (users INSERT) | C | A02 |

## Added/updated during implementation
| ID | Title | Status |
|---|---|---|
| F-029 | The "Technical Inquiry" form on the Services page submitted nothing (no handler, button type=button, no email field) | Fixed in Stage 3 (sends to the same inbox as the contact form) |
| F-001, F-002, F-004, F-005, F-006, F-007, F-009, F-027 | See doc 27 | Fixed in code (Stage 1); production secret/password rotation is the institution's action |
| F-014, F-015, F-017, F-019, F-025 | See doc 28 | Fixed (Stage 2) |
| F-016, F-020, F-022, F-023 | See doc 29 | Fixed or substantially fixed (Stage 3); manual assistive-technology testing still required |
| F-021 | SEO baseline | Partly: titles, descriptions, `lang`, favicon, 404 page done; sitemap/robots/prerender are Stage 4 |
| F-011 | Images/documents as base64 in the database | Mechanism fixed in Stage 4 (uploads + migration tool). **The existing data still has to be migrated by running the tool** |
| F-018 | Text dates, no indexes | Partly fixed (published_at + index on news/gallery/resources); foreign keys not added |
| F-021 | SEO baseline | Mostly fixed: robots, sitemap, canonical, hreflang, JSON-LD, real 404; page bodies still browser-rendered |
| F-022 | Language not in URL | Fixed: `/en` prefix, Amharic URLs unchanged |
| F-026 | Bundle weight | Partly: compression and lazy images done; JavaScript size/main-thread time still high |
| F-008 | Token in localStorage, no revocation | Partly fixed: sessions are revocable (password change, sign out everywhere, user removal, two-factor reset) and administrators can use two-factor authentication. Still stored in the browser (no HttpOnly cookie/refresh token yet) |
| (doc 15) | CMS had no workflow, history, trash, audit or media library | Fixed in Stage 5 (T-037..T-040); publications, laboratory directory and request tracking await decisions |
| (doc 18) | No monitoring, logs, backups or deployment process | Tooling built and tested locally in Stage 6 (JSON logs, backups with restore check, release package, smoke test, CI templates, runbook); still needs the host-side setup, alert recipients and an off-server backup location |
| F-013 | Manual zip deploys | Replaced by a checksummed release package and a documented release/rollback procedure; automated deploy awaits SSH/Git access |
| (doc 16) | Advanced multilingual search | Built in Stage 7 (T-048); needs real-query review by a native speaker. Dashboards and AI assistance assessed, not built (doc 35) |
