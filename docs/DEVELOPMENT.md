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
  tests/api.test.js      API tests (node:test + supertest) on a throwaway database
docs/technical-audit/    audit, roadmap, implementation logs
```

## Commands
| Task | Command |
|---|---|
| Frontend dev server | `npm run dev` |
| Type check / lint / unit tests | `npm run typecheck`, `npm run lint`, `npm test` |
| API tests | `npm run test:server` (drops and recreates the local database `cciirdc_test`; refuses any other name) |
| Production build | `npm run build` (writes `server/dist` and empties it first) |

## Conventions
- **Backend:** add a route module under `server/routes/` and mount it in `routes/index.js`. Validate all input with zod in `validators.js`, return `{ message }` errors, never raw database errors (use `handleError`). Simple content tables use `crudRouter`.
- **Content keys:** a new `site_content` key must be added to `CONTENT_KEYS` with the roles allowed to write it.
- **Frontend:** call the API only through `api` / `getOrNull`; keep `any` out (lint enforces it); keep AM and EN translation keys identical.
- **Security:** never commit `.env`, dumps or archives; `JWT_SECRET` must be 32+ characters; every new write route needs a role check and a test in `server/tests/api.test.js`.
- **Roles:** `admin` all; `editor` news/services/gallery/resources and the four `*_header` content keys; `guest` read only.

## Environment
See `server/.env.example`. Required: DB settings and `JWT_SECRET`. Set `NODE_ENV=production` on the host (enables HSTS and upgrade-insecure-requests).
