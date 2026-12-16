# 21 - Target Architecture (recommended)

Principle: **evolve, don't rewrite.** Keep React/Vite/TypeScript, Express and MySQL; keep all public URLs.

## Comparison
| Aspect | Existing | Target |
|---|---|---|
| Backend | One file, routes + SQL inline | Modules: routes -> services -> db; middleware for auth, validation, rate limit, errors, audit |
| API | Ad hoc, inconsistent errors | `/api/v1`, uniform `{data, error}` envelope, pagination, OpenAPI doc |
| Auth | JWT in localStorage 8h | Short access token + HttpOnly refresh cookie (or server session), admin MFA, lockout |
| Media | base64 in DB | Upload service writing to a non-executable directory outside web root (or object storage), DB stores metadata, thumbnails/WebP |
| Content | immediate publish | status, scheduled publish, revisions, soft delete, audit log |
| Frontend | pages with inline UI | feature folders + shared UI kit + tokens + typed API client |
| SEO/i18n | CSR, one URL per page | prerendered public routes, `/am` `/en`, hreflang, sitemap |
| Delivery | manual zip | Git + CI + staging + approved prod deploy + rollback |
| Ops | none known | health, uptime, logs, error tracking, tested backups |

## Proposed structure
```
server/
  src/ app.js server.js
    config/ (env validation, fails if secrets missing)
    middleware/ (auth, roles, validate, rateLimit, errors, audit)
    modules/{auth,users,news,services,gallery,resources,content,feedback,media}/ (routes, service, schema)
    db/ pool.js
  migrations/ 001_*.sql ...
  tests/
src/
  app/ (router, providers)
  features/{home,about,services,news,gallery,downloads,contact,admin/*}
  shared/{ui,api,i18n,hooks,styles/tokens.css}
docs/  .github/workflows/
```

## Diagram
```mermaid
flowchart LR
  B[Browser] --> P[Proxy: TLS, gzip, headers]
  P --> N[Node modular monolith]
  N --> M[(MySQL)]
  N --> F[(Media files)]
  N --> E[SMTP]
  CI[CI/CD] --> ST[Staging] --> PR[Production]
  MON[Uptime/Error tracking] -.-> N
```
## Why not more
Microservices, headless CMS, or a framework change would add hosting and skill requirements with no demonstrated need at this scale. Reassess after Stage 4 if traffic or services expand (Scenario C).
