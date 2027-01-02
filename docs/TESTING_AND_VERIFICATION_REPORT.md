# Testing and Verification Report

**Date:** 2 January 2027

**Environment:** Fresh local production build in `/tmp/opencode/zos-verify-slogans`, served at `http://127.0.0.1:3101` (`next start`); Playwright run with `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3101`. The main workspace dev server on port 3000 was left untouched; no deployment was performed.

**Result:** All required checks passed after enlarging the leadership slogan quote and attribution typography and strengthening the slogan panel contrast so founder-provided slogans are clearly legible on mobile, half-screen, and full-screen viewports. The founder-provided slogan content remains unchanged (including Hema Sri M attribution `-Hema Sri`, Thanunadhan K and Mani Bharthi P slogans, retained Jegatheeshwar S slogan, and brand-motto fallbacks for Angel Rubi A, Jai Surya S and Sham Prathik T). Slogan panels remain visible on every viewport with aligned stretched portrait plates, including the long Mani Bharthi P quote on narrow viewports. No application code or content edits were made after the final build; only documentation was refreshed after the build. The existing Gazette PDF is unchanged because slogans/portraits are not included in it.

---

## 1. Summary

| Check | Command | Result |
| --- | --- | --- |
| TypeScript typecheck | `npm run typecheck` | **Pass** — exit 0, no errors |
| ESLint | `npm run lint` | **Pass** — exit 0, 0 errors, 11 pre-existing warnings |
| Unit/integration tests (Vitest) | `npm test -- --run` | **Pass** — 19 test files / 92 tests passed (2.81s) |
| Production build | `npm run build` (isolated copy) | **Pass** — compiled and generated all routes successfully |
| Leadership E2E (Playwright) | `npx playwright test tests/e2e/leadership.spec.ts` | **Pass** — 12 passed, 0 failed |
| Full E2E (Playwright) | `npx playwright test` | **Pass** — 58 tests: 56 passed, 2 skipped, 0 failed; exit 0; 45.3s |
| Gazette PDF artifact | `pdfinfo` / `pdftotext` / page render | **Pass** — 10 pages, 792×612 pt letter landscape, 4,536,329 bytes, current leadership copy |
| HTTP/runtime smoke checks | `curl` / fetch | **Pass** — 43 sitemap paths 200, newsletter headers, PDF endpoint, leadership content/JSON-LD |
| Backup integrity | file count | **Pass** — 76 pre-audit files preserved under `backups/2026-12-30-pre-audit/` |
| Company repository | file count | **Pass** — 17 Markdown files (README + 16 topic files) |

E2E coverage ran against **desktop Chromium and mobile Chromium** projects. The two skips are intentionally profile-gated tests:
- Desktop project skips the mobile-only test (“mobile supports swipe gestures, sticky pager, and contents drawer”).
- Mobile project skips the desktop-only test (“desktop uses a 3D page turn and skips it for reduced motion”).

---

## 2. Build and server verification sequence

A fresh production build was created in an isolated copy (`/tmp/opencode/zos-verify-slogans`) so the main workspace dev server was not disturbed, then served with `next start` on port 3101 for all final runtime and E2E checks.

Build output confirmed the routes include all public pages, product detail routes (`/products/miracle-lamp`, `/products/humanity-link`, `/products/planner-monitor`), research/insights/newsroom/careers detail routes, `/newsletter`, `/robots.txt`, `/sitemap.xml`, ZOS routes and APIs.

The earlier `/products` HTTP 500 defect (signed right shift in `getProductAtmosphere()` returning negative indices) remains fixed with unsigned `>>>`; `/products` and all three product dossiers serve 200 and are covered by Playwright.

---

## 3. Playwright E2E results

Command: `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3101 npx playwright test`

Config: `playwright.config.ts` (`baseURL` overridden via `PLAYWRIGHT_BASE_URL`, no `webServer`, projects `desktop-chromium` and `mobile-chromium`).

**Total:** 58 tests — **56 passed, 2 skipped, 0 failed**, exit code 0, duration 45.3s.

