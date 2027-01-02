# Modified and Added Files

**Date:** 2 January 2027

**Repository:** `/home/rabbit/Desktop/zos/Updated`

**Branch:** `main` (HEAD `610f024`) — latest changes remain **uncommitted** and **undeployed**.

---

## 1. Modified tracked files (cumulative audit pass)

### Configuration / tooling
- `next.config.ts` — noindex/nofollow headers (including `/newsletter`) and preserved security headers.
- `tsconfig.json` — exclude `backups/`.
- `eslint.config.mjs` — ignore `backups/`.
- `vitest.config.ts` — exclude `backups/`.

### Public routes
- `src/app/(frontend)/page.tsx` — homepage hero/sections copy, product-direction framing, featured product wording, JSON-LD web page.
- `src/app/(frontend)/about/page.tsx` — About hero/summary, leadership/governance note, metadata.
- `src/app/(frontend)/about/[section]/page.tsx` — section routing/metadata for Our Story, Vision & Mission, Values, Leadership, Company Profile.
- `src/app/(frontend)/products/page.tsx` — product directions index, three directions, lifecycle labels, metadata/JSON-LD.
- `src/app/(frontend)/products/[slug]/page.tsx` — product dossier copy/labels/status handling/disclaimers, metadata.
- `src/app/(frontend)/technology/page.tsx` — technology domain framing/metadata.
- `src/app/(frontend)/technology/[slug]/page.tsx` — technology detail copy/metadata.
- `src/app/(frontend)/research/page.tsx` — “Research Notes” rename, working-note framing, metadata.
- `src/app/(frontend)/research/[slug]/page.tsx` — note disclaimers/metadata/`TechArticle` framing.
- `src/app/(frontend)/insights/page.tsx` — link label/metadata updates.
- `src/app/(frontend)/newsroom/page.tsx` — newsroom framing, updated item display, Gazette link, metadata.
- `src/app/(frontend)/newsroom/[slug]/page.tsx` — detail metadata/status framing.
- `src/app/(frontend)/careers/page.tsx` — speculative enquiry copy, hidden drafts, metadata.
- `src/app/(frontend)/careers/[slug]/page.tsx` — unpublished/career detail guard.
- `src/app/(frontend)/contact/page.tsx` — contact channels/positioning/metadata.
- `src/app/(frontend)/donate/page.tsx` — contribution intent/payment status/disclosures/metadata.
- `src/app/(frontend)/privacy-policy/page.tsx` — fallback metadata/description alignment.
- `src/app/(frontend)/terms-and-conditions/page.tsx` — fallback metadata/description alignment.
- `src/app/(frontend)/cookie-policy/page.tsx` — fallback metadata/description alignment.
- `src/app/robots.txt/route.ts` — positioning comment and host/sitemap alignment.

### Components
- `src/components/content/CorporatePageView.tsx` — page rendering copy/fallback updates.
- `src/components/content/LeadershipPageView.tsx` — founder-provided proposed corporate designations fully spelled out, governance notes, approved portraits/typographic plates, no reveal-hidden wrappers; role text set in the Cormorant Garamond display font (bold title case, responsive clamp 1rem–1.65rem; plate role bold and balanced); cards constrained to `max-w-7xl` with compact responsive grid, aligned 3:4 portrait plates, single-line designations at 768px+, and prominent slogan panels visible at every viewport showing founder-provided personal slogans for Jegatheeshwar S, Hema Sri M, Thanunadhan K and Mani Bharthi P with the brand motto fallback for Angel Rubi A, Jai Surya S and Sham Prathik T (enlarged quote and attribution typography plus stronger gold panel contrast and accent bar); the 3:4 spacer inside the portrait plate lets the plate stretch with the content column so image and text stay edge-aligned when slogans increase card height, including the longer Mani Bharthi P quote on narrow viewports.
- `src/components/content/OurStoryPageView.tsx` — story copy/fallback updates.
- `src/components/control-room/CompanyConsole.tsx` — identity/positioning label updates.
- `src/components/home/WatchStoryButton.tsx` — copy/accessibility updates.
- `src/components/layout/SiteHeader.tsx` — brand/positioning/nav copy alignment.
- `src/components/layout/SiteFooter.tsx` — identity/contact/social/legal copy alignment and proposed-designation governance disclaimer.
- `src/components/shell/SiteFooter.tsx` — mirrored shell footer copy alignment and governance disclaimer.
- `src/components/newsletter/GazetteSheet.tsx` — Gazette leadership page uses combined proposed corporate designations and governance disclosure.

### Content and data access
- `src/content/site-content.json` — site settings, pages, three products/directions, six technologies, two research notes, two insights, two news items, hidden career drafts, categories; lifecycle labels and disclaimers.
- `public/images/leadership/` — founder-supplied portrait updates: new `hema-sri.jpg`; refreshed cropped `angel-rubi.jpg` matching the previous head-and-torso framing; clean high-resolution `thanunadhan-k-portrait.jpg`.
- `src/content/leadership.ts` — seven founder-provided profiles with expanded combined proposed corporate designations (including Hema Sri M as Co-Founder, Chief Financial Officer & Vice Chairman), governance notes, approved founder-supplied portraits for five leaders (Hema Sri M added), founder-provided slogan fields for Jegatheeshwar S, Hema Sri M, Thanunadhan K and Mani Bharthi P (brand motto fallback for Angel Rubi A, Jai Surya S and Sham Prathik T), typographic plates only for Jai Surya S and Sham Prathik T.
- `src/content/newsletter.ts` — Gazette leadership entries and summaries aligned with expanded proposed corporate designations and the `Mani Bharthi P` spelling.
- `src/lib/seo.ts` — canonical origin resolution, independent multi-product identity, `LEADERS`, JSON-LD builders (including seven-person ProfilePage `mainEntity`), `knowsAbout`, metadata helpers.
- `src/lib/productAtmosphere.ts` — fixed signed-shift bug with unsigned `>>>` (resolved `/products` 500 with three products); hashed accent/geometry selection.
- `src/lib/zos/content.ts` — fallback settings/positioning copy.
- `src/lib/zos/storage/content.ts` — fallback settings/positioning copy (kept in sync).

