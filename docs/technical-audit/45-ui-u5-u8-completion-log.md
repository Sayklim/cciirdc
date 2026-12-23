# 45 — Steps 1–8 completion log (local only, 2026-12-21 to 2026-12-23)

Scope: the eight next steps the user approved ("do 1 to 8, auto decide"). Everything ran on the local copy and the local test database; nothing was deployed, and no production system was touched. Decisions made without asking are marked **[auto]**.

## 1. Media migration and re-measurement
- Backup first: `node tools/backup.js` (local database dump, 12 tables, 38 rows) and `node tools/restore_check.js` — **restore check passed**. Backups are in `server/backups/` (git-ignored).
- `node tools/migrate_media.js --apply`: 10 rows, 24 values, 21 distinct files written to `server/uploads/`; database text 4.33 MB → 0.00 MB. `home_content` response dropped from ~1.9 MB to ~7.5 KB.
- Rollback: restore the backup above (the uploaded files may stay).
- **Production is not migrated.** Do it only after a backup, on a staging copy first, with approval (doc 25).
- Lighthouse after the migration (mobile profile, simulated slow 4G, same method as docs 30 and 43): Home LCP 11.9–12.1 s → 5.2–6.1 s and 2004 → 1529 KiB; Services LCP 8.0 → 5.0 s and 1363 → 786 KiB. The remaining home weight is a 596 KiB hero picture and the 195 KiB Amharic font. See the end of this file for the final run after the hero/logo changes.

## 2. Services
- `Services.tsx`: invented "Core Capacity 100% / Sector Insights Level A" cards removed; calm header with one "Request a service" button; **service-type filter** (R&D, Technical, Capacity building, Industry support) with pressed state and a screen-reader count. **[auto]** The data has no "sector" field, only `tag` (type) and free-text `category`, so the filter uses `tag`.
- `ServiceDetail.tsx` rewritten: breadcrumb, title, type badge, 2:1 image with fixed size, "About this service", "Details", and a request panel. Removed invented content ("Encryption Mode Active", "Protocol Status Online", a made-up three-step "Deployment Lifecycle", fake system IDs).
- **Pre-existing bug found and fixed:** `useLocalizedNavigate` returned a new function on every render, so the service detail page re-fetched in a loop until the API rate limiter answered 429, after which the page redirected to the list. The hook is now stable (`useCallback`), with a test. Verified: one API call, no redirect.

## 3. News
- Labelled search, category buttons (`aria-pressed`) and a year selector appear only when the data has more than one category/year; featured story shows only when no filter is active. Related news already existed on the article page (see doc 44). Date is parsed from the stored text ("Jun 25, 2026").

## 4. Contact
- Calm header, plain cards, fake "Secure Protocol / Research_Node" footer removed.
- **[auto]** New optional fields `hours`, `hoursAm`, `mapUrl` (only `https://` links accepted). The public page shows them only when filled in; the Contact admin screen has the inputs. **Real opening hours and map link must come from the institution** — none were invented.

## 5. Home
- New `FeaturedServices` (up to three services with type, image, summary, link) after the strategy section; renders nothing if there are no services; a failure to load them cannot break the page.
- **[auto]** Not added: a "key facts" strip (no real figures exist in the data, only invented ones were on the site and were already removed in U3) and separate sector cards (the strategy section already presents the two sectors).

## 6. Imagery
- Hero background picture now loads after the page has painted, with low fetch priority.
- Header and footer logos: 96/192 px copies (`public/logo-96.png`, `logo-192.png`, 16 and 55 KB, with width/height) instead of the 131 KB file on every page; the original `logo.png` is unchanged.
- Service pictures have fixed aspect ratios and sizes.
- **Not done [auto]:** institution photographs (none supplied) and automatic resizing/WebP of uploaded pictures — that needs an image library (for example `sharp`), a new dependency that should be approved first. Until then uploaded photos are served at their original size; keep uploads under 300 KB.

## 7. Accessibility and motion
- axe-core 4.14 (WCAG 2.0/2.1/2.2 A and AA tags) run in the browser on: Home, About, Services, Service detail, News, News article, Gallery, Downloads, Contact, Search, Open data (English, 1024 px) and the same in Amharic except the service detail; final result **0 violations** on all of them, after fixing a heading contrast on the service request panel. Also run on all 16 administrator sections (signed in): after fixes, only transient contrast reports remained (measured while fade-in animations were running); the last pass found 4, which were fixed (see item 8).
- Motion: hero no longer auto-advances, no looping animations on the home page, framer-motion `whileHover` scale/rotate effects removed from the rebuilt pages; the global reduced-motion rule remains.
- Not done: screen-reader (NVDA) session, keyboard walk-through of every page, 768 px and 360 px axe runs.

## 8. Administrator interface
- Plain names and groups: Overview / Content / Pages / Media and messages / Users and security; "Contact Node", "Service Matrix", "Home System" etc. replaced ("Contact page", "Services", "Home page").
- **Phones and tablets had no navigation at all** (the sidebar was hidden below 1024 px): a labelled "Section" list now appears there.
- Sidebar items have `aria-current`, 44 px height, 14 px text; sign-out button readable; header and content padding reduced on small screens; "Preview Live Site" renamed "View public site" and opens safely.
- About 180 low-contrast text classes in admin screens (gray/slate 300–400, white at 20–60 %, emerald/teal/amber 600) darkened; a gallery thumbnail got alt text.
- **Not done:** preview of an unpublished draft before publishing (the existing review workflow in "Review and trash" is unchanged); admin pages not re-checked at 360 px by eye; accessible names in admin are English only.

## Verification summary
Lint and typecheck clean; 16 test files, 91 tests pass (new: pages-u5b, useLocalizedNavigate); build OK. Axe results above. The local administrator test account `u4_check` had its password reset to a throwaway value for these checks; **please delete the account** (it exists only in the local database).

## Needs the institution
Opening hours and map link; real figures for a key-facts strip; photographs and who approves them; answers in doc 32; native-speaker review of every Amharic string added since U1; decision on adding an image library.

## Final Lighthouse run (after all changes, same method)
| Page | Performance | A11y / SEO / Best practices | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|
| Home (3 runs) | 47 / 45 / 60 | 100 / 100 / 100 | 5.0–5.9 s | 0.65–1.8 s | 0.047 | 1182–1726 KiB |
| Services | 46 → 63–65 after CLS fix | 100 / 100 / 100 | 5.1–5.2 s | 0.9 s | 0.166 → 0.052 | ~1019 KiB |
| News | 60 → 63 | 100 / 100 / 100 | 4.2–4.3 s | 0.55–0.68 s | 0.083 → 0.020 | ~821 KiB |
| Contact | 59 → 63 | 100 / 100 / 100 | 5.0–5.2 s | 0.64–0.72 s | 0.047 → 0.001 | ~703 KiB |

- Layout shifts that my header/filter changes had introduced on Services, News and Contact were found by this run and fixed (space reserved for the subtitle, filter row and loading state); re-measured values are in the "→" cells.
- **LCP is still 4–6 s on this artificial profile; the 2.5 s target is not met.** What remains: the 596 KiB hero picture and the 195 KiB Amharic font on Home, and JavaScript main-thread time (TBT). Next candidates: resize/convert uploaded pictures (needs an image library), subset the Ethiopic font, split the home JavaScript. One laptop, simulated network — direction only.
- Home transfer varies between runs (1182 vs 1726 KiB) because the hero slide picture is loaded after the page has finished and Lighthouse sometimes ends before it.
- Final state: lint and typecheck clean; 16 test files, 91 tests pass; build OK.
