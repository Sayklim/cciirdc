# 40 - Admin screen migration log (U4, second part)

## Done
- **Dialog extended** (`src/components/ui/Dialog.tsx`): sizes, header extras, sticky footer, `closeOnBackdrop`, focus moves to the first form field (falls back to first control). **ConfirmDialog** added for yes/no questions. `LangTabs` (English/Amharic switch with `aria-pressed`) added in `src/components/admin/`.
- **Ten custom modals replaced** (edit + delete in News, Resources, Services, Gallery, Users). Gains: labelled dialog, focus trap, Escape, focus restored on close, body scroll locked, real labels on every field (`TextField`, `TextAreaField`, `SelectField`), 44 px buttons, no data loss from stray backdrop clicks. About 900 lines of one-off styling removed.
- **Plain-language labels** in these forms (for example "Service type" instead of `Operational_Tag`, "Delete file?" instead of "terminate this data record").
- **Edit/Delete icon buttons** in those five managers now have accessible names (`Edit <title>`, `Delete <title>`); before they were unnamed.
- **Amharic typing**: inputs with `lang="am"` use the Ethiopic font.
- Tests: 3 new (focus, backdrop, ConfirmDialog); frontend total 76 passing; lint, typecheck, build clean.

## Verified in the local browser (logged in as a temporary local admin)
News: add dialog opens with labelled fields, new item saved and listed, edit dialog opens, Escape closes, delete confirmation deleted the test item and the three original items remained. Resources, Services, Gallery, Users: add dialog opens, 0 unlabelled fields, delete confirmation opens and Cancel closes it.
A temporary local admin account `u4_check` was created in the LOCAL development database only (not production). Delete it when no longer needed.

## Not done
- **Home, About, Contact, Footer, Feedback managers** (about 115 raw inputs) are not migrated. Most inputs rely on placeholders as labels (no accessible name). This needs per-field label text, so it is a separate task: give each an `AdminField` with a required label.
- Save in the edit dialogs does not validate required fields or show field errors (old behaviour kept).
- Escape closes an edit dialog without a "discard changes?" question.
- Not tested: mobile width of the dialogs, Amharic tab typing, saving edits to existing items, Resources/Services/Gallery/Users save flows (only open/cancel were exercised), the workflow panel inside the dialog for editors, axe in admin.
