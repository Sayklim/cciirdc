# 15 - Administrative Dashboard and CMS Assessment

Source: `src/pages/Admin.tsx` and `src/components/admin/*`. Behavior beyond the code (e.g. visual quality) was not tested in a browser.

## What exists
Overview/analytics charts (`OverviewCharts.tsx`), News, Home page blocks (largest: `HomeManager.tsx`, 1,092 lines), About, Contact, Footer, Services, Gallery, Resources (downloads), Feedback inbox, User control, Security (password) settings. Roles: admin, editor, guest.

## Gaps (Confirmed unless noted)
| Area | State | Impact |
|---|---|---|
| Users | UI stores users in a JSON blob; login uses another table (F-009) | New staff cannot be reliably created |
| Roles | Only 3 coarse roles; editors blocked from Home/About/Contact/Footer in UI but API lets editors write any `content` key (F-009, F-024) | Permissions are inconsistent between UI and API |
| Workflow | Immediate publish; no draft/review/approval/schedule/versioning/undo | Publishing mistakes are live and permanent (hard delete) |
| Media | Images as base64 up to 2MB, docs up to 5MB, no media library, no alt text, no reuse | Bloated DB; accessibility; slow |
| Translations | Side-by-side fields exist per entity (parallel `*_am`), no completeness indicator | Silent missing translations |
| Audit | No activity log, no "last edited by" | No accountability |
| Navigation/settings | Footer/brand editable; main navigation hardcoded in `Navbar.tsx`; no SEO fields | Developer needed for menu/SEO changes |
| Analytics | Charts exist; data source not verified (Potential: derived from content counts, not visitors) | Possibly misleading |
| UX | Jargon labels ("Security Key", "Service Matrix"), `alert()` dialogs, 8-10px labels | Hard for nontechnical staff |
| Backups | None from the CMS | |

## Operations currently needing a developer (could move to CMS)
Menu items, SEO titles/descriptions, adding users with passwords, new service categories, page sections not covered by managers, document categories, redirects, bulk image replacement, restoring deleted items (needs DB restore).

## Recommendations
1. Fix the users module first (P1).
2. Add `status` (draft/in_review/published), `published_at`, `updated_by`, revision table for news, services, resources (admin or editor publishes; reviewers approve).
3. Server-side media library (upload, alt text AM/EN, usage tracking).
4. Granular permissions per module (matrix in DB), audit log with viewer.
5. Soft delete + trash with 30-day recovery.
6. Plain-language labels; confirmation dialogs; accessible forms.
7. Scheduled publishing (cron/Node scheduler) later.
Effort: 80-140h for items 1-5; +24-40h for scheduling and dashboard improvements.
