# 03 - Technology Stack Assessment

Versions are from `package.json` / `package-lock.json`. "Official docs verified" is NOT done yet for upgrade targets; before any change, confirm against each project's release notes. Audit data is from `npm audit` run on 2026-12-16.

| Technology | Version | Verdict | Reason |
|---|---|---|---|
| React / React DOM | 19.2 | Retain | Current major; no problems found |
| TypeScript | 5.9 | Retain | Type check passes; tighten `any` usage (F-014) |
| Vite | 7.3 | Retain | Fine. Config writes to `server/dist` with `emptyOutDir` (risky, see F-013) |
| Tailwind | 4.2 via PostCSS | Retain, clean config | Stale v3 config file (F-025) |
| react-router-dom | 7.x (vulnerable range per audit) | **Upgrade** (patch) | 2 high advisories reported (F-012); in-range patch upgrade expected |
| i18next + http-backend | 25.x / 3.x | **Upgrade** | 2 moderate advisories reported; language detector unused |
| framer-motion | 12 | Retain, use sparingly | Adds weight in `vendor-ui`; must honor reduced motion |
| recharts | 3.7 | Retain (admin only) | 363KB chunk, lazy; confirm it is not loaded on public pages |
| react-hot-toast, lucide-react, clsx, tailwind-merge | current | Retain | |
| puppeteer (dev) | 24 | Requires investigation | Heavy; used in `scratch/capture_error.js`? Remove if unused (needs approval) |
| Node.js | `.node-version` 20; dev machine 25 | **Upgrade/verify** | Confirm Plesk runtime version; Node 20 reaches end of life in 2026, so plan for 22 LTS or the then-current LTS after checking the official Node release schedule |
| Express | 5.2 | Retain, **upgrade patch** | Transitive advisories in `body-parser`, `path-to-regexp`, `qs` (F-012) |
| mysql2 | 3.19 | **Upgrade** | Advisory reported for <=3.23.0 |
| jsonwebtoken / bcryptjs | 9 / 3 | Retain | bcryptjs is pure JS (slower than native, adequate at this scale); cost factor 10, consider 12 |
| cors | 2.8 | Refactor | Configure allow-list (F-004) |
| nodemon | dev | Retain | Dev only, moderate advisory via deps |
| MySQL | 8 (dump collation `utf8mb4_0900_ai_ci`) | Retain, verify | utf8mb4 is correct for Amharic. Confirm production server version and engine (MySQL vs MariaDB) |
| Plesk | unknown | Requires investigation | See doc 14 |
| Custom CMS in React | | Refactor | See doc 15; do not replace with a third-party CMS without a dedicated cost-benefit study |

## Technologies NOT present and recommended (justified only where measurable)
| Addition | Benefit | Cost/risk |
|---|---|---|
| `helmet`, `express-rate-limit` | Closes F-004/F-005 in hours | Very low |
| Request validation (zod) | Closes F-007 | Low |
| `multer` + disk storage (or object storage) | Removes base64 images from DB (F-011) | Medium; data migration needed |
| Versioned SQL migrations (e.g. a small runner) | Repeatable schema changes | Low |
| `pino` logging | Structured logs for incidents | Low |
| Prerendering of public routes | Fixes much of F-021 without a framework migration | Medium |
| Playwright + Vitest/supertest | Real regression tests | Medium |

**Not recommended now:** migrating to Next.js/Nuxt, microservices, a headless CMS product, or GraphQL. No measured benefit justifies the migration risk on a Plesk host. Revisit only if Scenario C is approved.
