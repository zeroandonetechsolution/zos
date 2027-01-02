# Content and CMS Structure

**Date:** 30 December 2026  
**Status:** App-managed static content architecture preserved; legacy admin/CMS studio retired; no schema migration or database removal performed.

---

## 1. Architecture overview

```
src/content/site-content.json      ← single source of public website content (pages, products, technology, research, insights, news, careers, navigation, settings)
src/content/leadership.ts          ← founder-provided leadership profiles, governance notes, portrait references
src/content/newsletter.ts          ← structured content for The Zero & One Gazette demonstration edition

src/lib/site-content.ts            ← public content API re-exporting concrete getters from:
  └── src/lib/zos/content.ts       ← static JSON content reader (filters on workflow_status === "published")
      src/lib/zos/storage/content.ts ← parallel static reader used by storage namespace (kept in sync)

Route files (Next.js App Router)     ← server components call getters and render;
                                       route-level generateMetadata / constants supply SEO;
                                       fallbacks/hero copy live in the route/component files for pages that combine
                                       structured content with editorial UI.
```

### Public content access flow
1. Import JSON via `@/content/site-content.json`.
2. `src/lib/zos/content.ts` exposes typed getters:
   - `getSiteSettings`, `getNavigationByLocation`
   - `getPublishedPageByPath`, `getPublishedPagesForSitemap`
   - `getPublishedProducts`, `getPublishedProductBySlug`
   - `getPublishedTechnologies`, `getPublishedTechnologyBySlug`
   - `getPublishedResearch`, `getPublishedResearchBySlug`
   - `getPublishedArticles`, `getPublishedArticleBySlug`
   - `getPublishedNews`, `getPublishedNewsBySlug`
   - `getPublishedCareers`, `getPublishedCareerBySlug`
   - `searchPublishedContent`
3. `src/lib/site-content.ts` re-exports these as the public API consumers use. `src/lib/zos/storage/content.ts` mirrors the reader for storage callers; keep both in sync if the content shape changes.
4. Publication rule: rows are returned only when `workflow_status === "published"`.

### Known data-semantics caveat
Several legacy records retain `_status: "draft"` while `workflow_status: "published"` (only the Cookie Policy record has `_status: "published"`). Because the app is static-JSON driven, **`workflow_status` is the operative filter**. Do not change one field without deciding how both fields should be migrated; the new hidden careers records set both to `draft`. This inconsistency is recorded for future cleanup in the company repository and audit.

---

## 2. Content model (`src/content/site-content.json`)

Top-level keys:

| Key | Shape / purpose |
| --- | --- |
| `siteSettings` | id/key, `company_name`, `legal_name`, `slogan`, `hero_headline`, `hero_supporting_text`, `closing_headline`, `contact_email`, `contact_phone`, `press_email` (null), `careers_email` (null), `headquarters_label`, `seo_defaults_*` fields, `analytics_umami_id` (null), timestamps, `socialLinks[]` (`platform`, `url`, `label`). |
| `navigation` | Named navigation sets (`location`: header/footer_*), `items[]` with label/href/description/external/children. Header component also maintains primary navigation structure. |
| `pages[]` | Static corporate/legal pages keyed by `route_path`/`slug`: `about`, `company-profile`, `leadership`, `values`, `vision-and-mission`, `our-story`, `privacy-policy`, `terms-and-conditions`, `cookie-policy`. Fields include title, excerpt, `body_markdown`, optional `seo`, `workflow_status`, timestamps. |
| `products[]` | Three product directions: `miracle-lamp`, `humanity-link`, `planner-monitor`. Fields include name, tagline, short/overview/body markdown, `development_status` (`in_development` / `planned`), `release_info`, `features[]`, `layers[]` where applicable, status/workflow fields. |
| `technologies[]` | Six domains: `software`, `artificial-intelligence`, `large-language-models`, `automation`, `fintech`, `research-and-development`. Summary, overview markdown, `research_focus`, `capabilities[]`. |
| `research[]` | Two technical working notes (`constrained-tool-interfaces-auditable-llms`, `epistemic-grounding-decision-intelligence`) with title, research area, abstract, authors[], `body_markdown`, dates/status. Explicit working-note disclaimers. |
| `articles[]` | Two insights/editorial essays with title, excerpt, author, body markdown, category relation, dates/status. |
| `news[]` | Two newsroom records: MIRACLE LAMP development status update and corporate website overview (legacy slug retained). |
| `careers[]` | Two records with `workflow_status: "draft"`, `_status: "draft"`, `location: "To be confirmed"`; hidden from public listings/sitemap. |
| `categories[]`, `tags[]` | Taxonomy metadata for insights/news/search; updated where needed for current labels. |

