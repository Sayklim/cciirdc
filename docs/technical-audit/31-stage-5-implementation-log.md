# 31 - Stage 5 Implementation Log (local only)

Date: 2026-12-16. Tasks T-037 to T-040 (CMS workflow, media library, audit log and permissions, administrator two-factor authentication). **T-041 and T-042 were not started** (see "Decisions needed"). Nothing deployed.

## What was built
| Area | Result |
|---|---|
| Publishing workflow (T-037) | News, services, gallery and resources have a status: **draft, in review, published**. Only published, non-deleted items are public (lists, detail pages, sitemap, page heads). Editors save drafts and send them for review; administrators approve (Review & Trash screen) or send back. Every existing item stays **published** |
| Trash and recovery | Deleting moves an item to the trash; administrators restore it (comes back as a draft) or delete it forever. The old hard delete is gone |
| Version history | Every create/edit/publish/delete/restore stores a snapshot. Administrators can restore an earlier version from the edit form ("Version history"). Page content (home, about, contact, footer, brand, headers) has history through the API; there is no screen for it yet |
| Audit log (T-039) | Append-only record of sign-ins (and failures), two-factor events, password changes, user changes, all content changes, uploads, messages and feedback deletions: who, what, when, IP. Administrators read it in "Activity Log"; there is no way to edit or delete entries |
| Permissions (T-039) | One table in `server/permissions.js` (below), used by the server and returned to the admin UI (`/api/auth/me`), so buttons match what the server allows |
| Media library (T-038) | Every upload is listed with English and Amharic alt text, size, who uploaded it and where it is used; deleting is refused while the file is still used. Files moved by the media migration tool appear too |
| Two-factor authentication (T-040) | Time-based codes (works with Google/Microsoft Authenticator, FreeOTP), QR code setup, 8 single-use recovery codes (stored hashed), codes cannot be replayed, secrets stored encrypted (`MFA_KEY`), administrators can reset a colleague who lost their phone. Optional `REQUIRE_ADMIN_MFA=true` makes it mandatory for administrators |
| Sessions (T-040) | A password change or "Sign out everywhere" ends all other sessions immediately; a deleted user or reset two-factor setting ends theirs. Login shows clear messages, rate limiting stays |
| Admin screens | New: Review & Trash, Media Library, Activity Log; rebuilt Access Security (password, two-factor, devices) in plain language; status badges and a status/history panel in the four content editors; two-factor badge and Reset in User Control |

## Permissions table (`server/permissions.js`)
| Permission | admin | editor | guest |
|---|---|---|---|
| Create items, edit unpublished items, see history | yes | yes | no |
| Edit or unpublish **published** items | yes | no (unless `EDITORS_CAN_PUBLISH=true`) | no |
| Publish / approve | yes | no (unless `EDITORS_CAN_PUBLISH=true`) | no |
| Move to trash, restore, delete forever, restore a version | yes | no | no |
| Upload files, manage media alt text | yes | yes | no |
| Delete media files | yes | no | no |
| Read contact messages / feedback | yes | yes | no |
| Delete messages / feedback | yes | no | no |
| Manage users, read the activity log | yes | no | no |
| Page content (home, about, contact, footer, brand) | yes | no | no |
| Page headers (news, services, gallery, resources) | yes | yes | no |

## Measured / verified
- API tests: **56 pass** (was 43), including workflow rules, trash and purge, version restore, audit entries, media rules, the full two-factor lifecycle (enroll, sign in, replay refused, recovery code single-use, admin reset), session revocation, and a test that the site keeps working on the old database schema before the migration runs. Frontend: **50 pass** (was 40). `tsc` and ESLint clean.
- The TOTP code matches the RFC 6238 test vectors.
- In a browser (local): an editor created an item "In review" (public site did not show it); the administrator approved it from the queue (it went live and the log recorded both actions); two-factor enrollment with QR code and recovery codes; sign-in then asked for the code.

## Behavior changes to know about
1. **Editors can no longer publish or edit live items** (they draft and request review). To keep the old behavior set `EDITORS_CAN_PUBLISH=true`.
2. Deleting is now a move to the trash (administrators only, as before).
3. Public lists no longer include drafts; the admin screens ask for the staff view.
4. A password change signs the user out on other devices.
5. Uploads must be registered in the media library table; files uploaded before this version appear only if the media migration tool registered them.

## Deployment notes (you, on Plesk)
1. First start applies migration 003 (needs ALTER and CREATE TABLE). Until it has run, everything works as before (tested).
2. To use two-factor authentication set `MFA_KEY` (32+ random characters) and **keep a copy somewhere safe and unchanged**: it encrypts the stored secrets. If it is lost, run `node create_admin.js --reset-mfa` (with `ADMIN_USERNAME`) for each affected person.
3. Sequence for making it mandatory: set `MFA_KEY`, have at least **two** administrators enroll and save their recovery codes, then set `REQUIRE_ADMIN_MFA=true` and restart.
4. Decide whether editors should publish (`EDITORS_CAN_PUBLISH`) before announcing the change to staff.
5. Rotating `JWT_SECRET` still signs everyone out (as planned in Stage 1).

## Decisions needed before the remaining Stage 5 items
- **T-041 Publications and laboratory directory:** which fields, who maintains them, what is public, Amharic/English titles, document formats and licensing. The Word documents in `Haftamu Feedback/` look like source material for the laboratory services; please confirm they are meant for the website.
- **T-042 Service request tracking:** who receives and answers requests, expected response time, required documents, whether requesters get a tracking number and email updates (needs SMTP details), and what personal data may be kept and for how long.

## Not done
Scheduled publishing; a screen for page-content history; "current password" confirmation when changing your own password; HttpOnly-cookie sessions and short-lived tokens with refresh (sessions are still an 8-hour token kept in the browser, now revocable); emailing recovery or notifications; migrating the older admin pages (home, about, contact, footer, user form) to the new design kit.
