# Operations runbook

For whoever looks after the website day to day. **Plesk and hosting details are not verified** (no access was given): where a step depends on the host, it says so. Fill the contact table in section 8 and keep a printed copy.

## 1. Environments
| | Local (developer) | Staging | Production |
|---|---|---|---|
| Purpose | write and test code | rehearse every release with copied (anonymized) data | the public site |
| Address | localhost | a separate subdomain, e.g. `staging.<domain>` | the real domain |
| Database | local test databases | its own database | its own database |
| `NOINDEX` | - | **`true`** (blocks search engines, and the anonymizer only runs here) | not set |
| `NODE_ENV` | development | production | production |
| Who may deploy | developer | developer | developer after approval by a named person |

Create staging as a **second Plesk subscription or subdomain with its own database and its own `.env`**. Protect it with Plesk "Password protected directories" so the public cannot reach it.

## 2. Settings (environment variables, set in Plesk, never in files in the repository)
| Name | Required | Meaning |
|---|---|---|
| `JWT_SECRET` | yes | 32+ random characters; the server refuses to start without it. Changing it signs everyone out |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | yes | database access; use a user limited to this one database (needs SELECT/INSERT/UPDATE/DELETE, and CREATE/ALTER for migrations) |
| `NODE_ENV=production` | yes | enables HSTS and secure behavior |
| `SITE_URL` | yes | public address (sitemap, canonical links) |
| `UPLOAD_DIR` | yes | folder for uploaded files, **outside** the application folder, writable by the Node user |
| `MFA_KEY` | for two-factor | 32+ chars; keep unchanged and safe (password manager) |
| `REQUIRE_ADMIN_MFA` | optional | `true` after two administrators have enrolled |
| `EDITORS_CAN_PUBLISH` | optional | `true` lets editors publish directly |
| `NOINDEX` | staging only | `true` |
| `TRUST_PROXY` | check with host | number of proxies in front of Node (default 1 in production) |
| `OPEN_DATA_LICENSE` | optional | licence text shown with the open data downloads; empty until decided |
| `LOG_LEVEL` | optional | `info` (default), `warn`, `debug` |
| `BACKUP_DIR` | for backups | where backups are written (outside the application folder) |
| `CSP_REPORT_ONLY` | emergency | `true` logs instead of blocks if a security header breaks the site |

## 3. Releasing a new version
**Before:** all checks green in CI (or `npm run ci` locally); the change was tried on staging; a named approver agrees for production.
1. **Back up** (production): `node tools/backup.js` in the live application folder; copy the new backup folder off the server.
2. On a developer computer: `npm run release`. This builds the site and creates `releases/cciirdc-<version>-<date>-<commit>.zip` and a `.sha256` file. Check that the line printed at the end has no "uncommitted changes" warning.
3. Upload the zip to the host and verify the checksum (`sha256sum -c file.sha256`, or compare the printed value).
4. Unpack it into a **new folder** next to the current one (for example `releases/<name>/`), do not overwrite the running version. Copy the `.env`/environment settings; run `npm ci --omit=dev` in the new folder.
5. Switch the application root (Plesk Node.js "Application root", or the `current` link) to the new folder and restart the application.
6. **Check** from any computer: `node scripts/smoke.cjs https://<site>` must end with "SMOKE TEST PASSED". Open the home page in Amharic and English, sign in, open one news item. The first start applies database migrations automatically: look for "migrations applied" in the log.
7. Keep the previous folder for at least two weeks.

## 4. Rolling back
1. Point the application root (or `current` link) back to the previous release folder and restart.
2. Run the smoke test. 3. If the new version changed the database, that is safe: migrations only add columns/tables, and the old version ignores them. Only restore a database backup (section 5) if data was damaged.
4. Write down what happened and why (section 8).

