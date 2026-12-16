# 00 - Executive Summary

**Audience:** CCIIRDC management and the development team. Date: 2026-12-16. Basis: review of the source code, local checks (type check, lint, tests, dependency audit). The live website and the Plesk server were not touched or inspected.

## In plain language
The website is a reasonable foundation: it uses current, mainstream technology, works in Amharic and English, and has an admin panel so staff can edit content. It does not need to be rebuilt. However, it was built quickly and has weaknesses that matter for a government institution:
- **Security:** a fallback "master key" for admin logins is written into the code, a default admin password appears in files, and database backups and passwords sit next to the website files. Whether these are exposed on the live server must be checked by the hosting administrator. There is no protection against password guessing, and many software components have known vulnerabilities.
- **Reliability and maintenance:** there are no working tests, no version history, and deployment is done by hand with copies of folders. If something breaks or the developer is unavailable, recovery is slow.
- **Functionality:** the Contact form on the site does not send anything. Adding new admin users in the panel does not work correctly. Images are stored inside the database, which will slow the site as content grows.
- **Reach:** search engines and social media see very little of the site (no sitemap, no page descriptions), the language is not remembered or visible in web addresses, and accessibility for people with disabilities needs work.

## Scorecard (provisional)
Average of assessed areas about 37/100 ("Poor"); security about 25, testing about 12, documentation about 8, SEO about 22. Performance and monitoring could not be assessed. Details: `19-technical-scorecard.md`.

## What we recommend
**Scenario B, incremental modernization** (about 520-860 developer-hours), starting with a short, urgent security stage (about 120-200 hours including quick wins) and followed by testing, a safer deployment process, accessibility and SEO fixes, a better media and publishing workflow, and later optional new services (publications, laboratory services, service requests). Details: `26-final-recommendations.md`, `22-improvement-roadmap.md`.

## Decisions needed from management
Approve a scenario; authorize read-only checks of the live site; provide hosting information; assign an owner for content, privacy and service processes; reset the admin password and server secret immediately.

## Key facts and confidence
Confirmed from code: items marked "C" in `findings-register.md`. Unknown until checked: production configuration, live exposure, real traffic, content completeness. Nothing here proves the site is or is not compromised.

Document map: README -> 01 discovery, 02 architecture, 03-18 audits, 19 scorecard, 20 gaps, 21 target architecture, 22 roadmap, 23 backlog (CSV), 24 risks (CSV), 25 deployment/rollback, 26 recommendations.