### Tests
- `tests/e2e/homepage.spec.ts` — updated expectations for current homepage copy.
- `tests/e2e/newsroom-insights.spec.ts` — updated expectations/labels.
- `tests/e2e/products.spec.ts` — updated heading/detail expectations and product-direction naming; verifies all three directions.
- `tests/e2e/root-routing.spec.ts` — updated expectations.
- `tests/e2e/leadership.spec.ts` — seven profiles in order, expanded combined designations, governance notes, role typography (Cormorant Garamond display font, bold weight >=700, size >=15px), responsive alignment checks at 768/960/1440/1920px (plate-to-card height match and single-line roles), founder-provided slogan visibility/text/typography-size assertions for four leaders at 390/768/960/1440px with brand-motto fallback for the remaining three, portraits/typographic plates, visibility and no-JS rendering.
- `tests/unit/leadership-portraits.test.ts` — updated for seven profiles, expanded combined designations (no abbreviated chief titles, including CFO), governance qualification, five approved portraits including Hema Sri M, founder-provided slogan coverage for Jegatheeshwar S, Hema Sri M, Thanunadhan K and Mani Bharthi P (with fallback for the other three), and JSON-LD/portrait rules.
- `tests/unit/page-seo.test.ts` — updated metadata and seven-person `mainEntity` expectations.
- `tests/unit/root-routing.test.ts` — updated routing/canonical expectations.
- `tests/unit/seo-helpers.test.ts` — updated helper expectations.

---

## 2. Added directories / files (untracked)

### Backups
- `backups/2026-12-30-pre-audit/` — 76 pre-audit files (content, components, routes, config, tests) preserved before editing; excluded from TS/ESLint/Vitest.

### Company information repository
- `company-data/README.md` — index and label/source legend (`VERIFIED`, `FOUNDER CONFIRMED`, `PLANNED`, `PROPOSED`, `UNKNOWN`).
- `company-data/company-profile.md`
- `company-data/company-history.md`
- `company-data/company-identity.md`
- `company-data/company-vision-mission.md`
- `company-data/company-philosophy.md`
- `company-data/company-leadership.md`
- `company-data/company-governance.md`
- `company-data/company-products.md`
- `company-data/company-services.md`
- `company-data/company-business-model.md`
- `company-data/company-contact.md`
- `company-data/company-faq.md`
- `company-data/company-legal-information.md`
- `company-data/company-market-strategy.md`
- `company-data/company-technology-capabilities.md`
- `company-data/company-website-content.md`
(17 files total.)

### Newsletter experience
- `src/app/(newsletter)/layout.tsx`
- `src/app/(newsletter)/newsletter/page.tsx`
- `src/app/(newsletter)/gazette.css` — Gazette directorate role labels expanded and set to 8px bold for legibility.
- `src/components/newsletter/GazetteReader.tsx`
- `src/components/newsletter/GazetteSheet.tsx`
- `src/components/newsletter/GazetteArt.tsx`
- `src/content/newsletter.ts`
- `public/downloads/the-zero-and-one-gazette-vol1-no01.pdf` — regenerated 1 January 2027, 10-page letter-landscape PDF (792×612 pt, 4,536,329 bytes) with current leadership copy.
- `tests/e2e/newsletter.spec.ts` — reader, noindex/header, mobile gesture, page-turn/reduced-motion, print stack, newsroom link, PDF checks.

### Audit/report deliverables (new in `docs/`)
- `docs/AUDIT_REPORT.md`
- `docs/UNSUPPORTED_OR_INACCURATE_CONTENT.md`
- `docs/MISSING_INFORMATION_AND_FOUNDER_QUESTIONS.md`
- `docs/NEW_WEBSITE_CONTENT.md`
- `docs/SEO_METADATA.md`
- `docs/CONTENT_AND_CMS_STRUCTURE.md`
- `docs/MODIFIED_FILES.md` (this file)
- `docs/TESTING_AND_VERIFICATION_REPORT.md`

---

## 3. Preserved / intentionally untouched

- `.env` and `.env.production` — not opened, printed, or modified.
- Authentication, ZOS Studio routes, database/migrations, store/payment APIs, metrics/health endpoints, control-center/control-room access controls.
- Existing legacy documentation under `docs/` (pre-existing architecture/status docs left in place).
- `next.config.ts` security headers, `public/brand/`, existing product/leadership/hero imagery (copy-only references; generic filenames not treated as claims).
- Git history — no commit, push, branch change, or deployment performed.
- Generated build/test output (`.next/`, `test-results/`) is local only; if `test-results/` exists as a leftover artifact it should not be committed (check `.gitignore`).