## 5. Backups and restoring
* **Schedule:** daily database + uploads backup: Plesk "Scheduled Tasks" running `node tools/backup.js` (set `BACKUP_DIR`). It keeps the newest 14 and removes older ones (`--keep N`).
* **Copy off the server** every day (another server, the institution's file server or encrypted cloud storage). A backup on the same disk is not a backup.
* **Prove it works - monthly:** `node tools/restore_check.js`. It restores the latest backup into a temporary database, compares every table with the fingerprint taken at backup time, verifies the uploaded files, and deletes the temporary database. "RESTORE CHECK PASSED" is the only acceptable result. (Needs permission to create databases; otherwise pass `--target-db <empty database>`.)
* **Real recovery:** (1) put up a maintenance notice or stop the app; (2) create a NEW empty database; (3) `node tools/restore.js --backup latest --target-db <new db> --uploads <UPLOAD_DIR>` (it refuses non-empty databases and verifies the result); (4) set `DB_NAME` to the new database and restart; (5) run the smoke test; (6) keep the damaged database untouched for investigation.
* Plesk's own Backup Manager is a good second layer for the whole subscription; configure it too.

## 6. Monitoring (set up once; none of this is installed by the code)
| What | How | Alert when | Who gets it |
|---|---|---|---|
| Site up | external uptime monitor (UptimeRobot, BetterStack free tier or similar) checking `https://<site>/api/health` every 5 min | not HTTP 200 with `"status":"ok"` for 10 min | two people (email + SMS) |
| Home page | same monitor on `/` | not 200 | same |
| Certificate | scheduler runs `node scripts/check_ssl.cjs <host>` daily | fewer than 21 days left (exit code 1) | same |
| Release health | `node scripts/smoke.cjs https://<site>` after each release and weekly | any failure | developer |
| Disk and memory | Plesk resource monitor / host alerts | disk over 80% | host admin |
| Errors | read the application log (below) weekly | a burst of `"level":"error"` lines | developer |
Logs are JSON, one line per event, on standard output (Plesk keeps them under the Node.js application "Logs" / the domain's log folder: **confirm the location with the host**). Every request has a `reqId` that is also returned to the browser in the `X-Request-Id` header, so one incident can be followed end to end. Search log lines are `"search"` with `total` and `ms`; searches that found nothing include `zeroResultQuery`: review them monthly to improve content and run `node tools/search_eval.js` on a judged list. Useful searches: errors `"level":50`; failed sign-ins `"failed login"`; browser crashes `"client error"`; slow requests `"ms":` above 2000. Passwords, tokens and codes are never logged.

## 7. Incident response
**Severity:** S1 site down, defaced, or personal data exposed; S2 admin unusable or a key feature broken; S3 minor.
1. **Detect/report** (alert, staff or visitor report). Note the time.
2. **Triage** with the smoke test and the log; decide the severity; tell the manager for S1/S2.
3. **Contain:** S1 security: put up a maintenance notice, rotate `JWT_SECRET` (signs everyone out), reset administrator passwords and two-factor settings (`node create_admin.js --reset`, `--reset-mfa`), disable suspicious users in User Control, review the Activity Log.
4. **Restore service:** roll back (section 4) or restore data (section 5).
5. **Verify:** smoke test; check the home page, admin sign-in, one publish.
6. **Communicate:** management; if personal data may have been exposed, follow the institution's data-protection process and inform those affected as required (legal advice needed: not verified here).
7. **Review within 5 working days:** cause, fix, what to change (a short written note).

## 8. Contacts (fill in)
| Role | Name | Phone | Email |
|---|---|---|---|
| Site owner / approver | | | |
| Developer on duty | | | |
| Backup developer | | | |
| Hosting administrator | | | |
| Domain / DNS owner | | | |
| Data-protection contact | | | |

## 9. Routine maintenance
| When | Task |
|---|---|
| Weekly | check monitor history and the error log; look at the Activity Log for odd sign-ins; approve Dependabot updates that pass CI |
| Monthly | `restore_check`; `npm audit`; apply security updates (staging first); check disk space and backup size; check broken links on the live site |
| Quarterly | review user accounts and roles (remove leavers); rotate `JWT_SECRET` if staff changed; test the rollback on staging; run the smoke test with a monitoring account |
| Yearly | penetration test (authorized scope), accessibility review with real assistive technology, review the retention rules for messages and feedback, renew the domain and certificate plan |

## 10. Proposed recovery targets (for the institution to approve)
**RPO** (most data you can lose): 24 hours (daily backup); tighten to 4 hours only if justified. **RTO** (time to be back): 4 hours in working hours, 24 hours otherwise. Availability goal 99.5% per month (about 3.6 hours). These need a real backup copy off the server and a second person who has done the restore.

## 11. Staging copy of production data
1. Back up production; restore into the **staging** database with `tools/restore.js`.
2. On staging with `NOINDEX=true`: `node tools/anonymize_staging.js --confirm <staging database name>`. It removes personal data, replaces every password (printed once) and clears two-factor settings. It refuses to run if `NOINDEX` is not `true` or the name does not match.
3. Never copy production uploads that contain personal documents to a less protected place.
