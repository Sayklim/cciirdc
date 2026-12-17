# 39 - U4 implementation log (shared components)

Step U4 of `37-ui-improvement-proposal.md`, done partly: new components added and adopted on the public list and detail pages. Older admin screens are NOT migrated yet.

## Added (`src/components/ui/`)
`Card`, `Badge` (neutral/success/warning/danger/info, text always present), `Skeleton` + `LoadingRegion` (one screen-reader "loading" message, placeholders hidden), `EmptyState`, `Pagination` (current page marked `aria-current`, 44 px targets, window with gaps), `Table` (caption, `scope="col"`, keyboard-scrollable wrapper, empty slot), `Breadcrumb` (dark and light tone, last item `aria-current="page"`). 12 tests in `src/__tests__/uikit.test.tsx` (frontend total now 73, all passing).
Translations: new `ui` block in `public/locales/{en,am}/translation.json` (loading, breadcrumb, pagination, previous/next/page, home, no-results texts, clear filters, showing). **The Amharic wording is mine and needs native-speaker review.**

## Decision: no new Toast
A notification system already exists (`react-hot-toast`, mounted in `App.tsx`). A second one would split behaviour, so my draft Toast was removed. Standardise on `react-hot-toast`; its accessibility behaviour (live region) has not been audited.

## Adopted in pages
- **News:** pagination (9 per page, resets on search; hidden for one page), skeleton, empty state with "clear filters". The dead "Extended scan" button (it did nothing) was removed.
- **Services, Gallery, Downloads:** skeletons; Gallery and Downloads empty states (Gallery empty state only after data loads).
- **News detail, Service detail:** breadcrumb (Home > section > title) replaces the "back" link/button, placed in its own bar above the hero so long titles cannot cover it.

## Verified
Lint, typecheck, 73 frontend tests pass; production build succeeds. In the browser: breadcrumbs render correctly on a news article and a service (desktop), news list shows no pagination with the local data (3 items, by design).

## Not done / limits
- Pagination was not seen with more than one page in the browser (only unit tests); local data has 3 news items.
- Table component is not yet used: the Downloads table keeps its old markup (needs a design decision on its columns).
- Admin screens, About, Contact, Home, Footer and the user form still use old markup and custom modals.
- Not checked: mobile view of the new components, axe re-scan, Amharic breadcrumb on detail pages.
- Local content has Amharic-only titles, so English pages show Amharic text; that is a data issue, not a component one.
