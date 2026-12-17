# 33 - Stage 6 Implementation Log (local only)

Date: 2026-12-17. Tasks T-043 to T-047 (delivery pipeline, staging, monitoring, backups, error visibility, release and rollback). Nothing was configured on any server or external service: I had no access, so everything below is code, scripts and documents that were tested locally.

## What was built
| Area | Result |
|---|---|
| Structured logging (T-046) | Every log line is JSON with a request id (also returned as `X-Request-Id`); one line per request with status, duration, IP and user; passwords, tokens and codes are redacted; `LOG_LEVEL` setting. `GET /api/health` now reports the version |
| Error visibility (T-046) | Browser crashes (React error boundary, uncaught errors) are sent to `POST /api/client-errors` (validated, rate limited, 5 per page load) and appear in the log. No third-party service and no database table |
| Backups (T-045) | `tools/backup.js`: consistent database dump (no `mysqldump` needed) + checksummed copy of uploaded files + manifest, keeps the newest N. Verified to reproduce awkward text (Amharic, emoji, quotes, newlines), JSON and large rows exactly |
| Restore check (T-045) | `tools/restore_check.js` restores the latest backup into a temporary database, compares every table with its recorded fingerprint, verifies the uploaded files, then deletes the temporary database. It detects a damaged dump, a changed table fingerprint, and missing or altered files |
| Disaster recovery | `tools/restore.js` restores into a new empty database only (refuses a database that has tables) and copies the uploads back |
| Staging (T-043) | `NOINDEX=true` makes the copy invisible to search engines (robots.txt `Disallow: /` and `X-Robots-Tag` everywhere). `tools/anonymize_staging.js` removes personal data and replaces all passwords on a staging copy; it refuses to run unless `NOINDEX=true` and the database name is typed |
| Releases (T-047) | `npm run release` builds and writes one zip + SHA-256 of everything to upload (application, build, tools; never `.env`, `node_modules`, uploads, dumps, tests); it refuses to finish if a secret-looking file or text is found |
| Post-deploy check (T-043/T-047) | `scripts/smoke.cjs <url>`: 20+ read-only checks (health, headers, build assets, compression/caching, robots, sitemap, 404 behavior, `/en`, public API, staff API refuses anonymous, no secrets downloadable, optional sign-in). Warns if a site blocks all indexing |
| Certificate watch (T-044) | `scripts/check_ssl.cjs <host>` exits 1 if fewer than 21 days remain or the certificate is not trusted |
| CI/CD (T-043) | `.github/workflows/ci.yml` (lint, types, frontend and server tests against a MySQL service on Node 20 and 22, production-dependency audit, secret scan, release package artifact), `deploy.yml` (manual deploy to staging/production over SSH with checksum check, pre-deploy backup, smoke test and automatic rollback), `dependabot.yml`, `.gitleaks.toml`, `lighthouserc.json` (performance and accessibility budgets for staging) |
| Runbook (T-047) | `docs/RUNBOOK.md`: environments, every setting, release, rollback, backups and recovery, monitoring setup, incident response, contacts template, maintenance calendar, proposed RTO/RPO, staging data procedure |

## Verified (measured)
- Server tests **78 pass** (was 56): logging/request ids/redaction, browser error reports, staging mode, backup + restore check + tamper detection + pruning, disaster recovery, anonymization and its guards, smoke test (healthy and unreachable), release contents, certificate check. Frontend 50 pass; `tsc` and ESLint clean; production dependency audit: no high or critical findings in either package (2 low/moderate in `i18next`, open since Stage 1).
- The workflow and dependabot files parse as valid YAML. **They have not run on GitHub**: expect to fix small first-run problems on a branch.
- The smoke test ran against a real instance of the application (passed); the certificate check ran against a local TLS server.

## Not verified / not done
- **Nothing runs on the real host.** Plesk scheduled tasks, SSH access, log locations, Node version and how traffic reaches Node are still unknown (doc 14 list). `deploy.yml` assumes SSH and a `releases/` + `current` layout; if the hosting plan has no SSH, use the manual release steps in the runbook.
- No external uptime monitor, alert recipients or off-server backup location exist yet; these need your accounts and decisions (section 6 of the runbook).
- No real restore drill has been done on production-sized data.
- Application errors are in the log only (no dashboard or alerting). A tool such as GlitchTip/Sentry could be added later; it needs hosting and a data-residency decision.
- The CI package job and Lighthouse budgets are untested on real runners.

## Decisions / actions for you
1. Where will backups be copied (second server, institutional storage, cloud)? Who checks that they arrive?
2. Who receives uptime and certificate alerts (two people), and which monitoring service may be used?
3. Is SSH (or Git deployment) available on the Plesk plan? If not, releases are uploaded and unpacked by hand.
4. Approve or change the proposed recovery targets (RPO 24 h, RTO 4 h) in the runbook.
5. Create the GitHub (or other Git host) repository so CI can run; protect `main` and require the CI check before merging; create the `staging` and `production` environments, with a required approver on `production`.
