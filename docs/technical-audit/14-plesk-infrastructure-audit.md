# 14 - Plesk and Infrastructure Audit

**I have not verified any Plesk setting.** The source contains no Plesk exports, Apache/Nginx configs, `.htaccess`, `Passenger`/`app.js` startup files for Plesk, or CI files. Everything below is inferred from the repository or listed as information to obtain.

## Evidence in source
- Node app expected to run `server/index.js`, serving `server/dist` (`index.js:23-29`) and `/api`; production API base `/api` (same origin) (`apiConfig.ts:3`). So Plesk must run Node (Node.js extension, Passenger) and route all traffic to it, or proxy `/api` to it. **Unverified.**
- `.node-version` says 20 (`server/.node-version`).
- DB credentials from `server/.env` (keys: PORT, DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, DB_PORT). A screenshot file `server/MySQL database server address.PNG` suggests a remote or named DB host (not opened/analyzed).
- Deployment appears manual: `server.zip`, `server_good.zip`, `dist_good`, `dist_good 2` suggest zip-and-upload with rollbacks by renaming folders (F-013).
- Scripts for DB export (`export.js`, `export_db.js`) and one-off migration (`migrate.js`) are meant to run by hand on a machine with DB access.

## Risks to check (Potential)
| Risk | Why | How to verify |
|---|---|---|
| `.env`, dumps, zips under the document root | Download of secrets | Authorized HTTP checks; inspect file tree in Plesk |
| Node running as a user with broad permissions; app dir writable | Tamper risk | Plesk file manager / SSH read-only |
| MySQL reachable from the internet | Brute-force / data exposure | Host admin: bind-address, firewall, remote access list |
| No HTTPS redirect/HSTS | Credentials in clear | Plesk "Hosting & DNS > SSL/TLS", redirect settings |
| Single process, no restart policy/monitoring | Outage on crash | Plesk Node.js "Restart App", Passenger logs |
| Backups not tested | Data loss | Plesk Backup Manager schedule + test restore on staging |
| Node 20 EOL | Unpatched runtime | Plesk Node.js version selector |
| Plesk panel itself exposed (port 8443) without 2FA | Takeover | Admin: enable 2FA, restrict by IP |

## Information to obtain from the hosting administrator
1. Plesk version, OS, subscription resource limits (CPU/RAM/disk), Node.js version and startup file/document root of the app.
2. How traffic is routed to Node (Passenger vs reverse proxy; Nginx/Apache directives, `.htaccess`).
3. Environment variables set in Plesk (names only) and whether `JWT_SECRET` is set.
4. File listing of the document root and app root (names only), permissions and owner.
5. SSL/TLS: certificate issuer/expiry, auto-renew, HTTP-to-HTTPS redirect, HSTS.
6. MySQL: server type/version, DB host/port, user privileges, remote access rules, charset, size.
7. Backup configuration (what, where, how often, retention, last successful restore test).
8. Logs: location and retention for access/error/app logs; log access for the dev team.
9. Cron jobs/scheduled tasks; mail settings for `@cciirc.gov.et` (the PDF in the repo concerns this: not analyzed).
10. DNS provider and who controls it; CDN/WAF in front (if any); disk usage and quotas.

## Recommended environments and CI/CD (see doc 25)
Dev (local) -> Staging (a second Plesk subscription/subdomain with a copy of anonymized data) -> Production. Git repository with protected `main`; CI (GitHub Actions or GitLab CI) running lint, type-check, tests, `npm audit`, build; artifact deploy via SSH/rsync or Plesk Git; DB migrations as a manual-approval step; post-deploy health check `/api/health`; rollback by switching a `releases/<timestamp>` symlink or restoring the previous artifact.
