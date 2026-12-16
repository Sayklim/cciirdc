# 30 - Stage 4 Implementation Log (local only)

Date: 2026-12-16. Tasks T-029 to T-036. Nothing deployed; no production data touched.

## Measured results (Lighthouse 13, mobile profile with simulated slow 4G, local build served by the Node server, local test database with fallback content)
Single runs before; Stage 4 shown as the range of 3 runs where repeated because Lighthouse varies a lot on this machine.

| Page | Transfer (before -> after) | FCP | LCP | Performance score |
|---|---|---|---|---|
| Home | 1362 KiB -> 744 KiB | 4.3 s -> 1.4-2.6 s | 6.7 s -> 4.3-5.1 s | 39 -> 44-56 |
| Services | 1195 KiB -> 604 KiB | 4.3 s -> 2.0-2.2 s | 8.1 s -> 4.7-4.9 s | 37 -> 47-59 |
| News | 1183 KiB -> 655 KiB | 4.3 s -> 2.0 s | 8.1 s -> 3.7 s | 44 -> 70 |
| Contact | 1196 KiB -> 604 KiB | 4.4 s -> 2.1 s | 8.3 s -> 4.7 s | 42 -> 59 |

Accessibility 100, SEO 100 and best practices 96 on all four pages before and after. CLS stays under 0.09.
**Not solved:** Total Blocking Time is still 0.5-2.6 s on a throttled CPU (React, framer-motion and i18n run on the main thread; unused JavaScript about 158 KiB). These numbers are from one laptop, an empty database and an artificial network: they show direction, not what visitors in Ethiopia experience. A real baseline needs the staging server and a real mobile device.

Measurement note: the security header `Cross-Origin-Opener-Policy` makes Lighthouse fail with NO_NAVSTART; I measured through a small local proxy that removes that header. The header stays in the product.

## What changed
| Task | Change |
|---|---|
| T-035 | gzip/deflate compression of text responses (JS 240 KB -> 75 KB measured); public API GETs use `Cache-Control: no-cache` + ETag (unchanged content costs a 304); authenticated responses `private, no-store`; uploads cached for a year; the 1024 px logo (243 KB, loaded on every page) is now 320 px (130 KB; original archived) |
| T-030 | `?summary=1` leaves out article text/service details in list responses (public pages use it); `?limit=&offset=` with `X-Total-Count`; the news detail page no longer downloads every article. The old behavior (everything) is still the default, and admin screens keep it |
| T-034 | Migration 002: real `published_at` DATE + index on news, gallery, resources, filled by parsing the existing text dates (the text stays). Lists are ordered by it. Code keeps working if the migration has not run yet |
| T-029 | `POST /api/uploads` (admin/editor): content checked by file signature (PNG, JPEG, GIF, WebP, PDF, Word, Excel, PowerPoint, ZIP; SVG/HTML/executables refused), size limits (5 MB images, 20 MB documents), random names, stored in `UPLOAD_DIR`, served at `/uploads` with year-long caching, `nosniff` and a sandbox CSP. Admin image/file pickers now upload and save the URL. The old "AES-256 / encrypted" wording (untrue) is gone |
| T-029 | `server/tools/migrate_media.js`: moves existing base64 images in news, services, gallery, resources and page content (home/about/...) out of the database; dry run by default; content-hash file names (duplicates stored once); every file verified after writing |
| T-031 | `robots.txt` and a generated `sitemap.xml` (all pages and every news/service item, in both languages, with hreflang) |
| T-032 | The server injects page-specific title, description, canonical, hreflang, Open Graph and JSON-LD (organization, news article) into the app shell, plus a no-JavaScript fallback with links; unknown pages return a real 404; `/login` and `/admin` are `noindex`. **The page body is still drawn by the browser** (no full server rendering) |
| T-033 | English now lives at `/en/...`; Amharic keeps every existing URL. Links, language switch and redirects keep the language; a returning visitor who chose English is sent to `/en` once per visit |

## Tests
API: 43 pass (was 31). Frontend: 40 pass (was 30). `tsc` and ESLint clean. New tests cover uploads (valid, disguised, oversize, permissions), date parsing, summary/pagination/caching, the media migration (dry run, apply, verification, idempotence), robots/sitemap, page heads (escaping, 404, noindex, hreflang), compression, locale paths and the upload components.
Browser checks (local): `/en/...` links and language switch, returning-visitor redirect, an upload from the browser with the served file's headers.

## Deployment notes (you, on Plesk)
1. Add to the environment: `SITE_URL` (the public address), `UPLOAD_DIR` (a persistent folder OUTSIDE the app folder, writable by the Node user), keep `NODE_ENV=production`. Run `npm ci --omit=dev` in `server/` (new packages: compression, multer).
2. First start applies migration 002 (needs ALTER permission). If it cannot, the site keeps working with the old ordering; ask for the permission or have the host run it.
3. Plesk may already compress responses; double compression is harmless but check the response header `content-encoding`.
4. Submit `https://<site>/sitemap.xml` in Google Search Console after launch.

## Moving the existing images out of the database (do this on a copy first)
1. Back up the database. 2. Make sure `UPLOAD_DIR` is set. 3. `cd server && node tools/migrate_media.js` (dry run: prints how many values and how much database text would be removed). 4. If the numbers look right: `node tools/migrate_media.js --apply`. 5. Open the site and admin and check images. Rollback: restore the database backup (leaving the uploaded files in place is harmless). The tool was tested only on synthetic data; run it on a staging copy of the real database first.

## Not done in Stage 4
Pagination controls in the pages (the API supports them; the pages still load all items, now without heavy text); full server-side rendering/prerender of page bodies; reducing JavaScript (framer-motion, charts only in admin); the real-device and staging baseline; the original 680-830 KB PNGs in `public/images` (kept because stored content may point to them); a sitemap index for more than 5000 items; Amharic search.
