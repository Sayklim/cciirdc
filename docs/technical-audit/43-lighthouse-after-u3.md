# 43 — Lighthouse measurement after U1–U3 (local, 2026-12-21)

Method: Lighthouse 13.9.1, mobile profile (simulated slow 4G, throttled CPU), headless Chrome, local production build served by the Node server through a small local proxy that removes the `Cross-Origin-Opener-Policy` header (same workaround as doc 30; the header stays in the product). **Local test database as it is now** (it holds real content with embedded images, unlike the empty database used in doc 30). One laptop, artificial network: direction only, not what visitors in Ethiopia see.

## Results (Amharic default language)
| Page | Perf | A11y | SEO | Best pr. | FCP | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|---|---|
| Home (3 runs) | 38 / 48 / 46 | 100 | 100 | 100 | 2.0–2.2 s | 11.9–12.1 s | 1.2–2.7 s | 0.047 | ~2000 KiB |
| Services | 45 | **96** | 100 | 100 | 2.1 s | 8.0 s | 1.7 s | 0.028 | 1363 KiB |
| News | 64 | 100 | 100 | 100 | 2.1 s | 4.5 s | 0.7 s | 0.015 | 762 KiB |
| Contact | 57 | 100 | 100 | 100 | 2.1 s | 5.3 s | 0.9 s | 0 | 684 KiB |

Doc 30 baseline for comparison (different data): Home LCP 4.3–5.1 s, 744 KiB; Services 4.7–4.9 s, 604 KiB; News 3.7 s, 655 KiB; Contact 4.7 s, 604 KiB.

## What the numbers say
- **FCP is about 2 s on every page** — no worse than before (2.0–2.2 s then).
- **Home and Services are heavier than in doc 30, but the cause is data, not the U1–U3 code.** `/api/content/home_content` returns about 1.9 MB of JSON (1.2 MB compressed on the wire) because it contains 10 embedded base64 images (7 JPEG, 3 PNG); one of them (595 KiB) is the largest request on the home page. Services lists carry embedded images too. A dry run of the existing `server/tools/migrate_media.js` (nothing written) reports: 10 rows with embedded files, 24 values to replace, 21 distinct files, database text 4.33 MB → 0.00 MB.
- **LCP is therefore dominated by the home-content download**, not by the redesigned hero. I did not measure Home after running the migration (it changes the database, which I have not done), so no improvement is claimed and none is proven.
- **TBT 0.7–2.7 s remains** (React, framer-motion, i18n on a throttled CPU); unchanged problem from doc 30.
- U3 removed looping animations and the scrolling partner strip; this measurement cannot isolate its effect because the data changed at the same time.

## Accessibility findings (confirmed by Lighthouse, Services page)
1. `link-name`: each service card has a full-card overlay link (`<a class="absolute inset-0 …">`) with no accessible name — screen-reader users hear empty links. Cause: card overlay links in `src/pages/Services.tsx` (not fixed yet).
2. `label-content-name-mismatch`: the language button shows "EN" or "አማ" but its accessible name starts with "ቋንቋ ቀይር"; speech-control users cannot say what they see. Cause: `aria-label` in `Navbar.tsx` (not fixed yet).
Other pages scored 100 for accessibility.

## Recommended next steps
1. Run `migrate_media.js` for real on a **copy** of the database first (it has a dry-run default and verifies files), then re-measure Home and Services. On production this must follow the backup/rollback plan (doc 25) and needs your approval.
2. Fix the two accessibility findings above (small).
3. Later: lazy-load/split the home content, and reduce JavaScript main-thread work.

## Update: accessibility findings fixed (2026-12-21)
- Service card overlay links now carry the service title as their accessible name (`Services.tsx`).
- The language button's accessible name now starts with its visible text ("EN" / "አማ") (`Navbar.tsx`); a unit test checks this.
- Re-measured with Lighthouse (accessibility category only, same method): Services 96 → **100**, News 100; no failing audits. Other pages were not re-run.
