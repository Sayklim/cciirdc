# 36 — "Not Done" register (Stages 0–7)

Status as of 2026-12-17, after commit `4f9f575`. Nothing here is deployed; all work is in the local repository.
Tick items off as they are completed. Stage numbers are in brackets.

## A. Needs your action (cannot be done from the repository)
- [ ] Set a strong `JWT_SECRET` on the server and change the admin password [1]. The server refuses to start without the secret.
- [ ] Check on the host that no `.env`, SQL dump or zip file is reachable from the web. Unverified because the live-site check was skipped [0–1].
- [ ] Set the environment variables from the runbook (`NODE_ENV`, `SITE_URL`, `UPLOAD_DIR`, `MFA_KEY`, others) [4–6].
- [ ] Give the database user permission to create and alter tables so migrations 001–003 apply [3–5].
- [ ] Run `server/tools/migrate_media.js` on a staging copy, then on production. Tested only on made-up data [4].
- [ ] Submit `sitemap.xml` in Search Console after launch [4].
- [ ] Create the Git remote, protect `main`, require the CI check, name a production approver [6].
- [ ] Backups and monitoring on the real host [6]: choose an off-server location, set an uptime monitor with two alert recipients, schedule the daily backup, run a restore drill on production-sized data.
- [ ] Provide Plesk details: Node version, how traffic reaches Node, SSH availability, log locations, backup schedule [0, 6].
- [ ] Native-speaker review of all Amharic text written during the project: forms, accessibility labels, 404/error pages, search and open-data text, and the letter-folding/prefix rules used by search [3, 5, 7].

## B. Waiting on your decisions
- [ ] Answer `32-open-questions.md` (publications, laboratory directory, request tracking). T-041 and T-042 are blocked on this [5].
- [ ] `EDITORS_CAN_PUBLISH`: may editors publish directly? [5]
- [ ] When to switch on `REQUIRE_ADMIN_MFA` [5].
- [ ] Approve or change the proposed recovery targets (24 h data loss, 4 h recovery) [6].
- [ ] Open data: approve publication and choose the licence (`OPEN_DATA_LICENSE`) [7].
- [ ] Policy on sending text to an outside AI provider [7].
- [ ] Which statistics dashboards first, and who owns the numbers [7].
- [ ] SMTP details for contact-message notifications and request receipts [3, 5].

## C. Not built (our work)
- Stage 1: password change does not ask for the current password (also open in [5]).
- Stage 2: `i18next` major upgrade (2 advisories); old names and Unsplash links remain in `server/export.js` and `seed_*.js`.
- Stage 3: wider UX / information-architecture redesign (see `37-ui-improvement-proposal.md`); older admin screens (home, about, contact, footer, user form) still use old markup and custom modals; stored content may still reference Unsplash images.
- Stage 4: pagination controls in pages (API supports them); full server-side rendering of page bodies (only heads are injected); JavaScript reduction (0.5–2.6 s blocking on throttled CPU); original large PNGs kept in `public/images`; sitemap index above 5,000 items; database foreign keys.
- Stage 5: scheduled publishing; screen for page-content history (API only); HttpOnly-cookie sessions with refresh tokens; emailed notifications and recovery.
- Stage 6: error dashboard/alerting (errors are in the log only); optional GlitchTip/Sentry.
- Stage 7: AI-assisted search and content tools; statistics dashboards; search inside PDF text; spelling suggestions.

## D. Written but never run for real
- [ ] `.github/workflows/ci.yml` and `deploy.yml` (valid YAML, never run; deploy assumes SSH access).
- [ ] `lighthouserc.json` budgets on a real runner.
- [ ] Real-device or staging performance baseline (current numbers are laptop, simulated network, empty database).
- [ ] Screen-reader and keyboard walkthrough; manual check of the 33–44 contrast items per page axe could not decide.
- [ ] Re-scan Gallery and Downloads after the fixes; English scans beyond the home page; PDF accessibility.
- [ ] Click-through of every older admin manager (news, services, gallery, resources, home, about, contact, footer) after the Stage 2 API-client change.

## E. Audit-level gaps
- [ ] Update scorecard (doc 19), which still shows original scores.
- [ ] Write the final handover (assessment, updated scorecard, consolidated deployment checklist).
- [ ] Check upgrade targets against official documentation.
- [ ] Verify against production data (nothing deployed yet).
- [ ] `Haftamu Feedback/` Word and photo files not turned into content.
- [ ] Mailbox-setup PDF moved to the archive unread.
