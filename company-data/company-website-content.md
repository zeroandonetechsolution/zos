# Website Content & Architecture — ZERO & ONE

## Purpose

This file records how the public website content is organised and governed after the audit. It is an internal reference for future content edits.

## Public routes and content ownership

| Route | Purpose | Primary content source |
| --- | --- | --- |
| `/` | Homepage: positioning, six technology domains, five pillars, featured product direction, planned directions, research notes, insights, newsroom, closing CTA | `src/app/(frontend)/page.tsx` + `site-content.json` |
| `/about` | Corporate overview and leadership summary | `pages[slug=about]` |
| `/about/our-story` | Origins and ethos narrative | `pages[slug=our-story]` |
| `/about/vision-and-mission` | Vision, mission, and direction disclaimer | `pages[slug=vision-and-mission]` |
| `/about/values` | Five pillars | `pages[slug=values]` |
| `/about/leadership` | Founder-provided leadership profiles and governance notes | `pages[slug=leadership]` + `src/content/leadership.ts` + `src/lib/seo.ts` |
| `/about/company-profile` | Company profile fact sheet | `pages[slug=company-profile]` |
| `/company-profile` | Redirect to `/about/company-profile` | `src/app/(frontend)/company-profile/page.tsx` |
| `/technology` | Six technology domains overview | `technologies` records + page shell |
| `/technology/[slug]` | Domain overview, capabilities, research focus | `technologies` records |
| `/products` | Product directions listing with lifecycle statuses | `products` records + page shell |
| `/products/[slug]` | Product direction dossier, status, features, architecture, disclaimers | `products` records |
| `/research` | Research notes listing with area filter | `research` records + page shell |
| `/research/[slug]` | Technical note detail | `research` records |
| `/insights` | Editorial essays listing and search | `articles` records + page shell |
| `/insights/[slug]` | Editorial essay detail | `articles` records |
| `/newsroom` | Corporate and product dispatches | `news` records + page shell |
| `/newsroom/[slug]` | Dispatch detail | `news` records |
| `/careers` | Careers and speculative enquiry page; confirmed vacancies only | `careers` records (currently drafts, hidden) + page shell |
| `/careers/[slug]` | Career role detail; returns 404 for unpublished roles | `careers` records |
| `/contact` | Contact channels and enquiry form | `siteSettings` + static page copy |
| `/donate` | Voluntary contribution intent and disclosures | static page copy |
| `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy` | Legal/compliance policies | `pages` records + fallbacks |
| `/newsletter` | Ten-page “The Zero & One Gazette” demo newsletter; `noindex, nofollow`; PDF + print stack | `src/content/newsletter.ts`, `src/components/newsletter/*` |
| `/sitemap.xml` | Canonical sitemap (excludes private, redirect, careers drafts, newsletter) | `src/app/sitemap.xml/route.ts` |
| `/robots.txt` | Crawl rules and sitemap reference | `src/app/robots.txt/route.ts` |
| `/zos/*`, `/control-center` | Internal ZOS Studio / control routes, private and `noindex, nofollow` | Application routes |
| `/admin`, `/cms-studio` | Legacy CMS routes retired / 404 | Removed from public use |

## Content repository structure

`src/content/site-content.json` is the application-managed public content repository (no CMS runtime). Sections:

- `siteSettings` — legal name, brand/hero/SEO defaults, contact email/phone, social links, identity line.
- `navigation` — footer link groups.
- `pages` — static corporate and legal page content.
- `products` — 3 product-direction records (`miracle-lamp`, `humanity-link`, `planner-monitor`) with lifecycle status, features, architecture layers, and disclaimers.
- `technologies` — 6 domain records with summaries, overview, capabilities, research focus.
- `research` — 2 exploratory technical note records.
- `articles` — 2 editorial insight records.
- `news` — 2 newsroom records (corporate website note and MIRACLE LAMP status note).
- `careers` — 2 draft role records retained but unpublished; `workflow_status: draft`; locations set to “To be confirmed”.
- `categories`, `tags` — taxonomy records.

Additional content modules:

- `src/content/leadership.ts` — founder-provided leadership profiles, portraits, governance notes.
- `src/content/newsletter.ts` — Gazette issue metadata, page index, pillars, technology summaries, research notes, leaders, empty open roles.
- `src/lib/seo.ts` — canonical site URL, company identity, leadership list, JSON-LD builders.
- `src/lib/zos/content.ts` / `src/lib/zos/storage/content.ts` — content mapping and fallback defaults.

## Editorial and SEO rules implemented

- Single company positioning: **Independent Multi-Product Technology Company** across homepage, About, metadata, structured data, footer, header, robots, and newsletter.
- Page titles use brand once (`withBrandTitle` avoids duplicate `| ZERO & ONE`).
- Canonical origin: `https://www.zeroandonetechsolution.com`; apex/local/preview hosts normalised in `src/lib/seo.ts`.
- Open Graph and Twitter titles/descriptions aligned with page metadata.
- Structured data:
  - Organization with description, slogan, contacts, social `sameAs`, `knowsAbout` domains, seven founder-provided member references, and governance notes on employees; no invented address, registration, or awards.
  - Leadership Person entities only on `/about/leadership`; all seven carry founder-provided proposed designations and governance notes; images only for approved portraits.
  - Product pages emit `Product`/`CreativeWork` schema with `developmentStatus`/`creativeWorkStatus` matching In Development / Planned; no offers, prices, or ratings.
  - Research notes use `TechArticle`, not `ScholarlyArticle`; copy labels them exploratory working notes.
  - News uses `NewsArticle`, Insights uses `Article`/editorial schema, Careers emits `JobPosting` only for published roles.
  - Newsletter is excluded from sitemap and marked `noindex, nofollow` via metadata and `X-Robots-Tag`.
- Terminology rules:
  - “Research Notes” (not “Research Publications”) for exploratory notes.
  - “Product Directions” with lifecycle labels; no “Flagship” launch language or “launched” claims.
  - “Careers & speculative enquiries”; no unconfirmed vacancies; draft roles hidden.
  - No “global company” / established international operations claims.
  - “Founder-provided leadership” disclaimers wherever the seven leaders are listed.

## Content workflow

1. Confirm facts with founder and record labels/sources in `company-data/`.
2. Update JSON/content module with only approved wording.
3. Update page metadata / structured data if identity or status changed.
4. Run typecheck, lint, unit tests, build, and relevant E2E tests.
5. Regenerate the Gazette PDF if newsletter content changes.
6. Keep backup snapshots in `backups/` before changing public copy.

## Content gaps still to resolve

See `docs/MISSING_INFORMATION_AND_FOUNDER_QUESTIONS.md`. Until resolved, remain `UNKNOWN` and do not publish: legal registrations/address, founding date, active vacancies, product release dates/pricing, confirmed international activity, approved leader biographies/portraits, donation payment handling, and any third-party claims.
