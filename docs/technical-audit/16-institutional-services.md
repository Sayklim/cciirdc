# 16 - Institutional Functionality and Digital Transformation

None of these are assumed to be approved requirements. Value and demand are hypotheses to validate with CCIIRDC management and stakeholders. Effort in developer-hours (ranges). "Phase" refers to the roadmap stage in doc 22.

## A. Website quality improvements (no new business scope)
Working contact form with email notification and anti-spam; real search; accessibility, SEO, performance; file/media handling; bilingual URLs.

## B. Candidate new functionality
| Feature | Value | Feasibility | Data / privacy | Effort | Ops responsibility | Phase |
|---|---|---|---|---|---|---|
| Working contact + feedback management (assign, reply, status) | High | High | Personal data; retention policy | 24-40h | Front-desk staff | Stage 5 |
| Publications & research project repository (metadata, PDF, authors, year, sector, AM/EN) | High | High | Public documents; rights/licensing review | 60-100h | Research directorate | Stage 5 |
| Laboratory service directory | High | High | Content from labs (docs in `Haftamu Feedback/` look relevant: lab and service descriptions) | 24-40h | Lab managers | Stage 5 |
| Laboratory/technical service request with tracking | High | Medium | Business contact data, uploaded documents; needs workflow, notifications, SLA owner | 120-200h | Service unit; defined procedure | Stage 5-7 |
| Online forms (stakeholder registration, training registration, events) | Medium | High | Personal data | 40-80h | Event/training unit | Stage 5 |
| Training and events calendar | Medium | High | Low | 24-40h | | Stage 5 |
| Advanced bilingual search (publications, news, services) | High | Medium (MySQL FULLTEXT first) | Low | 24-40h | | Stage 4-5 |
| Industry information portals (Chemical, Construction inputs) | Medium-High | Medium | Needs curated data/owners | 80-160h | Sector desks | Stage 7 |
| Industrial statistics dashboards | Medium | Low-Medium (data availability unknown) | Data quality/approval | 80-160h | Statistics owner | Stage 7 |
| Open data downloads (CSV/JSON) | Medium | Medium | Needs data policy | 40-80h | | Stage 7 |
| External integrations (Ministry, standards bodies, e-payment) | Unknown | Depends on partner APIs | Agreements | TBD | | Stage 7 |
| AI-assisted knowledge search/chat over published documents | Medium | Medium; requires reliable content corpus first and Amharic quality evaluation | Must not expose unpublished data; cost per query; hosting constraints | 100-200h | | Stage 7 (P4) |
| AI-assisted content (draft translation, summaries) | Medium | Medium | Human review mandatory | 40-80h | | P4 |
| Workflow automation (notifications, approvals) | Medium | High after CMS workflow | | 40-80h | | Stage 5 |

## Prerequisites before building services
Stable user/role model, server-side uploads, audit log, email delivery, backups and monitoring (Stages 1-4 and 6). Each new data-collecting feature needs a privacy notice, retention period, and a named owner.

## Open questions for management
Which services are actually offered online today? Who answers requests and within what time? What data may be public? Is there a legal/regulatory requirement for government websites in Ethiopia (e.g. data protection, accessibility, hosting location)? (Not verified: confirm with legal counsel.)
