# U2 — Navigation and footer (implementation log)

Date: 2026-12-21. Scope: header, phone menu and footer only. No URL, route or content-API change.

## What changed
- **Header (`src/components/Navbar.tsx`)**
  - Six main items on desktop: About, Services, News, Resources, Gallery, Contact. The logo is the link home (Home was removed from the desktop list; the phone menu still lists Home).
  - One primary button, "Request a service", linking to the existing `/contact` page. The admin link (shown only when signed in) became a quiet outlined button.
  - Header height on phones is 64 px (was 80 px); desktop is unchanged (96 px, 64 px when scrolled).
  - Amharic brand name uses a smaller size and tight line height on phones so two lines plus tagline fit in 64 px.
  - Between 1024 and 1279 px the side padding is smaller and the brand block is capped at 220 px so the button does not run off the screen.
- **Phone menu**: full-screen panel under the header; rows are 56 px high; search and language switch stay in the header; "Request a service" button and organisation line at the bottom; Escape closes it; page behind does not scroll while open. The staggered slide animation was removed (fade only).
- **Footer (`src/components/Footer.tsx`)**: four columns — About, Services, Resources, Contact.
  - About: logo, name, description (from the footer CMS), links to About, News, Gallery.
  - Services: all services, request a service, search, plus the CMS "pillars" as a plain list.
  - Resources: Resources page, Open data, and the CMS external links under their own heading.
  - Contact: address, phone, email (CMS values) and social icons (44 px targets, named).
  - Removed decorative blurs and dot grid; no mono font, no text below 14 px; links are at least 44 px high.
- **Translations**: new keys `nav.request_service`, `footer.col_about`, `col_services`, `col_resources`, `social`, `all_services`; Amharic `footer.contact_head` was still English and now reads "ያግኙን". The Amharic wording is mine and needs native-speaker review.
- **Tests**: `src/__tests__/navigation.test.tsx` (4 tests): six desktop items and the button, current-page marker, phone menu opens/lists Home/closes on Escape and restores scrolling, four footer columns and Open data link.

## Checks run
- ESLint and TypeScript: clean. Vitest: 13 files, 80 tests pass. `npm run build`: OK.
- Browser (local server, simulated sizes):
  - 1024 px English and Amharic: all items and the button fit inside the viewport (last control ends at 995 and 994 px). Before the padding/brand fixes the button ended at 1019–1024 px.
  - 360 px Amharic: header 64 px, brand text inside it, no horizontal scroll; opened menu has 8 rows of 56 px and 48 px button; footer has four headings, no text under 14 px.
  - 1280 px Amharic: footer shows four columns.

## Not done / not verified
- Not checked: 768 px (tablet), English phone menu, signed-in header, footer with empty CMS content, keyboard focus trap in the phone menu (Escape works, Tab can still leave the panel), screen-reader test, axe.
- Not added: "Research and Publications" (agreed to appear only once content exists); a drop-down for sub-pages; sticky behaviour is unchanged.
- The footer social links still fall back to `#` when the CMS has no URL (existing behaviour) — hide empty ones in a later step.
- The About page hero overlaps its image at 1024 px ("Institutional" is cut by the picture); seen in passing, belongs to U5.
- Home was removed from the desktop list on purpose; revert by adding `{ name: t('nav.home'), path: '/' }` to `navLinks` if stakeholders prefer it.
