# 46 — Updated technical scorecard (local state, 2026-12-23)

Replaces the scores in doc 19 for categories where evidence has changed. These are professional judgments from the evidence in docs 28–45, not proof of security or compliance. "Now" is the **local repository**; nothing here is verified on the live Plesk site, which has not been touched. Scale as in doc 19.

| Category | Doc 19 | Now (local) | Conf. | Evidence | Main remaining gaps |
|---|---|---|---|---|---|
| Architecture | 40 | 55 | M | Stages 2–3 refactors, shared UI kit, stable hooks | Backend still one app layer; no staging environment |
| Code quality | 42 | 68 | M | Lint and typecheck clean; 91 frontend + 103 server tests | Large legacy admin components, mixed old styling |
| Maintainability | 38 | 62 | M | Git history, CI templates, 46 documents | Handover document not written |
| Frontend engineering | 52 | 72 | M | Shared Button/Field/Dialog/Table/Pagination, loading/empty states, stable navigation hook | Admin still partly old markup; no image pipeline |
| UI/UX design | 50 | 66 | L | Tokens, one type family, calmer home, new header/footer, rebuilt pages | Not user-tested; no real photographs; Amharic wording unreviewed |
| Accessibility | 33 | 80 | M | axe 0 violations on 11 public pages (EN) and 10 (AM); Lighthouse 100 on checked pages | No screen-reader or full keyboard session; admin English-only names |
| Performance | not assessed | 45 | L | Local Lighthouse: perf 45–65, LCP 4–6 s, CLS ≤ 0.05 (doc 45) | LCP target 2.5 s not met; no real-device or live data |
| Application security | 25 | 65 | M | Stage 1 fixes, MFA, audit log, upload checks, rate limits, audits clean (docs 28–33) | Production secrets rotation and live checks not done by me |
| Backend engineering | 35 | 60 | M | Validation, pagination, summary lists, 103 server tests | Layering and API consistency remain |
| Database architecture | 38 | 55 | M | Migrations, real dates and indexes, media moved to files (local only) | Production not migrated; no foreign keys |
| SEO | 22 | 72 | M | robots, sitemap, per-page meta, hreflang, `/en` URLs; Lighthouse SEO 100 | Body still client-rendered; not verified on live |
| Multilingual support | 60 | 72 | M | `/en` URLs, persistence, self-hosted fonts, bilingual search | Native-speaker review pending |
| Administrative functionality | 42 | 66 | M | Roles, review workflow, media library, audit log, MFA, plain-language navigation, phone navigation | No draft preview; Stage 5 open questions |
| Testing | 12 | 62 | H | 91 + 103 tests, CI definitions | No end-to-end tests; CI not run on a real runner |
| Deployment | 20 | 45 | L | Release package, smoke test, CI/CD templates, rollback plan | Plesk facts unverified; nothing deployed |
| Monitoring | not assessed | 35 | L | Structured logs, health endpoint, backups with restore check | No live monitoring or alerting configured |
| Documentation | 8 | 75 | H | 46 audit documents, logs per stage | Final handover and runbook for staff |
| Institutional functionality | 35 | 45 | M | Working contact form, search, open data, featured services | Requests tracking, publications, laboratory items blocked by doc 32 |
| Technology stack | 62 | 70 | M | Dependency audit clean | Node/React upgrade plan not executed |
| Scalability | 35 | 48 | L | Pagination, caching headers, media out of database | No load test |

Mean of these 20 now: about 62 ("Good, with identifiable weaknesses"), up from about 37. Scenario B target was about 70. **Largest honest gaps:** performance (LCP), real user testing, live-environment verification, and business features that wait for institutional decisions.
