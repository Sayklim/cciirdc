# U5 part 1 — Downloads, Gallery, article reading (implementation log)

Date: 2026-12-21. Scope: three public pages that need no new content or database fields. Services filters/detail structure, News filters and the Contact map/hours are **not** in this part.

## Changes
- **Downloads (`Downloads.tsx`)** rebuilt on the shared `Table`, `TextField`, `EmptyState`, `LoadingRegion`:
  - Visible, labelled search box (searches English and Amharic titles); result count announced (`role="status"`).
  - Real table with caption and column headers; each download link has a name ("Download <title>"), 44 px target.
  - Removed: the dead "Search Resources" button, the invented "Tier 1 Access" label, decorative blurs and dot grid, hand-written upper-case and mono labels, 80 px heading, 3rem-radius card.
- **Gallery (`Gallery.tsx`)**:
  - Tiles are now real buttons named by the photo title (they were clickable `div`s — not reachable by keyboard).
  - The viewer is the shared `Dialog` (Escape closes, focus kept inside and returned to the tile, scroll locked). Removed the fake "Institutional Media Verification" progress bars and "Scientific Category" labels.
  - Category filters are buttons with `aria-pressed`, 44 px high; tile images use empty alt (the button carries the name), the viewer image has the title as alt.
- **News article (`NewsDetail.tsx`)**: body column limited to 70 characters, paragraph gap 24 px (was 48 px), regular weight; "MIN READ" and "CATEGORY:" were English-only upper-case text on Amharic pages — now translated (`ui.minRead`, `ui.category`).
- **Contact**: re-checked; the dead "direct access" button from the original audit is already gone (only a mail link remains). No change.
- Translations added: `pages.downloads.search_label|records_found|download_file`, `a11y.close`, `ui.minRead|category` (Amharic wording is mine — needs native review).
- Tests: `src/__tests__/pages-u5.test.tsx` (4 tests: labelled search/table/link names, bilingual filter and count, gallery button→dialog→Escape, filter `aria-pressed`). Totals: 14 files, 87 tests pass; lint and typecheck clean; build OK.

## Checked in the browser (local)
- Downloads: table, labelled search, status "2 documents found", named download link.
- Gallery: one tile button; click opens a dialog with focus inside; Escape closes it and focus returns to the tile; filters show `aria-pressed`; no horizontal scroll.
- Viewport used was the pane's own ~667 px width; 360 px, 1280 px, Amharic and tablet were **not** re-checked for these pages. Lighthouse/axe were not re-run.

## Not done in U5 (still open)
Services (sector filter, richer detail with "who it is for / steps / documents"), News list filters and related items, Gallery albums and previous/next in the viewer, Contact map and working hours, Downloads file-type filter and PDF size beyond the stored text. Several need new content fields or answers in doc 32.

## Re-check (2026-12-21, same day)
Method: local server, scripted measurements in the in-app browser (Downloads, Gallery, one news article) at 360, 768 and 1280 px in English (360 only) and Amharic; Lighthouse 13.9.1 mobile profile (accessibility, SEO, best practices) through the header-stripping proxy.
- **Layout:** no horizontal scroll, no text under 12 px, no small controls on Downloads and Gallery at all three widths in Amharic (360 px also in English). Header is 65 px high at 768 px.
- **Lighthouse:** Downloads and Gallery 100 / 100 / 100 (accessibility / SEO / best practices). The news article first scored accessibility 94 (low contrast of two 12 px texts and a white-on-green button; a skipped heading level: h5 after h1).
- **Fixed in `NewsDetail.tsx`:** heading order (side panels and "Related news" are h2, related titles h3); text contrast (category badge now dark green with 14 px text, issuer note and detail labels darker, request button amber with dark text); the "back to archive" link is now 44 px high (was 16 px); English-only hard-coded labels ("Related News", "Article Details", "Share Article", "Link Copied", "REQUISITION", "Official Institutional Release") now come from translations; the invented "Origin: CCIIRDC HQ" and "Status: OFFICIAL" rows were removed (they were fixed text, not article data).
- **After the fixes:** article accessibility **100**; news list 100. Tests: 14 files / 87 tests, lint and typecheck clean.
- **Not covered:** English at 768/1280, Services/Contact/Home/Gallery-with-many-photos at these widths, real screen reader, local data has only one gallery item and two documents (long lists and the multi-row table were not exercised on screen).
- New Amharic strings (`ui.relatedNews`, `articleDetails`, `releaseDate`, `officialRelease`, `shareArticle`, `linkCopied`) are my wording and need native review.
