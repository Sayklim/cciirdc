# 13 - SEO and Discoverability Audit

Based on source and built output only; live indexing status, Search Console data and existing backlinks are **Unverified**.

| ID | Finding | Evidence |
|---|---|---|
| F-021 | No `robots.txt`, no `sitemap.xml` | `public/`, `server/dist` listing |
| F-021 | One static `<title>` for the whole site; no meta description, canonical, Open Graph, Twitter, or JSON-LD | `index.html` |
| F-021 | Client-side rendering: crawlers that do not run JS see an empty `<div id="root">`. Google can render JS but slower and less reliably | `index.html:14` |
| F-016 | Favicon `link` points to `/logo.jpg`, but the file is `public/logo.png` (404) | `index.html:15` |
| F-022 | Language not in URL, so no hreflang possible today | |
| (new) Unknown routes return 200 with the SPA shell (soft 404) because the catch-all serves `index.html` and the router has no `*` route | `index.js:402-417`, `App.tsx` |
| (new) Detail URLs use DB IDs (`/news/:id`, `/services/:id`); IDs such as `CCIIRDC-ESTABLISHED-2026` are readable, others may be numeric or timestamps | `migrate.js` seed |
| (new) Documents (downloads) are linked by `url` field; whether they are PDFs with titles/metadata is unknown | |
| (new) Heading hierarchy, image alt text and internal links not yet sampled across pages | to do |

## Strategy (appropriate for a government R&D institution)
1. **Foundations (quick wins, 8-12h):** `robots.txt`, `sitemap.xml` (generated from DB for news/services), fix favicon, per-route `<title>`/description using a head manager, Open Graph image, canonical, `lang`.
2. **Prerender public routes** (home, about, services list/detail, news list/detail, contact) at build or on demand with a cache so crawlers and social previews get real HTML. Preferred over migrating frameworks. (24-40h)
3. **Structured data:** `Organization`/`GovernmentOrganization`, `BreadcrumbList`, `NewsArticle`, later `ScholarlyArticle`/`Dataset` for publications.
4. **Bilingual:** `/am` and `/en` paths + hreflang + `x-default`.
5. **URL preservation:** keep existing paths; slug-based aliases added with 301 from old ID URLs only if IDs change.
6. **Real 404 and 301 management** table in CMS.
7. **Research discoverability:** publications as indexable pages with citation metadata (Highwire/Dublin Core tags), PDFs with text layer; later submit to Google Scholar if appropriate.
8. Monitoring: Search Console + Bing Webmaster, broken-link check monthly.
