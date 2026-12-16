# 09 - Database and Data Integrity Audit

Source: `server/schema.sql`, `cciirdc_dump.sql` (structure only inspected). The dump's table list matches the schema (7 tables, `utf8mb4`, InnoDB). Row counts and production state are **unverified**: I did not connect to any database.

| ID | Finding | Evidence | Recommendation | Effort |
|---|---|---|---|---|
| F-011 | Images/documents as base64 in `LONGTEXT` (`image_url`, `url`); lists use `SELECT *` | `schema.sql:28,41,58`; dump contains `data:image/png|jpeg;base64` values | Move to files + path column; migrate existing blobs by script with checksum verification | 16-24h |
| F-018 | `date` is `VARCHAR(50)` (strings like "March 16, 2026"), so sorting/filtering is unreliable; Amharic/Ethiopian-calendar dates not modeled | `schema.sql:25,54,69` | Add `published_at DATETIME`; backfill by parsing; keep display string optional | 6-10h |
| F-018 | No foreign keys, no indexes besides PKs/unique | `schema.sql` | Add indexes on `created_at`, `category`, `status`, and FULLTEXT or search table when search is built | 2-4h |
| (new) Client-supplied string PKs (`FB-<timestamp>`, `USR-<timestamp>`) | `FeedbackSection.tsx:38`, `userService.ts:100` | Server-generated UUID/auto-increment | included in F-007 |
| (new) Bilingual content as `*_am` columns | schema | Acceptable now; for more languages move to a translations table (Scenario C only) | |
| (new) `site_content` JSON blobs hold page content and `users_list` | `schema.sql:75` | Keep for page content; remove `users_list`; add `updated_by` and version history table | 8-12h |
| (new) No workflow columns (`status`, `published_at`, `author_id`, `updated_at`/`updated_by`) on news/services/resources | schema | Needed for draft/publish and audit | 8-12h with API |
| (new) Hard deletes with no recovery | `index.js:168-175` | Soft delete (`deleted_at`) | 4-6h |
| (new) `feedback` stores personal data (name, email) with no retention policy | schema | Define retention (e.g. 24 months) and a delete job; privacy notice | policy + 4h |
| (new) Admin hash present in dumps | dump file | Treat dumps as secrets; store encrypted off-server | |
| (new) Backups, DB user grants, and bind address | n/a | **Unverified**; request from hosting admin | |

## Safe migration approach (for any schema change)
1. Full logical backup (mysqldump with routines) before each step; verify by restoring into staging and comparing row counts and checksums per table.
2. Apply migration scripts to **staging** first; run integrity queries (orphan checks, null checks, count parity).
3. Production window: announce, set maintenance page, backup, migrate, run smoke tests (doc 25). Expected downtime: 5-15 minutes for additive changes; image-to-file migration can run online in batches.
4. Rollback: restore the pre-migration backup, or run the paired `down` script for additive columns; keep old columns until verified for at least two weeks.
