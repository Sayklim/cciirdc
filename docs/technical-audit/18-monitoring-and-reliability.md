# 18 - Monitoring, Reliability and Operational Readiness

**Current state (from source):** no health endpoint, no structured logging (only `console.log` of every request line), no error tracking, no metrics, no alerts, no documented backup/restore, no runbook. Plesk-level monitoring and backups may exist: **Unverified**.

## Single points of failure
One Node process, one MySQL instance, one host, manual deployment, one admin account in seed data, uploads inside the DB, third-party font/image dependencies.

## Recommendations (lowest operational burden first)
| Mechanism | Tool suggestion | Effort | Burden |
|---|---|---|---|
| Uptime + SSL expiry alerts (email/SMS) on `/` and `/api/health` | UptimeRobot/BetterStack free tier or Plesk monitoring | 2h | Very low |
| Health endpoint (DB ping, version, uptime) | `/api/health` | 2h | Very low |
| Structured logs with request IDs; log rotation | `pino` + logrotate/Plesk | 6-8h | Low |
| Error tracking | Self-hosted GlitchTip or Sentry free tier (check data-residency policy) | 4-6h | Low |
| Security events (failed logins, role changes) | audit table + weekly review | 6-8h | Low |
| Backups: DB daily + files daily, retention 30 days, off-server copy, quarterly restore drill | Plesk Backup Manager + mysqldump cron | 4-8h | Medium (drills) |
| Dependency monitoring | Dependabot/Renovate + monthly `npm audit` | 2-4h | Low |
| Resource monitoring (CPU/RAM/disk) | Plesk dashboard alerts | 2h | Low |

## Proposed objectives (for institutional approval)
RPO: 24 hours (daily backups) improving to 1 hour only if justified. RTO: 4 hours during working hours, 24 hours otherwise. Availability goal: 99.5% monthly (about 3.6h downtime).

## Incident response (outline)
1. Detect (alert/report) -> 2. Triage severity (S1 site down or defacement or data exposure; S2 admin broken; S3 minor) -> 3. Contain (maintenance page, rotate secrets, disable accounts) -> 4. Restore from backup/rollback release -> 5. Verify with smoke tests -> 6. Notify management (and affected parties if personal data exposed) -> 7. Post-incident review in 5 working days.
## Maintenance schedule
Weekly: check alerts/logs. Monthly: dependency updates, backup verification, broken-link scan. Quarterly: restore drill, access review, performance check. Yearly: penetration test (authorized scope), accessibility audit, content review.
