# 17 - Testing Strategy and Regression Checklist

## Current state (measured 2026-12-16, local)
| Type | Exists? | Result |
|---|---|---|
| Unit (frontend) | 2 files (`HeroCarousel.test.tsx`, `newsService.test.ts`), 6 tests | 2 pass, **4 fail** with `ECONNREFUSED 127.0.0.1:5000`: they call the real API, so they pass only with the backend running. They do not write data (read calls), but a backend pointed at production would be read by them: do not run against production |
| Backend/API/auth/authz/DB | None (`server/package.json` test script is a placeholder) | |
| E2E, accessibility, performance, visual, security regression, smoke | None | |
| Static analysis | ESLint (63 errors), `tsc` passes | |

## Recommended strategy (pragmatic)
1. **Contract/API tests (supertest + test MySQL in CI/Docker or a throwaway DB)** for every endpoint: auth, role matrix, validation errors, 404s. This is the safety net before refactoring (24-40h).
2. **Frontend unit tests** with mocked `fetch`/MSW for services and key components (Field, Navbar, forms) (16-24h).
3. **E2E (Playwright)** for critical flows in both languages: browse pages, switch language, read news, download a document, submit feedback/contact, login, create/edit/delete news, logout; plus axe checks (24-40h).
4. **Security regression:** tests for auth bypass, role escalation, rate limiting, headers, upload rejection; `npm audit` and secret scanning (gitleaks) in CI.
5. **Performance:** Lighthouse CI budget on staging.
6. **Deployment smoke test:** `/api/health`, home page 200, one API read, login on staging.

## Regression checklist (manual until automated)
- [ ] Every public URL (`/`, `/about`, `/services`, `/services/:id`, `/news`, `/news/:id`, `/gallery`, `/downloads`, `/contact`) loads in AM and EN; deep link refresh works.
- [ ] Language toggle works; text direction and fonts render (Amharic glyphs on Chrome/Android, Safari/iOS, Firefox, Windows).
- [ ] News/services/gallery/resources lists show the same item counts as before the change.
- [ ] Download links open the right files; sizes and types match.
- [ ] Feedback/contact submission stored (and emailed once implemented).
- [ ] Admin: login, wrong password message, logout, session expiry; each manager can create/edit/delete (on staging); roles: editor cannot delete, guest cannot write.
- [ ] Footer/brand/home content edited in admin appear on the public site.
- [ ] Mobile layout at 360px and 768px; slow-3G load.
- [ ] Old URLs still resolve (redirects) and sitemap lists current URLs.
- [ ] Backups restore on staging.

Rule: no test may run against production data; use staging with an anonymized copy.