### Adding/editing content
- Edit `src/content/site-content.json` for routine content changes; edit route/component fallbacks only when the same copy is mirrored there (many pages combine record content with fallback/hero copy).
- Keep `development_status` and `release_info` truthful: `in_development` → “In Development”; `planned` → “Planned”; never use `released`/`beta` without founder verification.
- Products: keep profitability/accuracy/security/infrastructure disclaimers and PROJECT VOICE as a HUMANITY LINK component.
- Careers: publish only after founder confirmation of vacancy, location, type, and application channel; set `workflow_status: "published"` (and align `_status`) only then.
- Research: keep working-note disclaimers unless/until peer-review or publication status is confirmed.
- Leadership is not stored in JSON for rendering; update `src/content/leadership.ts` and mirror any structural metadata in `src/lib/seo.ts` (`LEADERS`) and the leadership page markdown summary. Keep governance notes and proposed-role flags.
- Regenerate the Gazette PDF after any newsletter content/component changes (see §5).

---

## 3. Leadership content (`src/content/leadership.ts`)

`LEADERSHIP_PROFILES[]` fields:
- `slug`, `name`, `role`, `governanceNote`, `initials`, `summary`, `portrait` (`{src, alt}` or `null`), optional `slogan` (`{quote, attribution}`; falls back to the brand motto when omitted). Slogan panels are shown on all viewports with prominent, legible typography (quote `1.2rem` mobile → `1.6rem` desktop; attribution `11px` → `13px`).
- Founder-provided slogans are present for Jegatheeshwar S, Hema Sri M, Thanunadhan K and Mani Bharthi P; Angel Rubi A, Jai Surya S and Sham Prathik T intentionally fall back to the brand motto. Preserve founder-provided quote wording exactly, and wrap long quotes inside the existing content column without changing the portrait plate aspect spacer.
- Mani Bharthi P’s attribution is published with the approved public name spelling `Mani Bharthi P`; the founder-supplied quote wording is unchanged.

Seven profiles match `LEADERS` in `src/lib/seo.ts`, published with founder-provided proposed corporate designations and governance notes:
- Jegatheeshwar S — Founder, Chief Executive Officer & Chairman (portrait supplied)
- Hema Sri M — Co-Founder, Chief Financial Officer & Vice Chairman (portrait supplied)
- Angel Rubi A — Managing Director (portrait supplied)
- Thanunadhan K — Executive Director (portrait supplied)
- Mani Bharthi P — Chief Strategy Officer & Non-Executive Director (portrait supplied)
- Jai Surya S — Chief Technical Officer & Independent Director (typographic plate)
- Sham Prathik T — Chief Operating Officer & Director – Operations (typographic plate)

Portrait guardrails:
- Only authentic founder-supplied portraits in `public/images/leadership/` (`jegatheeshwar.jpg`, `hema-sri.jpg`, `angel-rubi.jpg`, `thanunadhan-k-portrait.jpg`, `mani-bharathi-portrait.jpg`).
- Never generate, substitute, or stock-fill portraits; `portrait: null` renders an initials plate.
- Do not add biographies/qualifications without founder approval.

---

## 4. Newsletter content architecture

- `src/content/newsletter.ts`: issue metadata (`GAZETTE_ISSUE`, 10 pages, PDF href), page rail metadata (`GAZETTE_PAGES[]`), pillars, technology entries, product intent/architecture layers, research content, leadership/colophon copy, and helpers injecting official contact/social/legal settings from `site-content.json` through `GazetteSettings`.
- `src/components/newsletter/`:
  - `GazetteReader.tsx` — client reader: page index, keyboard/arrow/edge handling, 3D page-turn state, reduced-motion fallback, mobile swipe/sticky pager/contents drawer, print stack, PDF link.
  - `GazetteSheet.tsx` — ten page layouts (cover, principles, technology, product desk, research, leadership, manifesto, colophon) using official settings and content constants.
  - `GazetteArt.tsx` — decorative SVG/illustrative elements.
