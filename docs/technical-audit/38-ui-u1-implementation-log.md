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
