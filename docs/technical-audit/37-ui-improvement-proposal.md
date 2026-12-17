# 37 — UI improvement proposal

Proposal only. Nothing here is implemented or approved. It builds on `06-ui-ux-assessment.md` and the Stage 3 UI kit (`src/components/ui`).
Limits: no user research exists, no real-device testing was done, and the evidence below is from code counts, not from a visual review of every page.

## 1. What the code shows (measured by search of `src/**/*.tsx`)
| Pattern | Count | Why it matters |
|---|---|---|
| `font-black` | 478 | Everything looks equally loud; hierarchy is lost. Ethiopic glyphs at black weight are hard to read. |
| `uppercase` | 486 | Uppercase does not apply to Amharic, so the English and Amharic pages look different. Hurts English readability too. |
| Text at 8–11 px (`text-[8..11px]`) | 303 | Below the 12 px minimum recommended in doc 06; fails comfortable reading on phones. |
| Animation classes | 322 | Heavy motion on a slow-connection audience; adds JavaScript and CPU cost. |
| Very rounded cards (2–3 rem) | 92 | Decorative; reduces content area on mobile. |
| Custom letter-spacing (`tracking-[…]`) | 129 | One-off values instead of tokens. |
The home page stacks seven sections (hero carousel, strategy, news feed, Ethiopia Tamrit, R&D works, partners, feedback); the hero alone is ~260 lines with a carousel.

## 2. Principles
1. Content first: a visitor should know within 5 seconds what CCIIRDC is, and reach services, publications, news or contact in one click.
2. One design system: tokens and components, not per-page styling.
3. Amharic and English equal: no uppercase tricks, line-height tuned for Ethiopic, same layout in both.
4. Calm and credible: fewer effects, stronger typography, real photography of laboratories and products.
5. Fast on weak connections: no carousel needed for the first screen; motion respects `prefers-reduced-motion`.
Keep: emerald brand, logo, existing URLs.

## 3. Proposed improvements (grouped, with effort)

### U1 — Design tokens and typography (foundation) — 16–24 h
- Rename palette to semantic tokens (`primary`, `accent`, `surface`, `text`, `muted`, `success`, `warning`, `danger`, `focus`) and drop the `etidi-*` legacy aliases once unused. Check every pair for WCAG AA contrast (also clears the contrast items axe could not decide).
- Type scale: body 16 px, small 14 px, never below 12 px; headings semibold/bold, not black; labels in normal case; Amharic line-height ≥ 1.6.
- Retire Playfair Display for headings or limit it to the hero; fewer font files, faster load.
- Replace one-off `tracking-[…]`, rounded and shadow values with 3 radius steps and 3 shadow steps.

### U2 — Navigation and information architecture — 24–40 h
- Header: logo, 6–7 main items, search, language switch, one "Request a service" button. Sticky, 56–64 px high on mobile.
- Suggested menu (existing URLs stay; new items only after the content exists): About, Services, Research and Publications, News and Events, Resources, Gallery, Contact.
- Breadcrumbs on detail pages; footer rebuilt as 4 clear columns (About, Services, Resources, Contact) with address, phone, email and social links.
- Mobile: full-screen menu with large touch targets (≥ 44 px), visible language switch and search.
- Depends on open questions in doc 32 for the publications and laboratory items.

### U3 — Home page — 24–40 h
Current: seven long sections. Proposed order:
1. Hero: one message, two buttons (Our services, Contact us), one real photo; no carousel (or a static first slide that loads first).
2. Two sector cards: Chemical industry, Construction inputs.
3. Featured services (3–4 cards with icon, one-line summary, link).
4. Latest news (3 items) and upcoming events.
5. Key facts strip (only real numbers supplied by the institution).
6. Partners (logos, plain row).
7. Short contact/feedback block.
Merge or move the "Ethiopia Tamrit" and "R&D works" sections to their own pages if the content is needed.
Acceptance: LCP target ≤ 2.5 s on the mobile profile (to be measured; current laptop baseline 3.7–5.1 s).

### U4 — Component consistency — 30–50 h
- Migrate the older pages and admin screens (home, about, contact, footer, user form) to `Button`, `Field`, `Alert`, `Dialog`.
- Add the missing components: `Card`, `Badge`, `Pagination`, `Table`, `Tabs`, `Breadcrumb`, `Skeleton`, `EmptyState`, `Toast`.
- Every list gets loading, empty and error states and pagination controls (API already supports them).

### U5 — Page-level improvements — 40–70 h
- Services: filter by sector, card grid, detail page with "Who it is for / Steps / Documents needed / Contact" and a request button (request tracking itself waits on doc 32).
- News: list with category and date filters, image-optional cards, readable article width (~70 characters), share and related items.
- Downloads: a table with title, type, year, size, format and a search box; PDF size shown before download.
- Gallery: albums, captions, lazy loading, keyboard-operable viewer.
- Contact: map or address block, working hours, and the existing form; remove the dead "direct access" button (`Contact.tsx:131-140` in the original audit; re-check current code).
- Search page and open-data page (already built) get the same tokens.

### U6 — Imagery and visual identity — 16–30 h (plus photography effort outside engineering)
- Replace stock/Unsplash imagery with institution photographs (laboratories, plant visits, staff, products). Use the material in `Haftamu Feedback/` if the institution approves.
- Responsive images (`srcset`, WebP/AVIF), fixed aspect ratios to prevent layout shift.
- Simple, consistent icon set (one library, one stroke weight).

### U7 — Accessibility and motion — 12–20 h
- Remove autoplay motion by default; carousel with pause control if kept; respect reduced motion.
- Visible focus rings from the `focus` token; skip link (exists) on every layout.
- Run keyboard and screen-reader checks (NVDA) on the redesigned pages; re-run axe in Amharic and English.

### U8 — Administrator interface — 20–30 h
- Plain-language labels in both languages, left sidebar by task (Content, Media, Messages, Users, Security), preview before publish, status badges (already built), consistent forms.

## 4. Suggested sequence
1. U1 tokens and type (everything else depends on it).
2. U4 shared components, then U2 navigation and footer.
3. U3 home, then U5 pages one by one (Services, News, Downloads, Gallery, Contact).
4. U6 imagery as the institution supplies photographs.
5. U7 checks after each page; U8 last.

Total: about 180–290 developer-hours (uncertain; depends on how much new content the institution provides and on doc 32 answers). Each step can be shipped separately with a visual check in Amharic and English at 360 px, 768 px and 1280 px.

## 5. Risks and controls
- Visual changes can break layout in Amharic: screenshot both languages for every page before merge.
- Redesign must not change URLs or SEO metadata: keep the Stage 4 SEO tests in the suite.
- Scope creep: one page per change; stakeholder sign-off on the home page wireframe before U3 coding.
- Measuring success: Lighthouse performance and accessibility scores, axe violations, and a short usability test with 5–8 stakeholders (doc 06).

## 6. Decisions (recorded 2026-12-17)
1. Headings: one sans-serif family for English and Amharic; Playfair Display is retired.
2. Hero: keep the carousel, but no autoplay by default, with a visible pause/next control and reduced-motion support; the first slide loads statically.
3. Home sections kept: Strategy, Ethiopia Tamrit, R&D works, Partners and feedback. U3 therefore keeps them but shortens each and orders them by priority; none move to separate pages.
4. Menu: approved, including "Research and Publications", shown once its content exists.
5. Open: can real photographs be supplied, and who approves them? (Needed for U6.)
