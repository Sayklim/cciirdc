# 11 - Accessibility Audit (WCAG 2.2 AA)

**Status:** code review only. No automated scan (axe/Lighthouse), no screen-reader or keyboard session has been run yet. Findings below are Confirmed in code but their user impact is Potential until tested.

| Criterion | Finding | Evidence |
|---|---|---|
| 1.3.1 Info and relationships / 3.3.2 Labels | Form `<label>` elements have no `htmlFor` and inputs have no `id` (Contact, Login); placeholders carry meaning | `Contact.tsx:163-185`, `Login.tsx:71-89` (F-023) |
| 4.1.2 Name, role, value | Icon-only buttons (language, menu toggle, image clear) lack accessible names; menu toggle lacks `aria-expanded`/`aria-controls`; upload drop-zone is a clickable `div` (not keyboard operable) | `Navbar.tsx:188-204`, `ImageUpload.tsx:70-91` |
| 1.1.1 Non-text content | Navbar logo `alt="Logo"` (should state organization name); 29 `alt/aria` hits in total; uploaded images have no alt-text field in CMS (to verify per manager) | `Navbar.tsx:77` |
| 1.4.3 / 1.4.11 Contrast | Light-gray text (`text-slate-400` at 8-10px), amber on white, white-on-emerald-600 gradients likely fail in places | Needs measurement with a contrast tool |
| 1.4.4 / 1.4.10 Resize and reflow | Many fixed tiny sizes (8-10px) | `Navbar.tsx:124` |
| 2.4.1 Bypass blocks | No skip link | `App.tsx` |
| 2.4.7 / 2.4.11 Focus visible/not obscured | Fixed header (height up to 96px) may obscure focus targets; focus styles rely on Tailwind defaults on some elements, `outline-none` on inputs with ring replacement | `Contact.tsx:166` |
| 2.2.2 Pause/stop/hide | Auto-rotating hero carousel and infinite animations (`animate-pulse`, loader) | `HeroCarousel.tsx`, `App.tsx:30-38` |
| 2.3.3 / reduced motion | No `prefers-reduced-motion` handling found (framer-motion used throughout) | grep of `src` |
| 3.1.1 / 3.1.2 Language | `<html lang="en">` is static while default UI language is Amharic; the language-of-parts attribute for mixed text is missing; `lang` is set on a wrapper div only | `index.html:2`, `App.tsx:48` |
| 4.1.3 Status messages | Toasts: react-hot-toast provides `role=status` by default (verify); form errors not tied to fields | |
| 2.5.8 Target size | Small icon buttons (p-2.5 around 16px icons) around 36px; acceptable but verify | `Navbar.tsx:188` |
| Document/PDF accessibility | Downloads list unknown file types; no check for tagged PDFs/alt text | Unverified |
| Tables | Downloads table has `<thead>`/`<th>`, but no `scope` or caption (verify) | `Downloads.tsx:113-120` |
| Dialogs | `CommandPalette` and admin modals: focus trap/ESC behavior not verified | |

## Plan
1. Automated: axe-core via Playwright on all public routes in both languages; Lighthouse accessibility.
2. Manual: keyboard-only walkthrough, NVDA/Windows (and TalkBack on Android) on Home, Services, News, Contact; zoom to 200%/400%; high contrast mode.
3. Fix with the shared `Field`/`Button`/`Dialog` components (doc 05). Effort: 30-50h for fixes, 12-16h for testing.
4. Publish an accessibility statement and a feedback channel (can reuse the feedback form).