Passing coverage included:
- **Leadership (`leadership.spec.ts`, 12/12):** `/about/leadership` renders all seven leaders in order with the combined founder-provided proposed corporate designations fully spelled out (`Founder, Chief Executive Officer & Chairman`, `Co-Founder, Chief Financial Officer & Vice Chairman`, `Chief Strategy Officer & Non-Executive Director`, `Chief Technical Officer & Independent Director`, `Chief Operating Officer & Director – Operations`), governance notes mentioning founder-provided proposed designations, five approved founder-supplied portrait images (`object-fit: cover`, correct alt text and loaded dimensions), two typographic plates for Jai Surya S / Sham Prathik T, founder-provided slogan visibility/text/attribution for Jegatheeshwar S, Hema Sri M, Thanunadhan K and Mani Bharthi P at 390/768/960/1440px with brand-motto fallback for Angel Rubi A, Jai Surya S and Sham Prathik T, computed slogan typography assertions (quote `>=18px` mobile and `>=24px` desktop; attribution `>=10px` mobile and `>=12px` desktop), all profiles visible without opacity/visibility/display hiding, no-JavaScript rendering at a mobile viewport, and computed role typography asserting the Cormorant Garamond display font, bold weight (`>= 700`) and enlarged size (`>= 15px`). A responsive E2E test also verifies, at 768/960/1440/1920px viewports, that each card height matches its portrait plate height within 2.5px and each designation stays on one line; the slogan test confirms the four founder-provided slogans are visible and exact at 390/768/960/1440px, with brand-motto fallback for the other three.
- **Slogan layout audit:** at 360/390/768/960/1440/1920px, all seven cards show visible quote/attribution panels inside card bounds with zero horizontal overflow. Enlarged quote typography is `1.2rem` (`19.2px`) mobile, `1.35rem` (`21.6px`) tablet, and `1.6rem` (`25.6px`) desktop; attribution is `11px` mobile, `12px` tablet, and `13px` desktop. Portrait plate/card height difference is ≤2px from 768px up (Mani Bharthi P card: 531.7px tall at 768px, 497.3px at 960px, 560.9px at 1440/1920px). Mobile cards stack plate above content as designed. Screenshot spot checks at 390/768/960/1440px confirm the long Mani quote wraps cleanly and remains clearly legible without clipping or breaking alignment.
- **Legacy admin routes (`admin.spec.ts`):** `/admin` is not a CMS entrypoint, `/cms-studio` removed/404 (desktop + mobile).
- **Homepage (`homepage.spec.ts`):** cinematic hero, official logo, primary navigation, all core corporate sections and footer (desktop + mobile).
- **Root routing (`root-routing.spec.ts`):** `/` renders Home without redirecting to `/about`; `/about` independent; Home navigation returns from About to Home (desktop + mobile).
- **Products (`products.spec.ts`):** `/products` lists MIRACLE LAMP (In Development), HUMANITY LINK, and ZERO & ONE PLANNER & MONITOR; `/products/miracle-lamp` displays sections, In Development badge, AI-Powered Decision Intelligence, paper-trading/testing (desktop + mobile).
- **Newsroom/Insights/Control Center (`newsroom-insights.spec.ts`):** newsroom featured dispatch/filters/detail, insights featured essay/category tabs/detail, unauthenticated control-center redirect to ZOS login, donate page reachable with amounts/form/disclosure, header logo + navigation (desktop + mobile).
- **Contact (`contact.spec.ts`):** required-field validation client-side and official contact channels/social links (desktop + mobile).
- **Newsletter (`newsletter.spec.ts`):**
  - Ten-page reader renders with `noindex, nofollow` metadata, PDF link, print stack.
  - Keyboard page turns, edge states, contents jump.
  - Mobile swipe gestures, sticky pager, contents drawer (mobile only).
  - Desktop 3D page turn + reduced-motion skip (desktop only).
  - Print media exposes exactly ten letter-landscape sheets (1056×816 CSS px sheets).
  - Newsroom links to `/newsletter`.
  - PDF endpoint responds as `application/pdf` with body >1 MB (current file 4,536,329 bytes).

