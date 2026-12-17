# 38 - U1 implementation log (tokens and typography)

Implements step U1 of `37-ui-improvement-proposal.md` after the 2026-12-17 decisions (one sans family).

## Changed
- **Fonts:** headings and the former monospace labels now use DM Sans; Playfair Display and DM Mono imports removed from `src/main.tsx` (their npm packages are still listed in `package.json`; removal needs your authorization). Built output no longer contains Playfair or DM Mono files.
- **Tokens (`src/index.css`):** added `success`, `warning`, `danger`, `info`, `focus`, `border`; `muted` darkened to `#475569` (contrast 7.6:1). Contrast values computed against white and the mint surface; all semantic text colours are >= 4.5:1. `accent` (#D97706) is 3.2:1, so it is for fills and icons only.
- **Type scale:** body 16 px, `--text-label` 12 px, headings bold with line-height 1.25; body letter-spacing reset.
- **Codemod over 38 `.tsx` files** (no tests changed): `font-black` -> `font-bold`; `text-[7..11px]` and `text-[12px]` -> `text-xs` (12 px); `text-[13|14px]` -> `text-sm`; `text-[15|16px]` -> `text-base`; `uppercase` and wide `tracking-*` removed; `tracking-tighter` -> `tracking-tight`.

## Verified
- `npm run lint`, `npm run typecheck`: clean. Frontend vitest: 63 passed. `npm run build`: succeeded.
- Local browser check (home in Amharic, Services in English): headings render in DM Sans at weight 700; script found 0 visible text elements below 12 px on the Services page.

## Not verified / limits
- Only two pages checked visually; the other pages were not reviewed after the mass change. Some tight layouts may shift because small text grew from 8-11 px to 12 px (watch badges, tables, admin).
- axe and Lighthouse were not re-run.
- Dropping `uppercase` changes the look of many labels on purpose; confirm it is acceptable.
- Rounded corner and shadow scale (3 steps) not yet done; 92 large-radius styles remain.
- Amharic copy and layout need native-speaker review.

## Page review after U1 (2026-12-18)
Method: local server, in-app browser at 360x800 and 1280x800; script compared page scroll width with viewport width on every public page after scrolling to the bottom (to trigger slide-in animations).
Pages: Home, About, Services, News, Gallery, Downloads (Resources), Contact, Search, Login, Open data (not in Amharic list: Open data); English and Amharic.

Defects found and fixed:
1. **Mobile header overflow (English and Amharic):** brand block did not shrink, so the menu button was pushed off-screen at 360 px (button right edge at 429 px). Brand now shrinks (`min-w-0 flex-1`), taglines truncate, the Amharic name wraps to at most two lines, controls do not shrink. Desktop layout unchanged (`lg:flex-none`).
2. **Contact page widened to 380 px:** the form card slides in from the right (`x: 40`) and the animation start position widened the page. Fixed globally with `overflow-x: clip` on `html`/`body` (24 other slide-in animations use similar offsets); Contact grid also uses `minmax(0,1fr)` and smaller card padding on phones.

Result: scroll width equals viewport width on all pages reviewed at 360 px (English: Home, About, Services, News, Gallery, Downloads, Contact, Search, Open data; Amharic: Home, About, Services, News, Gallery, Downloads, Contact, Login, Search). Desktop 1280 px: Services and News header and hero look correct.
Checks: lint, typecheck, 63 frontend tests pass.

Not covered: detail pages (service, news article), admin screens, tablet width (768 px), screenshots of every section (checks were by script plus a few screenshots), axe/Lighthouse re-run, `/en/login` does not exist by design (login is `/login` only).
