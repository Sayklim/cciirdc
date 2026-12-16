# 20 - Gap Analysis

| Area | Current | Required for a secure, maintainable institutional platform | Gap | Findings |
|---|---|---|---|---|
| Secrets and config | Fallback secret, plaintext creds in scripts, secrets and dumps in tree | Env-only secrets, rotation, no secrets in repo | Critical | F-001, 002, 003, 028 |
| Auth and access | Single JWT in localStorage, no MFA/rate limit/audit | Short sessions, MFA for admins, lockout, audit trail | High | F-005, 008, 009 |
| API | One file, no validation, leaking errors | Layered modules, validation, consistent errors, pagination | High | F-006, 007, 015 |
| Data | Base64 blobs, string dates, no FKs | Files for media, real dates, status/versioning | High | F-011, 018 |
| Frontend | Dead contact form, inconsistent components, a11y gaps | Design system, accessible forms, states | High | F-020, 023 |
| Discoverability | CSR, no sitemap/meta/hreflang | Prerendered, localized URLs, structured data | High | F-021, 022 |
| Delivery | Manual zips, no git, no tests | Git, CI/CD, staging, tests, rollback | High | F-013, 014 |
| Operations | No monitoring/backups known | Monitoring, tested backups, runbooks | High (unverified) | doc 18 |
| Content ops | Immediate publish, no media library | Workflow, media library, audit | Medium | doc 15 |
| Services | Informational | Selected digital services | Strategic | doc 16 |

Unknown but important: production configuration (doc 14), live performance, live headers, actual traffic and analytics, content completeness in Amharic.