---

## 4. Unit/integration test results

Command: `npm test -- --run` (`vitest run`)

**19 files, 92 tests passed, 0 failed** (2.81s).

Files exercised:
- SEO/canonical/routing: `page-seo.test.ts`, `seo-helpers.test.ts`, `seo-overrides.test.ts`, `seo-site-url.test.ts`, `sitemap-canonical.test.ts`, `root-routing.test.ts`, `collection-metadata.test.ts`, `company-profile-redirect.test.ts`, `google-verification-file.test.ts`.
- Leadership/content: `leadership-portraits.test.ts` (seven founder-provided profiles, combined designations, governance-note qualification, Gazette leader parity, exact Person JSON-LD order/content, five approved founder-supplied portraits including `hema-sri.jpg`, no substitutes) and `page-seo.test.ts` (seven-person `ProfilePage.mainEntity` order/roles).
- Headers/security: `next-config-headers.test.ts` (including `X-Robots-Tag: noindex, nofollow` handling).
- Social links: `social-links.test.ts`.
- ZOS/security: `ai-governance.test.ts`, `control-room-rbac.test.ts`, `control-room-safe-redirect.test.ts`, `sanitize.test.ts`, `totp.test.ts`, `tests/integration/zos-exhaustive-security.test.ts`.

---

## 5. Lint/typecheck details

- `npm run typecheck`: exit 0.
- `npm run lint`: exit 0; 0 errors, 11 warnings. All warnings are pre-existing outside the changed leadership files:
  - `scripts/zos-worker.mjs` — 2 unused variables (`releaseJob`, `deadLetterJob`).
  - `tests/e2e/newsroom-insights.spec.ts` — 1 unused `isMobile` argument.
  - `tests/integration/zos-exhaustive-security.test.ts` — 8 warnings (`loginPOST` unused, unused expressions).
  No new warnings were introduced by this pass.

---

## 6. HTTP/runtime smoke checks (fresh production server on 3101)

| Check | Observed |
| --- | --- |
| `/sitemap.xml` | 43 URLs; every `<loc>` on `zeroandonetechsolution.com`; all 43 pathnames return HTTP 200 |
| `/about/leadership` | HTTP 200; all seven combined designations present; `Mani Bharthi P` used (18 occurrences), zero `Mani Bharathi`; `ProfilePage.mainEntity` lists all seven Person IDs in order; seven Person JSON-LD entries with expected `jobTitle` and images only for the five approved portraits (`jegatheeshwar.jpg`, `hema-sri.jpg`, `angel-rubi.jpg`, `thanunadhan-k-portrait.jpg`, `mani-bharathi-portrait.jpg`) |
| `/products`, `/products/miracle-lamp`, `/products/humanity-link`, `/products/planner-monitor` | HTTP 200; E2E verifies lifecycle labels and disclaimers |
| `/newsletter` | HTTP 200; response header `X-Robots-Tag: noindex, nofollow`; meta robots `noindex, nofollow, nocache`; no canonical/OG indexing claim |
| `/downloads/the-zero-and-one-gazette-vol1-no01.pdf` | HTTP 200; `Content-Type: application/pdf`; `Content-Length: 4536329` |
| Draft careers detail routes | HTTP 404 (`/careers/applied-ai-decision-intelligence-engineer`, `/careers/principal-systems-full-stack-architect`) |
| Legacy CMS routes | `/admin` 404; `/cms-studio` 404 |
| `/zos` | HTTP 307 (redirect to login/dashboard as designed); `X-Robots-Tag: noindex, nofollow`; ZOS auth/API preserved |
| `/robots.txt` | HTTP 200; serves positioning comment, disallow rules for `/zos`, private routes, `/api/`, and canonical sitemap URL |
| Contact form | Client-side validation works; POST path `/api/v1/enquiries` preserved (E2E form validation passed) |

