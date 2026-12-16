# 19 - Technical Scorecard

Scores are professional judgments from the evidence in docs 01-18, not measurements, and do not prove security or regulatory compliance. Scale: 0-20 Critical, 21-40 Poor, 41-60 Needs substantial improvement, 61-80 Good with weaknesses, 81-100 Mature. Confidence: H/M/L.

| Category | Now | Target (Scenario B) | Conf. | Evidence / key deficiencies |
|---|---|---|---|---|
| Architecture | 40 | 70 | M | SPA + monolith is appropriate, but no layering in the backend (F-015), mixed concerns, no environments |
| Technology stack | 62 | 75 | M | Current frameworks; vulnerable transitive deps (F-012); Node EOL risk |
| Code quality | 42 | 70 | M | tsc clean, 63 lint errors, large components, duplication |
| Maintainability | 38 | 70 | M | No docs/tests/git, artifacts in tree, legacy naming |
| Scalability | 35 | 60 | L | Base64 in DB, no pagination/caching; real load unknown |
| Frontend engineering | 52 | 75 | M | Lazy routes, error boundary; weak forms/states/components reuse |
| UI/UX design | 50 | 75 | L | Not user-tested; visual polish present, but jargon, tiny type, dead CTAs |
| Backend engineering | 35 | 70 | H | Single file, no validation, leaky errors, broken user module |
| Database architecture | 38 | 65 | M | Reasonable tables and utf8mb4; blobs, string dates, no FKs/indexes |
| Application security | 25 | 70 | M | Parameterized SQL and bcrypt, but F-001/002/003/005/012; no MFA/audit |
| Performance | Not assessed | 70 | - | No measurements; static indicators mixed (doc 10) |
| Accessibility | 33 | 75 | L-M | Code-level gaps (doc 11); no scan or AT test yet |
| Multilingual support | 60 | 80 | M | Full key parity, AM/EN content columns; no URL/persistence/fonts self-host |
| SEO | 22 | 70 | H | No robots/sitemap/meta/SSR (F-021) |
| Administrative functionality | 42 | 72 | M | Broad coverage of content types; no workflow/media/audit/working user module |
| Testing | 12 | 65 | H | 6 tests, 4 fail, no backend tests |
| Deployment | 20 | 70 | L | Manual zip deploys, no CI/CD; Plesk details unverified |
| Monitoring | Not assessed (no evidence in source; likely <15) | 60 | L | Plesk-level tools unknown |
| Documentation | 8 | 65 | H | Template README only |
| Institutional functionality | 35 | 60 | M | Informational site; contact form dead; no services/publications |

Mean of assessed categories now: about 37 ("Poor"). Target after Scenario B: about 70.
