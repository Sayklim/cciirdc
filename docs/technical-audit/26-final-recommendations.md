# 26 - Final Recommendations and Modernization Scenarios

Cost is expressed in developer-hours and cost drivers, not currency, because rates and hosting prices are not known. Hour ranges are estimates with uncertainty of roughly +/-30%.

| | A: Stabilize | B: Incremental modernization (recommended) | C: Comprehensive transformation |
|---|---|---|---|
| Scope | Stage 0-1 plus quick wins (T-001..T-014, T-023, T-031, T-044/045) | A + Stages 2-4 + CMS essentials (T-037..T-040) + CI/CD and monitoring (Stage 6) + design system and accessibility | B + services platform, publications, portals, dashboards, integrations, AI search (Stage 5 services, Stage 7) |
| Benefits | Closes critical risks quickly | Secure, tested, accessible, discoverable, maintainable platform; no re-platforming | Full digital service platform |
| Limitations | Technical debt, weak SEO/a11y/CMS remain | Does not add new business services | Needs institutional processes and data owners |
| Effort | 120-200 h | 520-860 h | 1,300-2,000+ h |
| Cost drivers | Developer time; small hosting changes | Developer time; staging environment; monitoring tools (mostly free tiers); design/UX review time | Team (dev, designer, QA, content), integrations, possible larger hosting, AI usage costs, ongoing operations staff |
| Technical risk | Low | Medium (media migration, URL changes, refactors) mitigated by tests and staging | High |
| Migration complexity | Low | Medium | High |
| Infrastructure | Existing Plesk | Plus staging, backup storage, CI | Possibly VPS/containers, object storage, search service |
| Downtime | Minutes (restarts) | Minutes per release; 5-15 min windows for some migrations | Planned windows, phased |
| Maintenance | Still hard to maintain | Documented, tested, CI-driven; about 4-8 h/month | Needs a standing team |
| Sustainability | Short-term | Good | Good if staffed and funded |

## Recommendation: Scenario B, with Scenario A executed first as its Stage 1
Justification from verified findings: the stack is current and the architecture is understandable (retain), while the real problems are security hygiene (F-001/002/003/005/012), a broken user module (F-009), a dead contact form (F-020), no tests/CI (F-014), media in the database (F-011) and absent SEO/accessibility basics (F-021/023). These are fixable without replacing frameworks. Scenario C features should be decided later, after Stage 4, with data on actual user demand.

## Ten highest-impact problems
1. Possible forgeable admin tokens via fallback secret (F-001). 2. Plaintext/default admin credentials in code and dumps (F-002/028). 3. Secrets, dumps and zip archives in the deploy tree (F-003). 4. No brute-force protection (F-005). 5. Vulnerable dependencies incl. 1 critical, 7 high (F-012). 6. Broken user management (F-009). 7. Contact form does nothing (F-020). 8. Images stored as base64 in DB and unpaginated lists (F-011). 9. No tests/CI/Git/staging, manual zip deploys (F-013/014). 10. SEO/accessibility/language basics missing (F-021/022/023).

## Technology strategy
Retain React/Vite/TS/Tailwind/Express/MySQL; upgrade vulnerable packages and Node runtime; add helmet, rate limiting, validation, upload handling, migrations, logging, tests; prerender instead of changing framework (doc 03, 21).

## What I could not verify
Plesk/hosting configuration, live-site behavior (headers, exposure, performance), production data completeness, analytics/traffic, mailbox setup, actual user needs. Scores are provisional (doc 19).

## Implementation approval checkpoint
No application, server, database or live-site change has been made. Before any implementation I need your decisions:
1. Approve a scenario (recommended: B, starting with Stage 0-1).
2. Authorize or decline read-only checks of the live site for exposed files, headers and a Lighthouse baseline (needed to close F-003 and doc 10).
3. Provide the hosting information in doc 14 (or put me in touch with the host admin).
4. Confirm that I may initialize Git and create a staging copy locally, and whether the archive/dump files may be moved out of the project tree (nothing will be deleted without explicit approval).
5. Confirm the first-day actions that only you can take: rotate `JWT_SECRET` and the admin password on the server.
