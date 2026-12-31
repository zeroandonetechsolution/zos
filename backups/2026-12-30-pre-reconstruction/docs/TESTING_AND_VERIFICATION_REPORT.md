# Testing and Verification Report

**Date:** 30 December 2026  
**Environment:** Local production build served at `http://127.0.0.1:3000` (`npm start` from fresh `next build`); tests run locally with no deployment.  
**Result:** All required checks passed. No code or content changes were made after the final build and verification below (documentation files only).

---

## 1. Summary

| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npm run typecheck` | **Pass** — exit 0, no errors |
| ESLint | `npm run lint` | **Pass** — exit 0, 0 errors, 10 pre-existing warnings (unused symbols/expressions in `scripts/zos-worker.mjs` and `tests/integration/zos-exhaustive-security.test.ts`) |
| Unit/integration tests (Vitest) | `npm test` | **Pass** — 18 test files / 90 tests passed (2.27s) |
| Production build | `npm run build` | **Pass** — compiled and generated all routes successfully |
| End-to-end tests (Playwright) | `npx playwright test` | **Pass** — 42 passed, 2 skipped (profile-specific), 0 failed; exit 0; 19.4s |
| PDF artifact | `pdfinfo` / `pdftotext` | **Pass** — 10 pages, 792×612 pt letter landscape, 4,358,967 bytes, current copy |
| HTTP/runtime smoke checks | `curl` | **Pass** — public routes 200, newsletter headers, sitemap canonical, drafts 404, legacy admin 404 |
| Backup integrity | file count | **Pass** — 76 pre-audit files preserved under `backups/2026-12-30-pre-audit/` |
| Company repository | file count | **Pass** — 17 Markdown files (README + 16 topic files) |

E2E coverage ran against **desktop Chromium and mobile Chromium** projects. The two skips are intentionally profile-gated tests:
- Desktop project skips the mobile-only test (“mobile supports swipe gestures, sticky pager, and contents drawer”).
- Mobile project skips the desktop-only test (“desktop uses a 3D page turn and skips it for reduced motion”).

---

## 2. Build and server verification sequence

A production build was created and served locally. An earlier server was running a stale build; it was stopped, the app rebuilt after all content/component edits, and the production server restarted before the final E2E run.

Build output confirmed the routes include all public pages, product detail routes (`/products/miracle-lamp`, `/products/humanity-link`, `/products/planner-monitor`), research/insights/newsroom/careers detail routes, `/newsletter`, `/robots.txt`, `/sitemap.xml`, ZOS routes and APIs.

A genuine defect found before the final run:
- **`/products` HTTP 500** (`TypeError: Cannot read properties of undefined (reading 'accentColor')`, digest `44857123`) caused by signed right shifts in `getProductAtmosphere()` returning negative array indices after two new product records were added.
- **Fix:** switched hash indexing to unsigned right shifts (`>>>`) in `src/lib/productAtmosphere.ts`; after rebuild `/products` returns 200 and all three product dossiers render.
- `tests/e2e/products.spec.ts` updated to the current “Product Directions” heading/copy and verifies all three product directions.

---

## 3. Playwright E2E results

Command: `npx playwright test`  
Config: `playwright.config.ts` (`baseURL: http://127.0.0.1:3000`, no `webServer`, projects `desktop-chromium` and `mobile-chromium`).

**Total:** 44 tests — **42 passed, 2 skipped, 0 failed**, exit code 0, duration 19.4s.

Passing coverage included:
- **Legacy admin routes (`admin.spec.ts`):** `/admin` is not a CMS entrypoint, `/cms-studio` removed/404 (desktop + mobile).
- **Homepage (`homepage.spec.ts`):** cinematic hero, official logo, primary navigation, all core corporate sections and footer (desktop + mobile).
- **Root routing (`root-routing.spec.ts`):** `/` renders Home without redirecting to `/about`; `/about` independent; Home navigation returns from About to Home (desktop + mobile).
- **Products (`products.spec.ts`):** `/products` lists MIRACLE LAMP (In Development), HUMANITY LINK, and ZERO & ONE PLANNER & MONITOR; `/products/miracle-lamp` displays sections, In Development badge, AI-Powered Decision Intelligence, paper-trading/testing (desktop + mobile).
- **Newsroom/Insights/Control Center (`newsroom-insights.spec.ts`):** newsroom featured dispatch/filters/detail, insights featured essay/category tabs/detail, unauthenticated control-center redirect to ZOS login, donate page reachable with amounts/form/disclosure, header 2-line logo + About→Contact + Insights→Careers (desktop + mobile).
- **Contact (`contact.spec.ts`):** required-field validation client-side and official contact channels/social links (desktop + mobile).
- **Newsletter (`newsletter.spec.ts`):**
  - Ten-page reader renders with `noindex, nofollow` metadata, PDF link, print stack.
  - Keyboard page turns, edge states, contents jump.
  - Mobile swipe gestures, sticky pager, contents drawer (mobile only).
  - Desktop 3D page turn + reduced-motion skip (desktop only).
  - Print media exposes exactly ten letter-landscape sheets (1056×816 CSS px sheets).
  - Newsroom links to `/newsletter`.
  - PDF endpoint responds as `application/pdf` with body >1 MB.

Earlier failures (before the fix) were:
1. `/products` SSR 500 from the signed-shift bug.
2. Outdated `tests/e2e/products.spec.ts` expectations from pre-rebrand product copy.
3. Stale production build seen by Playwright until rebuild/restart.

All were resolved; the final run had zero failures.

---

## 4. Unit/integration test results

Command: `npm test` (`vitest run`)  
**18 files, 90 tests passed, 0 failed.**

