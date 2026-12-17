# Developer guide

## Layout
```
src/                     React app (Vite, TypeScript, Tailwind 4)
  pages/                 route components (lazy loaded in App.tsx)
  components/{home,about,admin,common}/
  services/              data access per content type; all calls go through lib/apiConfig.ts
  lib/apiConfig.ts       typed API client: api.get/post/put/delete, ApiError, 15s timeout, getOrNull
  context/AuthContext    session state (token in localStorage under cciirdc_session)
  data/                  TypeScript types (+ fallback seed content)
  __tests__/             vitest tests (fetch is mocked; no backend needed)
public/locales/{am,en}/  UI translation files (keep keys identical in both)
server/
  index.js               process entry point (hosting panel starts this file)
  app.js                 Express assembly: security middleware, static files, SPA fallback
  config.js              validated environment; the process exits on unsafe settings
  security.js            helmet/CSP, CORS, rate limiters, error handlers
  validators.js          zod schemas, content-key allow-list, password policy
  middleware/auth.js     JWT check + role lookup from the database on every request
  routes/                auth, users, content, feedback, crud.js (news, services, gallery, resources)
  db.js                  mysql2 pool
  schema.sql             table definitions (no seed data)
  create_admin.js        creates or resets an administrator from environment variables
  logger.js              JSON logging (pino), request ids; never log secrets
  tools/backup.js, restore_check.js, restore.js, anonymize_staging.js   see docs/RUNBOOK.md
  search/                text.js (Amharic folding), engine.js (index, ranking, snippets), service.js (builds from the database), evaluate.js
  routes/search.js, routes/open-data.js   public search and open data lists
  seo.js                 robots.txt, sitemap.xml and per-page <head> data (title, canonical, hreflang, JSON-LD)
  permissions.js         who may do what (one table); the server and the admin UI both use it
  audit.js / revisions.js  activity log and per-item version history
  mfa.js                 TOTP two-factor authentication, recovery codes, secret encryption
  media.js               file-type detection by content (magic bytes); allowed upload formats
  routes/uploads.js      authenticated uploads (stored in UPLOAD_DIR, served at /uploads)
  migrations/            forward-only migrations applied at startup (.sql or .js exporting up(pool))
  tools/migrate_media.js moves base64 images stored in the database to files (dry run by default)
  tests/api.test.js      API tests (node:test + supertest) on a throwaway database
docs/technical-audit/    audit, roadmap, implementation logs
```

## Commands
| Task | Command |
|---|---|
| Frontend dev server | `npm run dev` |
| Type check / lint / unit tests | `npm run typecheck`, `npm run lint`, `npm test` |
| API tests | `npm run test:server` (drops and recreates the local database `cciirdc_test`; refuses any other name) |
| Pack a release for upload | `npm run release` (builds, then writes `releases/*.zip` + checksum) |
| Check a running site | `npm run smoke -- https://site` |
| Everything CI runs | `npm run ci` |
| Production build | `npm run build` (writes `server/dist` and empties it first) |

## URLs and languages
Amharic (default) keeps the original paths (`/about`, `/news/ID`); English is under `/en` (`/en/about`). The URL decides the language of public pages; use `Link`/`useLocalizedNavigate` from `components/common/LocalizedLink` so links keep the language. `/login` and `/admin` are not localized. The server injects the matching `<head>` data and serves a real 404 for unknown pages.

## Images and documents
Never store file contents in the database. Admin screens upload through `POST /api/uploads` (`lib/upload.ts`) and save the returned URL. Existing base64 content is moved with `node tools/migrate_media.js` (see `docs/technical-audit/30-stage-4-implementation-log.md`).

## Conventions
- **Backend:** add a route module under `server/routes/` and mount it in `routes/index.js`. Validate all input with zod in `validators.js`, return `{ message }` errors, never raw database errors (use `handleError`). Simple content tables use `crudRouter`.
- **Content keys:** a new `site_content` key must be added to `CONTENT_KEYS` with the roles allowed to write it.
- **Frontend:** call the API only through `api` / `getOrNull`; keep `any` out (lint enforces it); keep AM and EN translation keys identical.
- **Security:** never commit `.env`, dumps or archives; `JWT_SECRET` must be 32+ characters; every new write route needs a role check and a test in `server/tests/api.test.js`.
- **Roles and permissions:** see `server/permissions.js` (doc 31 has the table). Check permissions with `requirePermission('...')`, never with ad-hoc role lists, and add the permission to the table first.
- **Content workflow:** items are `draft` -> `in_review` -> `published`; only published, non-deleted items are public (`?scope=admin` / `?scope=trash` are staff views). Every write goes through `routes/crud.js`, which records a version and an audit entry. Admin forms include `ContentWorkflowPanel`.
- **Every sensitive action must call `audit(req, 'area.action', entity, id)`.**

## Environment
See `server/.env.example`. Required: DB settings and `JWT_SECRET`. Set `NODE_ENV=production` on the host (enables HSTS and upgrade-insecure-requests).
