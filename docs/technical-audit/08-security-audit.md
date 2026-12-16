# 08 - Security Audit (static, defensive)

Method: source review, local `npm audit`, review of configuration patterns. `.env` was inspected for key names only; **no secret values are recorded here**. No requests were sent to the live site. No exploit validation was performed. CVSS scores are provisional estimates (CVSS v3.1) and require environment facts to finalize.

## Vulnerability register
| ID | Title | Sev | CVSS (est.) | Location | Evidence | Impact | Conf. | Class | Remediation | Verify | Effort |
|---|---|---|---|---|---|---|---|---|---|---|---|
| F-001 | Hardcoded fallback JWT secret | High (Critical if unset in prod) | 9.1 if unset | `server/index.js:31` | `process.env.JWT_SECRET \|\| '<literal>'` | Forged admin tokens, full CMS takeover | High (code) / Unknown (prod) | CWE-798, A02 | Fail startup if unset; rotate secret; invalidate sessions | Check prod env; unit test that app refuses to boot without secret | 1-2h |
| F-002 | Plaintext admin password in repo and logged | High | 7.5 | `server/set_admin_password.js:5,13`; `schema.sql:93` | Literal credential in code; `console.log` prints it | Credential reuse if still valid | High | CWE-798/532 | Change admin password now; delete script after approval; remove comment | Login test with old value fails | 1h |
| F-003/F-028 | Sensitive files in project tree (`.env`, SQL dumps incl. admin hash, zips); `.gitignore` lacks `.env`/dumps | High (Potential exposure) | 7.5 if web-reachable | project root, `server/` | File listing | DB credentials, user hash, content | High (presence) / Unknown (reachability) | CWE-538, A05 | Keep outside document root; extend `.gitignore`; authorized read-only check of live URLs | Authorized HTTP HEAD checks for `/.env`, `/server.zip` etc. | 2-4h |
| F-005 | No brute-force protection | High | 7.3 | `index.js:59` | No limiter/lockout | Admin password guessing; feedback spam | High | CWE-307, A07 | Rate limit + lockout + CAPTCHA alternative (honeypot) on public forms | Test | 4-6h |
| F-012 | Vulnerable dependencies (server: 1 critical `proxy-addr`, 5 high; frontend: 2 high) | High | varies | `package-lock.json` | `npm audit` | Depends on reachability | Medium (reachability unassessed) | A06, CWE-1104 | `npm audit fix` in staging, rerun tests; pin versions; Dependabot-style updates | Re-run audit, smoke tests | 4-8h |
| F-009 | Broken user-management design; editors can overwrite `users_list` | High | 6.5 | `userService.ts`, `index.js:355` | See doc 07 | Integrity of user directory; inability to provision users | High | A01/A04 | Proper users API | API tests | 10-16h |
| F-004 | Permissive CORS, no security headers/CSP, no HSTS (Plesk may add some: Unverified) | Medium | 5.3 | `index.js:12` | `cors()` default | Cross-origin API use, clickjacking, MIME sniffing | High | A05 | Allow-list origin; `helmet`; CSP tuned for Google Fonts (or self-host) | securityheaders-style check on staging | 4-8h |
| F-006 | Verbose error disclosure | Medium | 5.3 | `index.js:92,121-128` | Returns `sqlState`, `errno` | Recon aid | High | CWE-209 | Generic errors | Test | 4h |
| F-007 | Missing validation, 50MB body, client IDs | Medium | 5.3-6.5 | `index.js:13` | | Memory exhaustion, bad data, ID collisions | High | CWE-20/400 | See doc 07 | Fuzz tests on staging | 12-16h |
| F-008 | JWT in `localStorage`; no revocation; role in token | Medium | 5.4 | `userService.ts:55` | | Token theft via any XSS persists 8h | High | CWE-922, A07 | HttpOnly SameSite cookie + CSRF token, or short-lived tokens; CSP | Test | 12-20h |
| F-027 | Public content endpoint deny-list | Low | 3.7 | `index.js:328` | | Future leakage | High | A01 | Allow-list | | 2h |
| (new) No MFA for admin, no password policy or complexity check, bcrypt cost 10 | Medium | n/a | `index.js:105` | `genSalt(10)`, no policy | Weak passwords accepted | High | A07 | Min length 12, breached-list check optional, TOTP MFA for admins | | 12-20h |
| (new) No audit log of admin actions | Medium | n/a | whole API | none | No traceability | High | A09 | `audit_log` table | | 8-12h |
| (new) No file upload endpoint; uploads are client-side base64 with only `file.type` check, no server verification of content type or size beyond 50MB body | Medium | n/a | `ImageUpload.tsx`, `FileUpload.tsx` | | Arbitrary data in DB; SVG/HTML payloads could be stored as image data URLs | Medium | CWE-434 | Server-side upload with magic-byte check, allow-list, size cap, random names, serve from non-executable dir | | 16-24h |
| (new) External hotlinked images/fonts (Unsplash, Google Fonts, ui-avatars sends admin username in URL) | Low | n/a | `Admin.tsx:206` | | Username leaked to third party; availability dependency | High | A05, privacy | Self-host assets; local initials avatar | | 3-4h |

## Checked and not found (static)
- SQL injection: queries are parameterized. SSRF/command injection/path traversal/deserialization: no relevant code found in `index.js`. Open redirect: none found. XSS: no `dangerouslySetInnerHTML`/`innerHTML` in `src` (React escapes by default); rich/HTML content rendering in News detail should still be reviewed in the implementation phase (Potential, not yet traced).
- CSRF: not applicable while auth is a Bearer header; becomes relevant if cookies are adopted (F-008).

## Immediate actions for the institution (no code change by me)
1. Confirm `JWT_SECRET` is set to a strong, unique value on Plesk; rotate it (this logs everyone out).
2. Change the admin password if it matches the script/comment value.
3. Ask the host admin whether `.env`, dumps and zips exist under any web-served directory.
4. Restrict MySQL to localhost/allowed IPs and use a least-privilege DB user.
