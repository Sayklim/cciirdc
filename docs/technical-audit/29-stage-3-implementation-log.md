# 29 - Stage 3 Implementation Log (local only)

Date: 2026-12-16. Tasks T-022 to T-027 and part of T-028. Nothing deployed.

## Accessibility scan (measured with axe-core 4.14.1, WCAG 2.2 A/AA + best-practice rules, local build, Amharic default, local database with fallback content)
| Page | Before | After |
|---|---|---|
| Home | button-name x10 (critical), heading-order | **0** |
| About | 0 | 0 |
| Services | color-contrast x4, select-name (critical) | **0** |
| News | empty-heading | **0** |
| Gallery | (not scanned before) | heading-order fixed in source after the last scan (re-scan pending) |
| Downloads | (not scanned before) | contrast issue fixed in source after the last scan (re-scan pending) |
| Contact | color-contrast x5, heading-order | **0** |
| Login | region x8 | **0** |
"Incomplete" results remain: axe could not decide contrast for roughly 33-44 text items per page (gradients, overlays, animation), so **manual contrast and screen-reader testing is still required.** English was scanned for the home page only. Automated tools find only part of the WCAG issues.

## Changes
| Task | What was done |
|---|---|
| T-023 | `index.html`: working favicon (`logo.png`), `lang="am"`, description, theme colour, Open Graph tags, `noscript` text. Per-route titles and descriptions (translated), a real 404 page, `html lang` follows the language |
| T-027 | Language choice is remembered (`cciirdc_lang` in localStorage); first visit still defaults to Amharic |
| T-024 | Fonts are self-hosted (DM Sans, Playfair Display, Noto Sans Ethiopic, DM Mono via npm packages, subset files, no third-party requests); Google Fonts removed from CSS, HTML and the CSP. All 24 Unsplash hotlinks and the avatar service in code replaced by local images (WebP 57-75 KB instead of PNG 670-770 KB; PNG originals kept because stored content may reference them). Measured on the home page: 0 external requests |
| T-022 | UI kit in `src/components/ui`: `Button`, `TextField/TextAreaField/SelectField` (label, hint, error wired for assistive tech), `Alert`, `Dialog` (focus trap, Escape, focus restore), `SkipLink`; global focus ring; reduced-motion support (CSS and framer-motion); `pickLang` helper falls back to English when an Amharic text is missing (81 places) |
| T-025 | **Contact form now works**: `POST /api/contact` (validated, rate limited, hidden honeypot), table `contact_messages`, staff inbox in the admin panel (Messages: open, mark read/answered, delete for admins). The Services inquiry form uses the same pipeline (F-029). Includes first migration runner (`server/migrations`) |
| T-026 | Skip link, `main` landmark, labelled icon buttons, `aria-expanded/current`, pausable hero slideshow, labelled slideshow/rating controls, 44px targets on new controls, text below 12px raised to 12px on public pages, low-contrast text colours darkened on light pages, heading levels fixed, login form rebuilt with real labels |
| T-028 (partial) | Jargon removed from the error page, loader and login ("Initiate Protocol", "SECURITY_KEY", "SECURE_LAYER_ALPHA"). The wider information-architecture and visual redesign was **not** done: it needs stakeholder review |

## Tests
Frontend 30 tests (was 19) and API 31 tests (was 28) pass; `tsc` and ESLint are clean. New tests cover the UI kit, form validation and submission, dialog focus behavior and the contact API.

## Verified in a browser (local)
Empty-form validation moves focus to the first invalid field; a valid submission shows the confirmation and appears in the admin inbox; opening a message marks it read, the dialog traps focus and Escape restores it; language choice survives navigation; mobile menu opens with no horizontal overflow; Amharic text renders with the self-hosted font.

## Needs your review or action
1. **Amharic wording I wrote** (please have a native speaker confirm): `form.*` (validation and confirmation messages), `a11y.*`, `notFound.*`, loader/error text, slideshow/rating/arrow labels.
2. **Deployment:** on first start the server creates `schema_migrations` and `contact_messages`. The database user needs CREATE TABLE permission; otherwise run `server/migrations/001_contact_messages.sql` manually. New tables use `ENGINE=InnoDB`. (The local WAMP server defaults to MyISAM, which has no transactions; the production dump used InnoDB.)
3. **Email notification** for new messages is not built: it needs SMTP details. Until then staff must check the Messages inbox.
4. Stored content (news, services, gallery) may still reference Unsplash images, which the CSP still allows (`img-src https:`).
5. Admin screens still use older markup (small labels, custom modals); migrating them to the UI kit is a later step. `server/seed_*.js` still contain Unsplash URLs.

## Not done in Stage 3
Screen-reader and keyboard walkthrough by a person; contrast measurement of all "incomplete" items; PDF accessibility; the wider UX/IA redesign; migrating admin modals to `Dialog`.