### Metadata verification
Titles, descriptions, robots directives, and canonical URLs were read from rendered HTML for key routes after rebuild. Highlights:
- Multi-product technology positioning throughout; no “global product-based”, “enterprise”, or “flagship” claims in public copy/metadata.
- Product descriptions carry explicit statuses: MIRACLE LAMP In Development; HUMANITY LINK Planned; PLANNER & MONITOR Planned.
- Leadership metadata and JSON-LD describe founder-provided proposed corporate designations and state that board/statutory appointments are not independently verified.

---

## 7. PDF / newsletter artifact verification

**File:** `public/downloads/the-zero-and-one-gazette-vol1-no01.pdf`

**Generated:** 1 January 2027 from the isolated production build’s `/newsletter` print stack using Playwright `page.pdf` (prefer CSS page size, print background, zero margins). Regenerated after expanding all chief titles (including Hema Sri M’s Chief Financial Officer title) and increasing the Gazette role label size/weight (8px bold).

`pdfinfo`:
- Pages: **10**
- Page size: **792 × 612 pts (letter)** — landscape
- File size: **4,536,329 bytes**
- Creator: HeadlessChrome; PDF 1.4

`pdftotext` / render spot checks confirmed current copy is embedded:
- Page 9 includes the governance disclaimer (“founder-provided leadership team; corporate designations are proposed and board or statutory appointments are not independently verified”).
- All seven combined designations are present, including `Founder, Chief Executive Officer & Chairman`, `Co-Founder, Chief Financial Officer & Vice Chairman`, `Chief Strategy Officer & Non-Executive Director`, `Chief Technical Officer & Independent Director`, and `Chief Operating Officer & Director – Operations`.
- `Mani Bharthi P` spelling is used; stale `Mani Bharathi`, `Sham Prathick`, abbreviated chief titles (`CEO`, `CFO`, `CSO`, `CTO`, `COO`), and `President & Managing Director` wording is absent.
- Product lifecycle disclaimers (“in development”, “MIRACLE LAMP is in development”) remain; stale “active engineering”, “under active engineering”, or “Flagship” wording is absent.
- Rendered page 9 (1056×816 sheet) fits all seven leadership entries and the careers panel without clipping.

---

## 8. Constraints verification

- **Not committed / pushed / deployed:** latest slogan-size/test/documentation changes remain uncommitted on top of `main` HEAD `610f024`.
- **No `.env`/`.env.production` exposure:** not opened, printed, copied, or included in backups/docs.
- **Backup before edits:** `backups/2026-12-30-pre-audit/` (76 files) preserved; excluded from TypeScript/ESLint/Vitest.
- **Existing stack preserved:** Next.js 15.4.11, React 19, TypeScript, Tailwind 4; authentication, database/migrations, store/API routes, ZOS Studio, control-center controls retained.
- **Visual identity / brand / pillars:** logo/mark, slogan, five pillars, official contacts/social links preserved.
- **Working features retained:** homepage/company/product/technology/research/insights/newsroom/contact/donate/legal pages, contact form validation, auth-protected ZOS/control routes, newsletter interactions and print layout.

---

## 9. Residual observations (non-blocking)

1. Legacy `_status: "draft"` vs `workflow_status: "published"` mismatch remains in old JSON content records (only Cookie Policy has `_status: "published"`). Public filtering intentionally keys off `workflow_status`; documented in `docs/CONTENT_AND_CMS_STRUCTURE.md` for future data hygiene.
2. `docs/AUDIT_REPORT.md` and `docs/UNSUPPORTED_OR_INACCURATE_CONTENT.md` remain historical audit documents and were intentionally left with their earlier six-leader and old-title references.
3. Generated test artifacts (`test-results/`, `playwright-report/`) are local only and ignored/should not be committed.
4. Founder/legal confirmations listed in `docs/MISSING_INFORMATION_AND_FOUNDER_QUESTIONS.md` remain open; they do not block the current build because all related public copy is source-labelled or omitted rather than asserted.
5. Regenerate the Gazette PDF whenever newsletter copy or styling changes; the current PDF matches the latest leadership structure.
