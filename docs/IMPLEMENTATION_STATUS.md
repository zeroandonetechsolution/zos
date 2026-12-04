# ZERO & ONE — IMPLEMENTATION STATUS

Status legend:
- `[x]` Completed and verified
- `[~]` Implemented but not verified
- `[ ]` Not implemented
- `[!]` Blocked

---

## Phase 1, 2 & 3
- [x] PostgreSQL 17.12 migration, seeding, isolated backup/restore test (`zeroone_restore_test`)
- [x] MinIO S3 (`zeroone-media`, `STORAGE_DRIVER=s3`) & Docker health verification
- [x] Unified typography, Global Motion System, Newsroom/Insights, Control Center, CMS Studio

## Phase 4 — Final QA, Visual Experience & Optimization
- [x] Glassmorphism design system (`.glass-panel`, `.glass-card`, `.glass-header`, `.glass-modal`) with `@supports` fallbacks
- [x] Accessible `TypewriterText` animated typography (`CLS = 0`, `prefers-reduced-motion` compliant)
- [x] Harden `/api/v1/admin/dashboard-stats` with `payload.auth()` + `isAdminUser()` (HTTP `401` unauthenticated)
- [x] 7-viewport responsive audit (`320`, `360`, `390`, `768`, `1366`, `1440`, `1920`) — 0 overflow issues
- [x] Accessibility, SEO, RBAC, and Chromium performance audit across 14 routes
- [x] Dependency audit (`npm audit --omit=dev` — 15 production advisories: 1 critical, 8 high, 6 moderate; documented, not force-fixed)
- [x] Expanded E2E tests (`tests/e2e/newsroom-insights.spec.ts` — 20/20 passed)
- [x] `docs/QUALITY_ASSURANCE_REPORT.md` & handover docs updated

## Phase 4.5 — Vercel Build Investigation & Remediation (2026-12-04)
- [x] Confirmed both production deployments of `faaa7bf` failed at validation, after compilation
- [x] Confirmed `eslint` and `@types/qrcode` are correctly declared in `devDependencies`
- [x] Identified root cause: Vercel install omits `devDependencies` when `NODE_ENV=production` is set; `docs/VERCEL_ENVIRONMENT_SETUP.md` previously instructed exactly that
- [x] Repaired `package-lock.json`: `tailwindcss` now resolves to the pinned `4.1.8`; clean `npm ci` passes
- [x] Updated `Dockerfile`: build stage installs devDependencies with `npm ci --include=dev --ignore-scripts`; removed `|| true` failure masking
- [x] Updated `docs/VERCEL_ENVIRONMENT_SETUP.md`: removed the `NODE_ENV` instruction; documented build-time dependency requirements
- [x] Verified `eslint@9.39.5`, `qrcode@1.5.4`, `@types/qrcode@1.5.6`, `tailwindcss@4.1.8`
- [x] `npm run typecheck` pass, `npm run lint` pass, scoped unit tests 38/38, `npm run build` pass
- [x] Docker build pass (clean tracked-files context); runtime image contains no `eslint`
- [x] Reviewed 15 production advisories (1 critical, 8 high, 6 moderate) and 18 total including dev; no upgrades applied
- [~] Vercel dashboard `NODE_ENV` removal + redeploy pending owner action
- [!] Security remediation phase not started (separate approval)

## Phase 5 — Production Infrastructure & Official Launch
- [ ] Awaiting explicit owner approval before starting Phase 5
