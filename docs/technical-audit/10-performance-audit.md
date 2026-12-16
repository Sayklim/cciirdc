# 10 - Performance Audit

## Measured vs not measured
**Measured (local file sizes only, raw bytes, no gzip/brotli):** `vendor-charts` 363KB, `index` JS 226KB, `Admin` 197KB, `vendor-ui` 159KB, CSS 160KB, `vendor-utils` 75KB, `vendor-react` 47KB, `Home` 40KB; public images 683-834KB each.
**Not measured (no baseline exists yet):** LCP, INP, CLS, TTFB, API latency, DB query time, concurrency. I did not run Lighthouse or load tests and no numbers here are benchmarks. Live-site measurement needs your approval (a single Lighthouse/WebPageTest run is non-intrusive).

## Observations that likely affect users (Potential until measured)
| ID | Observation | Likely effect | Fix | Effort |
|---|---|---|---|---|
| F-011 | List endpoints return all rows with base64 images | Large JSON, slow mobile loads | Files + pagination + thumbnails | in doc 09 |
| F-016 | Google Fonts via blocking CSS `@import` plus `<link>`; 4 families | Render delay; fails or slows when Google is unreachable or slow | Self-host woff2 subset (Noto Sans Ethiopic 400/600/700 + one Latin family), `font-display: swap`, preload the primary | 4-6h |
| (new) Client-rendered SPA: content appears only after JS + fetch (JS -> locales JSON -> API) | Slow first meaningful content on slow networks; weak SEO | Prerender public pages or inline critical data | 24-40h |
| (new) Hero/gallery images served as large PNGs from `public/images` and Unsplash hotlinks | Heavy LCP | Responsive WebP/AVIF, `srcset`, width/height, lazy loading (3 uses today) | 8-16h |
| F-026 | CSS 160KB raw, framer-motion in vendor-ui for all pages | Parse cost on low-end phones | Verify gzip size, purge unused, limit animations | 4-8h |
| (new) `fetch` with `cache: 'no-store'` on news | No browser caching of content | Use ETag/`Cache-Control: public, max-age=60` on public GETs | 3-4h |
| (new) No server compression or caching headers verified | | Brotli/gzip at proxy; immutable cache for `/assets/*` | 2-4h (Plesk-dependent) |
| (new) Pool of 10 connections, single Node process | Fine for typical institutional traffic (Potential) | Measure before scaling | |

## Proposed targets (to be agreed; not results)
LCP <= 2.5s on mid-range Android over throttled 4G; INP <= 200ms; CLS <= 0.1; TTFB <= 0.8s; home page <= 1MB transferred; public API p95 <= 300ms; JS on first load <= 200KB gzip.
**Verification method:** Lighthouse CI on staging (mobile profile, throttled), WebPageTest from a location near Ethiopia if available, real-user data via a privacy-friendly analytics or CrUX if traffic is high enough, `autocannon` smoke load test on staging only.
