# ZERO & ONE — IMPLEMENTATION CHANGELOG

## 2026-12-04 — Vercel Build Remediation (local, uncommitted)
- **Root cause:** the Vercel install step omitted `devDependencies` because `NODE_ENV=production` was configured in the project environment (previously instructed by `docs/VERCEL_ENVIRONMENT_SETUP.md`). `eslint`/`eslint-config-next` and `@types/qrcode` are build-time dev dependencies, so lint and type validation failed.
- **Modified:**
  - `package-lock.json` — targeted Tailwind repair: `tailwindcss` `4.3.5` → `4.1.8` to match the exact `package.json` pin; root specs corrected; nested duplicate `4.1.8` entries deduped; npm-recorded bundled oxide-wasm metadata added. No other package versions changed.
  - `Dockerfile` — deps stage now `npm ci --include=dev --ignore-scripts`; removed `grep -v EBADENGINE || true` failure masking. Runtime stage remains standalone-only.
  - `docs/VERCEL_ENVIRONMENT_SETUP.md` — removed `NODE_ENV` from required/public variables; added build-time dependency guidance.
  - All four mandatory handover docs updated with remediation results.
- **Preserved:** the investigation's uncommitted documentation changes. The two files deleted in `faaa7bf` (`production.env.production.example`, `vitest.config.ts`) remain deleted and untouched.
- **Verification:** `npm ci` pass (847 packages); `npm ls` confirms eslint `9.39.5`, qrcode `1.5.4`, @types/qrcode `1.5.6`, tailwindcss `4.1.8`; `npm run typecheck` pass; `npm run lint` pass; `npm test -- tests/unit` 38/38; `npm run build` pass; Docker build pass from a clean tracked-files context (local `.env.production` not sent), runtime image has no `eslint`.
- **Not done:** Vercel dashboard `NODE_ENV` removal and redeploy; commit/push/deploy; security upgrades.

## 2026-12-04 — Vercel Build Failure Investigation (docs only, no fix applied)
- **Investigated:** Vercel production deployments of commit `faaa7bf` (`fix: make cinematic background hydration-safe and deterministic`).
- **Reported errors:** `ESLint must be installed in order to run during builds` and `Could not find a declaration file for module 'qrcode'` at `src/lib/security/totp.ts:2`.
- **Root cause:** the Vercel install step is omitting `devDependencies`. `eslint` and `@types/qrcode` are correctly declared as dev dependencies, while `typescript` remains available transitively through production dependencies (Payload/Lexical). Vercel installs dev dependencies by default, but npm skips them when the project environment sets `NODE_ENV=production`; `docs/VERCEL_ENVIRONMENT_SETUP.md` instructs exactly that. A Vercel Install Command override using `--omit=dev` would produce the same result. Dashboard/log access was unavailable, so the precise toggle could not be read.
- **Separate defect found:** committed `package-lock.json` resolves `tailwindcss@4.3.5`, but `package.json` pins `tailwindcss@4.1.8`. A clean `npm ci` fails with `EUSAGE: Invalid: lock file's tailwindcss@4.3.5 does not satisfy tailwindcss@4.1.8`. Vercel's default `npm install` tolerates this; `npm ci` (used by the Dockerfile) does not.
- **Security review:** `npm audit --omit=dev` reports 15 advisories (1 critical, 8 high, 6 moderate); the full audit including dev tooling reports 18. The critical finding is `next` (fix available at `next@15.5.29`, non-major). No upgrades were applied.
- **Install-script warnings:** npm 12 blocks install scripts for `sharp`, `esbuild`, and `@tailwindcss/oxide` unless allowlisted. Verified in an isolated install that the native optional packages still install and that `sharp`, `esbuild`, and `@tailwindcss/oxide` load and function with scripts blocked, so the warnings are informational here.
- **Modified (docs only):** `docs/PROJECT_MASTER_STATUS.md`, `docs/IMPLEMENTATION_STATUS.md`, `docs/IMPLEMENTATION_CHANGELOG.md`, `docs/NEXT_SESSION_HANDOVER.md`.
- **Not changed:** no source code, `package.json`, `package-lock.json`, Vercel settings, environment variables, secrets, database, or deployment.
- **Verification performed:** isolated `npm ci` (fails `EUSAGE` as above), `npm audit` / `npm audit --omit=dev`, lockfile dependency-placement inspection, isolated npm 12 install-script test.

## 2026-12-04 — Hydration-Safe Deterministic Cinematic Background
- **Modified:** `src/components/motion/CinematicBackground.tsx` — replaced non-deterministic randomness with a fixed-seed integer PRNG and rounded serialized values to eliminate server/client hydration mismatch.
- **Committed:** `faaa7bf628dea64b2802d5640cb130aae5fa6ef9`.
- **Verification:** `typecheck`, `lint`, unit/integration `38/38`, production build, Playwright homepage `2/2`, zero hydration warnings at four viewport widths.

## 2026-12-01 — Phase 4: Final QA, Glassmorphism, TypewriterText & Security Hardening
- **Created:** `docs/QUALITY_ASSURANCE_REPORT.md`, `tests/e2e/newsroom-insights.spec.ts`
- **Modified:**
  - `src/app/(frontend)/globals.css` (added `.glass-panel`, `.glass-card`, `.glass-header`, `.glass-modal` with `@supports` fallbacks)
  - `src/components/motion/CinematicReveal.tsx` (added `TypewriterText` with `sr-only` accessible text & `CLS = 0`)
  - `src/components/layout/SiteHeader.tsx`, `src/components/home/WatchStoryButton.tsx`, `src/app/(frontend)/page.tsx`, `src/app/(frontend)/products/[slug]/page.tsx` (applied glassmorphism & `TypewriterText`)
  - `src/app/(frontend)/contact/page.tsx` (wrapped hero in `<FadeReveal>`, resolving lint warning)
  - `src/app/api/v1/admin/dashboard-stats/route.ts` (added `payload.auth()` + `isAdminUser()` authorization check returning `401`)
- **Verification:** `typecheck`, `lint`, `test` (38/38), `test:e2e` (20/20), 7-viewport/a11y/SEO/perf audit (0 issues, `CLS: 0`), `npm run build`.
