# 06 - UI/UX and Visual Design Assessment

Limitations: based on the code and the page set (Home, About, Services, Service detail, News, News detail, Gallery, Downloads, Contact, Login, Admin). Screenshots in the repo were not reviewed pixel by pixel, and no user research exists. Treat as hypotheses to validate with the institution's users.

## Current state (from code)
- Palette: emerald/teal with amber accents, slate neutrals. Tailwind config carries an unused blue palette (`meirdc-blue`), so the brand tokens are inconsistent.
- Typography: DM Sans, Playfair Display, DM Mono, Noto Sans Ethiopic; extremely heavy weights (`font-black`), uppercase tracking, 8-11px labels; huge display sizes (up to `text-8xl`).
- Style: rounded 2-3rem cards, blurred gradients, dot-grid backgrounds, many animations.
- IA: 7 top-level pages (Home, About, Services, News, Gallery, Downloads, Contact). No sections for Research/Publications, Laboratories, Sectors (Chemical vs Construction inputs), Partners, Careers/Tenders, or a Search page.
- CTAs: Contact "direct access" button has no action (`Contact.tsx:131-140`).

## Issues by audience need
| Audience | Needs | Gap |
|---|---|---|
| Researchers | Publications, datasets, lab capabilities | No publication or research-project structure; Downloads is a flat list |
| Manufacturers/investors | Services, standards, lab testing, how to engage | Service pages exist but no request form/tracking; contact form dead |
| Officials/partners | Mandate, leadership, reports | About page exists; no annual reports/news archive filtering |
| Public/mobile | Fast, readable Amharic | Large fonts and heavy visuals, small labels, third-party fonts |
| Admins | Simple publishing | Jargon labels, no preview/draft |

## Recommendations
1. **Keep** the emerald brand and logo; define semantic tokens (primary, accent, surface, text, success/warn/danger, focus) with checked contrast (AA).
2. **Reduce** decorative effects (blur blobs, dot grids, long animations); respect `prefers-reduced-motion`.
3. **Type scale:** minimum 14px body, 12px smallest label, normal-case labels; Amharic body line-height >= 1.6; self-host Noto Sans Ethiopic subset (woff2).
4. **Plain-language UI copy** in both languages (replace "Security Key", "Research_Node", etc.).
5. **IA proposal:** Home / About (Mandate, Leadership, Structure) / Sectors (Chemical, Construction inputs) / Research and Publications / Laboratory and Technical Services / News and Events / Resources / Gallery / Contact. Add global search and breadcrumbs. URLs must keep `/about`, `/services`, `/news`, `/gallery`, `/downloads`, `/contact` (redirect if renamed).
6. **Wireframe concepts** (to be detailed in implementation):
   - Home: hero with one message + 2 CTAs; sector cards; featured services; latest news (3); key numbers; partners; footer with contacts.
   - Service detail: summary, who it is for, process steps, required documents, contact/request button.
   - Resources: filter by type/year, search, accessible table, file size and format.
7. **Data visualization:** only after real statistics are available; use accessible charts with table alternatives.

Effort: design system and tokens 24-40h; page redesign 80-140h depending on scope; user testing with 5-8 stakeholders 16-24h.
