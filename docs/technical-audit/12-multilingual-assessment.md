# 12 - Multilingual Assessment (Amharic / English)

## Confirmed
- UI strings: `public/locales/{am,en}/translation.json`, **136 keys each, no missing keys either way** (checked by script). Loaded over HTTP at runtime (`i18n.ts:15-17`), so text appears after an extra request.
- Content: parallel `*_am` columns in DB; many page texts are hardcoded inline with `isAmharic ? ... : ...` ternaries in components (e.g. `Contact.tsx:49-50,205-209`), so some strings live outside translation files.
- Default and fallback language: Amharic (`lng: 'am'`, `fallbackLng: 'am'`). The detector package is installed but unused; selection is not persisted, so each visit/refresh resets to Amharic (F-022).
- URLs are not localized: the same URL serves both languages, so search engines index one language and users cannot share a language-specific link.
- Fonts: Noto Sans Ethiopic is loaded from Google Fonts (`index.css:3`); CSS class `Amharic-font` applied manually. If Google Fonts is blocked or slow, a fallback may render tofu on devices without Ethiopic fonts (Potential; test on older Android).
- Encoding: dump shows `utf8mb4` (correct). Connection charset for `mysql2` is default utf8mb4 in current versions (verify on production).
- `<html lang="en">` is static (F-016/F-023).
- Dates: stored as free text; no Ethiopian calendar support or localized formatting; numbers not localized.
- Search: client-side only on Downloads (title match; `toLowerCase()` irrelevant for Amharic); no cross-language search.
- Content completeness: whether every news/service has `*_am` filled is **Unverified** (needs a DB query on staging data).

## Recommendations
1. Persist language (cookie/localStorage) and detect once; set `document.documentElement.lang`.
2. Add URL prefix `/am/...` and `/en/...` with redirects from existing unprefixed URLs (keep old URLs working) plus `hreflang`, localized titles/meta.
3. Move inline ternary strings into translation files; add a lint/test that keys match across languages.
4. Self-host an Ethiopic font subset; define a fallback stack.
5. CMS: show Amharic and English fields side by side with a "translation missing" indicator and publish rules (e.g. allow publishing with one language, mark the other as fallback).
6. Optionally add Ethiopian calendar display for dates (needs decision).
7. Normalize Amharic search (ignore Ethiopic punctuation/variants) when server-side search is introduced.

Effort: 24-40h (core), +16-24h for search and calendar. Risk: URL changes affect SEO; mitigate with 301 redirects and sitemap.
