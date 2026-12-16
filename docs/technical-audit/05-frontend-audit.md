# 05 - Frontend Audit

Scope: code review plus built-bundle sizes. **Not done yet:** running Lighthouse/axe, browser matrix testing, visual review of live pages. Screenshots exist in the repo but have not been analyzed in detail.

## Confirmed observations
| Area | Observation | Evidence |
|---|---|---|
| Routing | Client-side, lazy pages, no 404 route (unknown paths render an empty layout) | `App.tsx:102-122` |
| Layout | Root `dir="ltr"`, `lang` follows i18n | `App.tsx:48` |
| Forms | Contact form non-functional (F-020); labels not associated (F-023); no validation messages or loading/success state | `Contact.tsx:160-200` |
| Feedback form | Has submit error state; rating-only quick path stores placeholder name | `FeedbackSection.tsx:38-56` |
| Loading states | Page loader and skeletons exist (`Skeleton.tsx`); empty and error states not systematic. `newsService` swallows errors and returns `[]`, so an outage looks like "no news" | `newsService.ts:55-66` |
| Slow networks | No fetch timeout/retry; Google Fonts blocking CSS import (`index.css:3`) and `<link>` duplicates it in `index.html`; 3 PNG images of 680-830KB in `public/images` | F-017, F-016 |
| Images | Admin uploads become base64 data URLs, so every image ships in JSON (F-011); only 3 `loading="lazy"` uses; no `width/height` found in sample, so layout shift is likely (Potential) | `ImageUpload.tsx:39-45` |
| Navigation | Mobile menu works but toggle buttons lack accessible names and state (F-023); language toggle shows target language only as `EN`/`አማ` text on desktop and icon-only on mobile | `Navbar.tsx:165-204` |
| Components | Many one-off styled blocks with heavy utility strings; repeated `cn` helper; very large admin components | doc 04 |
| Typography | Text at 8-10px with wide letter spacing used for labels (readability and WCAG 1.4.4 risk) | `Navbar.tsx:124`, `ImageUpload.tsx:126` |
| Dark/other | Login/Access Denied use a dark theme unlike the public site (inconsistent visual language) | `ProtectedRoute.tsx`, `Login.tsx` |
| Copy | Technical jargon in UI (e.g. "Synchronizing Scientific Data", "Security Key", "Research_Node") rather than plain institutional language | `App.tsx:36`, `Contact.tsx:209` |
| Console/prod | Uses `alert()` for upload errors in admin | `ImageUpload.tsx:29,35` |

## Recommended component system (reuse, do not rewrite pages)
Create `shared/ui`: `Button`, `Field` (label+input+error+hint with correct ARIA), `Card`, `DataTable` (sortable, accessible), `Modal/Dialog` (focus trap), `Alert`, `Pagination`, `SearchBox`, `Skeleton`, `EmptyState`, `ErrorState`, `Toast` wrapper, `LanguageSwitcher`, `BilingualField` for admin. Build them incrementally, replacing duplicates page by page.

## Estimated effort
Design tokens + 10 core components: 40-60h. Page migration: 60-100h. Accessibility remediation: 30-50h (can overlap).
