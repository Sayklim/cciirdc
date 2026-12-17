# CCIIRDC Technical Audit

Status: audit, assessment and planning complete (Phases 1-20). **No application code, server, database or live site was modified.** Implementation is awaiting approval (see `26-final-recommendations.md`).

Start with `00-executive-summary.md`. Findings use shared IDs (`F-nnn`) from `findings-register.md`; tasks use `T-nnn` (`23-implementation-backlog.csv`); risks `R-nn` (`24-risk-register.csv`).

| # | Document |
|---|---|
| 00 | Executive summary |
| 01-02 | Project discovery; existing architecture with Mermaid diagrams (also see `diagrams/`) |
| 03-04 | Technology stack; code quality and architecture |
| 05-06 | Frontend; UI/UX |
| 07-09 | Backend; security (vulnerability register); database |
| 10-13 | Performance; accessibility; multilingual; SEO |
| 14-15 | Plesk/infrastructure (unverified, info requests); CMS |
| 16-18 | Institutional services; testing; monitoring and reliability |
| 19-20 | Scorecard; gap analysis |
| 21-22 | Target architecture; roadmap |
| 23-24 | Backlog CSV; risk register CSV |
| 25-26 | Deployment and rollback; final recommendations and scenarios |
| 27 | Stage 0-1 implementation log and deployment checklist |
| 28 | Stage 2 implementation log |
| 29 | Stage 3 implementation log |
| 30 | Stage 4 implementation log (performance, uploads, SEO, English URLs) |
| 31 | Stage 5 implementation log (workflow, audit log, permissions, media library, two-factor authentication) |
| 32 | Open questions for publications, laboratory directory and request tracking |
| 33 | Stage 6 implementation log (CI/CD, backups, logging, release and monitoring); operations guide: `docs/RUNBOOK.md` |
| 34 | Stage 7 implementation log (search, open data) |
| 35 | AI-assisted search, AI content tools and statistics dashboards: assessment and decisions needed |

Evidence labels: **Confirmed** (seen in code or run locally), **Potential** (needs verification), **Unverified** (not visible from source). Secret values are never reproduced; only file/line references are given.
Limits: no live-site access, no browser/Lighthouse/axe runs, no database access, no official-documentation verification of upgrade targets yet (required before implementation).
