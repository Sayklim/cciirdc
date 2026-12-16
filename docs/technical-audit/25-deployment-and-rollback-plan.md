# 25 - Deployment and Rollback Plan

Nothing here has been executed. Plesk specifics are unverified (doc 14).

## Environments
Local (developer) -> Staging (separate Plesk subdomain or subscription, own DB with anonymized copy, noindex, basic auth) -> Production.

## Pipeline
1. Branch + pull request, one reviewer. 2. CI: install, lint, type-check, unit/API tests, `npm audit` (fail on high), gitleaks, build. 3. Artifact (`dist` + server) stamped with commit ID. 4. Auto-deploy to staging, run smoke and Playwright tests, Lighthouse budget. 5. Manual approval for production. 6. Pre-deploy backup (DB + files). 7. Deploy to `releases/<timestamp>`, run migrations (approval-gated), switch `current` symlink, restart app. 8. Post-deploy health checks: `/api/health`, home, one news item, login on a test account. 9. If checks fail: automatic or manual rollback.

## Database migrations
Additive first (add columns/tables), code that works with both schemas, backfill, then switch, then remove old structures after two weeks. Every migration has `up` and `down`, is tested on a staging copy and is preceded by a verified backup. Expected downtime: none for additive; 5-15 min maintenance window for risky steps.

## Rollback
- Code: repoint `current` to the previous release and restart (target under 15 minutes).
- Data: restore the pre-deploy DB backup only if data was corrupted; otherwise run `down` migration.
- Config: keep previous env values noted in the release log (not in Git).
- Communication: notify the management contact; log the incident.

## First safe step (no code change)
Take a full backup now (DB + app folder + uploaded files) and store it off-server before any modification starts.