Files exercised:
- SEO/canonical/routing: `page-seo.test.ts`, `seo-helpers.test.ts`, `seo-overrides.test.ts`, `seo-site-url.test.ts`, `sitemap-canonical.test.ts`, `root-routing.test.ts`, `collection-metadata.test.ts`, `company-profile-redirect.test.ts`, `google-verification-file.test.ts`.
- Leadership/content: `leadership-portraits.test.ts` (six founder-provided profiles, governance notes, proposed Independent Director flag, approved portraits only, no substitutes).
- Headers/security: `next-config-headers.test.ts` (including `X-Robots-Tag: noindex, nofollow` handling).
- Social links: `social-links.test.ts`.
- ZOS/security: `ai-governance.test.ts`, `control-room-rbac.test.ts`, `control-room-safe-redirect.test.ts`, `sanitize.test.ts`, `totp.test.ts`, `tests/integration/zos-exhaustive-security.test.ts`.

---

## 5. Lint/typecheck details

- `npm run typecheck`: exit 0.
- `npm run lint`: exit 0; 10 warnings, 0 errors. All 10 warnings are pre-existing in:
  - `scripts/zos-worker.mjs` — unused `releaseJob` / `deadLetterJob` variables.
  - `tests/integration/zos-exhaustive-security.test.ts` — unused `loginPOST` and unused-expression assertions.
  No new warnings were introduced by this pass.

---

## 6. HTTP/runtime smoke checks (fresh production server)

| Check | Observed |
| --- | --- |
| `GET /` … public pages | HTTP 200; all 34 public/detail/legal routes checked returned 200 with expected titles/descriptions/canonicals |
| `GET /products` | HTTP 200 (previously 500) |
| `GET /products/miracle-lamp`, `/humanity-link`, `/planner-monitor` | HTTP 200 each |
| `GET /newsletter` | HTTP 200; response header `X-Robots-Tag: noindex, nofollow`; meta robots `noindex, nofollow, nocache`; no canonical/OG indexing claim |
| Draft careers detail routes | HTTP 404 (`/careers/applied-ai-decision-intelligence-engineer`, `/careers/principal-systems-full-stack-architect`) |
| Legacy CMS routes | `/admin` 404; `/cms-studio` 404 |
| `/zos` | HTTP 307 (redirect to login/dashboard as designed); ZOS auth/API preserved |
| `/sitemap.xml` | 33 URLs; every `<loc>` on `https://www.zeroandonetechsolution.com`; zero non-canonical hosts; no `/newsletter` entry |
| `/robots.txt` | Serves positioning comment, disallow rules for `/zos`, private routes, `/api/`, and canonical sitemap URL |
| Contact form | Client-side validation works; POST path `/api/v1/enquiries` preserved (E2E form validation passed) |

### Metadata verification
Titles, descriptions, robots directives, and canonical URLs were read from rendered HTML for all key routes after rebuild. Highlights:
- Independent multi-product positioning throughout (no “global product-based”, “enterprise”, or “flagship” claims in public copy/metadata).
- Product descriptions carry explicit statuses: MIRACLE LAMP In Development; HUMANITY LINK Planned; PLANNER & MONITOR Planned.
- Leadership metadata describes founder-provided leadership with governance notes.

---

## 7. PDF / newsletter artifact verification

**File:** `public/downloads/the-zero-and-one-gazette-vol1-no01.pdf`  
**Generated:** 30 December 2026 17:05 IST from the rebuilt production server using the Playwright print script against the 10 `.gz-sheet` elements.

`pdfinfo`:
- Pages: **10**
- Page size: **792 × 612 pts (letter)** — landscape
- File size: **4,358,967 bytes**
- Creator: HeadlessChrome; PDF 1.4

`pdftotext` spot checks confirmed current copy is embedded:
- “A JOURNAL OF TECHNOLOGY, RESEARCH & FIRST PRINCIPLES”
- “applied AI research”
- “Decision intelligence, in development.”
- “PRODUCT DIRECTION · IN DEVELOPMENT”
- “currently in development.”
- “MIRACLE LAMP is in development, HUMANITY LINK…” disclaimer.
- No stale “active engineering”, “under active engineering”, or “Flagship” wording.

---

## 8. Constraints verification

- **Not committed / pushed / deployed:** all changes remain in the working tree on `main` at HEAD `068f75f`.
- **No `.env`/`.env.production` exposure:** not opened, printed, copied, or included in backups/docs.
- **Backup before edits:** `backups/2026-12-30-pre-audit/` (76 files) created before content/config modifications; excluded from TypeScript/ESLint/Vitest.
- **Existing stack preserved:** Next.js 15.4.11, React 19, TypeScript, Tailwind 4; authentication, database/migrations, store/API routes, ZOS Studio, control-center controls retained.
- **Visual identity / brand / pillars:** logo/mark, legal name, slogan, five pillars, official contacts/social links preserved.
- **Working features retained:** homepage/company/product/technology/research/insights/newsroom/contact/donate/legal pages, contact form validation, auth-protected ZOS/control routes, newsletter interactions and print layout.

---

## 9. Residual observations (non-blocking)

1. Legacy `_status: "draft"` vs `workflow_status: "published"` mismatch remains in old JSON content records (only Cookie Policy has `_status: "published"`). Public filtering intentionally keys off `workflow_status`; documented in `docs/CONTENT_AND_CMS_STRUCTURE.md` for future data hygiene.
2. `docs/` contains earlier pre-existing project architecture docs unrelated to this audit; they were left untouched.
3. Generated test artifacts (`test-results/`) are local only and ignored/should not be committed.
4. Founder/legal confirmations listed in `docs/MISSING_INFORMATION_AND_FOUNDER_QUESTIONS.md` remain open; they do not block the current build because all related public copy is source-labelled or omitted rather than asserted.
