# 22 - Improvement Roadmap

Task details (problem, solution, acceptance, testing, rollback) are in `23-implementation-backlog.csv`. Effort in developer-hours, with ranges. P0-P4 per the brief. Total ranges assume one experienced full-stack developer; Scenario B totals about 520-860h (roughly 3-5 months at part-time).

| Stage | Goal | Tasks | Effort (h) |
|---|---|---|---|
| 0 (institution, no code) | Confirm secrets/exposure, change admin password, request Plesk info, set up Git | T-001..T-004 | 6-12 |
| 1 | Critical security and stability | T-005..T-014 | 50-80 |
| 2 | Architecture, tests, debt | T-015..T-021 | 90-150 |
| 3 | Frontend and UI/UX, accessibility | T-022..T-028 | 130-220 |
| 4 | Backend, DB, performance, SEO | T-029..T-036 | 110-190 |
| 5 | CMS and institutional services | T-037..T-042 | 160-300 |
| 6 | Infra, CI/CD, monitoring | T-043..T-047 | 40-70 |
| 7 | Advanced services/AI | T-048..T-050 | 200-450+ |

Ordering notes: Stage 6 CI/staging should start early (right after Stage 1) to make later stages safe; test tasks (T-016/T-017) precede refactoring (T-018).

## Quick wins (<= 8h each)
T-005 fail on missing JWT secret; T-006 rate limits; T-007 helmet/CORS; T-008 generic errors; T-010 gitignore + move artifacts; T-011 `npm audit fix` in staging; T-012 health endpoint; T-023 favicon/lang/title; T-031 robots/sitemap; T-044 uptime monitor.

## Major initiatives
Users module rewrite, media/uploads migration, prerendering, CMS workflow, design system, services platform.
