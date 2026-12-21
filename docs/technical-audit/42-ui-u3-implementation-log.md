# U3 — Home page (implementation log)

Date: 2026-12-21. Scope: the home page only. Section order, content API, URLs unchanged. Stakeholders still need to approve the layout (doc 37 section 5 asks for sign-off on the home wireframe before U3 coding; the user asked to start, so this is a first, conservative pass).

## What changed
- **Hero (`HeroCarousel.tsx`)**
  - Carousel kept (decision in doc 37), but it **does not advance on its own**; the visitor presses Play or picks a slide. Pause/Play button existed already.
  - Removed: three looping glowing orbs, the dot grid, the pulsing badge dot, the "Scroll" cue, text zoom/slide animations, the 80 px headline and `min-h-screen`.
  - Two real links (previously buttons inside links): "Explore Our Work" → services, "Contact" → contact page. Pillars are a list (2 columns on phones).
  - Height: 640 px on desktop; 622 px on a 360 px phone in Amharic.
- **Sections**: vertical padding reduced from 112–128 px to 64–80 px; pulsing dots removed.
- **Removed hard-coded claims**: two floating cards ("2030 — National Goal" in Strategy, "Industry Growth / Production Hub" in Ethiopia Tamrit) were fixed text, not CMS content, and looped up and down. Removed because they could not be verified and distract; the institution can supply real figures later.
- **Partners**: the six-times-repeated auto-scrolling logo strip is now one still, wrapped row (names 14 px, no hover jump).
- **Tests**: `HeroCarousel.test.tsx` now 5 tests (added: no autoplay until Play is pressed; two calls to action with correct localized links).

## Checks run
- ESLint, TypeScript clean; 13 files / 82 tests pass; build OK.
- Browser (local): 1280 px English — 0 looping animations running, 0 text under 12 px in `main`, hero 640 px; 360 px English and Amharic — no horizontal scroll, hero fits one screen.

## Not done / not verified
- Not done from the U3 proposal: sector cards, featured-service cards, upcoming events, key-facts strip, merged contact block. They need content or decisions (doc 32) and stakeholder sign-off on a wireframe.
- Not measured: LCP/Lighthouse after the change (target ≤ 2.5 s); the earlier local baseline was 3.7–5.1 s. I did not re-run it, so no improvement is claimed. The hero still loads a large background image.
- Page length was not compared before/after (not measured earlier).
- Not checked: tablet width, the Strategy/Tamrit/R&D/Feedback sections section by section at 360 px, screen reader.
- Placeholder partner names ("New Partner") in the local database come from content, not code.
- The Amharic hero button text "ያግኙን" reuses the nav label; wording is mine and should be reviewed.