- `src/app/(newsletter)/layout.tsx` + `newsletter/page.tsx` + `gazette.css` — route layout, metadata (`noindex, nofollow, nocache`), page composition, print/page CSS.
- Asset: `public/downloads/the-zero-and-one-gazette-vol1-no01.pdf`.
- `next.config.ts`: `X-Robots-Tag: noindex, nofollow` for `/newsletter` (and private/noindex sources).
- Sitemap/robots exclude `/newsletter`.
- **PDF regeneration:** after changing newsletter text/styles, rebuild, start the production server, and run the Playwright print script against the ten `.gz-sheet` elements to produce a 10-page letter-landscape PDF (last verified 1 January 2027: 792×612 pt, 10 pages, 4,536,329 bytes, current leadership copy confirmed via `pdftotext`).

---

## 5. Routing and retired entrypoints

| Area | Routes | Notes |
| --- | --- | --- |
| Public corporate | `/`, `/about`, `/about/[section]`, `/company-profile` (redirect preserved) | `src/app/(frontend)/` route group; layout carries header/footer/SEO organization data. |
| Corporate detail | `/products`, `/products/[slug]`, `/technology`, `/technology/[slug]`, `/research`, `/research/[slug]`, `/insights`, `/insights/[slug]`, `/newsroom`, `/newsroom/[slug]`, `/careers`, `/careers/[slug]` | `[slug]` routes use `getPublished*BySlug`, return `notFound()` when draft/missing. Careers details 404 for drafts. |
| Conversion/legal | `/contact`, `/donate`, `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy` | Contact form posts to preserved `/api/v1/enquiries`. |
| Newsletter | `/newsletter` (route group `(newsletter)`) | Own minimal layout/stylesheet; noindex/nofollow. |
| SEO utilities | `/robots.txt`, `/sitemap.xml` | Route handlers; canonical origin enforcement. |
| ZOS Studio / internal | `/zos`, `/zos/login`, `/zos/(protected)/*` (account, ai, automation, company, dashboard, infrastructure, integrations, intelligence, products, security, settings) | Authentication, RBAC, Admin/Control Room APIs under `/api/zos/v1/*`, metrics/health, store APIs preserved. Disallowed in robots. |
| Control Center/Room | `/control-center`, `/control-room` | Preserved; unauthenticated redirect to `/zos/login`. |
| Legacy CMS | `/admin`, `/cms-studio` | Retired/404; not entrypoints. |

### Contact/search API preserved
- `src/app/api/v1/enquiries/route.ts`, `src/app/api/v1/search/route.ts`, and all ZOS/store/API route handlers were left in place; only public copy/fallbacks in associated components were updated where needed.

---

## 6. Editing checklist (public changes)

1. Update content in `src/content/site-content.json` (and leadership/newsletter modules if applicable), preserving lifecycle labels and disclaimers.
2. Update route-level fallback copy/metadata if the route hard-codes text that mirrors the content (check page containers for hero/sections).
3. If contact/social/legal settings change, update `siteSettings`; newsletter settings inject automatically from there.
4. If a product changes lifecycle status, update both the JSON record and every mirror (homepage product cards fallback, product page format, newsletter pages, SEO descriptions/JSON-LD where hard-coded).
5. If newsletter content/styles change: rebuild + restart + regenerate PDF + verify with `pdfinfo`/`pdftotext`; re-run `tests/e2e/newsletter.spec.ts`.
6. Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and Playwright E2E against a fresh production build.
7. Keep `company-data/` labels and sources aligned with any newly confirmed facts; remove `UNKNOWN` only when evidence is recorded.

---

## 7. Tooling/config changes related to backups

- `backups/2026-12-30-pre-audit/` contains a 76-file pre-audit snapshot of content/configuration.
- Excluded from TypeScript (`tsconfig.json`), ESLint (`eslint.config.mjs`), and Vitest (`vitest.config.ts`) so snapshot code does not break checks.
- Do not import from `backups/` at runtime; it is a reference snapshot only.
- `.env`/`.env.production` were never opened, printed, or copied into docs/backups.
