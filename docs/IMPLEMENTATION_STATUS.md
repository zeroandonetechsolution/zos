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

## Phase 0 — Complete Ecosystem Audit (READ-ONLY, 2026-12-05)
- [x] Read all four handover docs and verified against repository/runtime evidence
- [x] Repository audit (structure, scripts, deps, entry points, tests, Docker, docs)
- [x] Website route/map audit (frontend, payload, API, middleware, sitemap, robots, 404)
- [x] Payload CMS audit (collections, auth, access, hooks, migrations, seed, media/storage)
- [x] Database audit (local schema/migration state; production read-only findings from reported evidence)
- [x] Infrastructure audit (Vercel projects/domains/deployments, GitHub link, Neon/B2 config surface, Docker/monitoring)
- [x] Security audit (auth/MFA/RBAC/rate limit/audit/headers/secrets/backup surface)
- [x] Control Room target architecture defined (modular monolith, 9 modules)
- [x] Product integration assessment (HUMANITY LINK/Miracle Lamp/AI-LLM/Automation/future)
- [!] No implementation started; no code/config/DB/Vercel changes made

## Phase 1 — Production Recovery & Reliability (READ-ONLY investigation, 2026-12-05)
- [x] Re-read handover docs and re-verified repo/git/runtime evidence (no Phase 0 restart)
- [x] Vercel/domain identity map verified (read-only API/deployment metadata/log evidence)
- [x] Neon/DB identity + schema/migration state assessed (local read-only; prod direct inspection not available)
- [x] Migration/admin recovery runbook prepared (NOT executed)
- [x] CMS failure diagnosis + observability fix proposal documented (no code changes)
- [x] Public website route/reliability matrix documented
- [x] Backblaze/storage config verification (no secrets exposed)
- [x] Security/operations risk register updated
- [~] Safe local tests: NOT PERFORMED (typecheck/build would be safe but not executed in this pass; vitest unscoped unsafe because vitest.config missing; e2e not run against prod). Prior recorded results remain un-re-run.
- [!] No production writes/migrations/seed/deploy/env/Vercel/Git push/commits performed

## Phase 1.5 — Formal Architecture & Migration Planning (DOCUMENTATION ONLY, 2026-12-05)
- [x] Re-read all 4 handover docs and re-verified repo/git/commit state before work
- [x] Verified existing Payload collections/globals/hooks/access/API/public-route dependencies against source
- [x] Created `docs/CONTROL_ROOM_ARCHITECTURE.md`
- [x] Created `docs/CONTROL_ROOM_MODULE_SPECIFICATION.md`
- [x] Created `docs/CONTROL_ROOM_DATABASE_DESIGN.md`
- [x] Created `docs/CONTROL_ROOM_SECURITY_MODEL.md`
- [x] Created `docs/CONTROL_ROOM_API_SPECIFICATION.md`
- [x] Created `docs/CONTROL_ROOM_MIGRATION_PLAN.md`
- [x] Created `docs/CONTROL_ROOM_IMPLEMENTATION_ROADMAP.md`
- [!] No application source/config/env/DB/Vercel/storage changes. No migrations/seeds/deploy/commit/push.

## Phase 2 / 2.1 — Control Room Foundation Scaffold (LOCAL, PARTIAL, 2026-12-05)
- [~] `/control-room` route, login page, protected shell, dashboard, planned module pages created
- [~] Server-side session check via Payload `payload.auth()` + active-account/role normalization
- [~] RBAC permission map (10 approved roles) + legacy Payload role mapping
- [~] Minimal `/api/control/v1` endpoints: `me`, `health`, `dashboard`, `audit` (auth + permission checks)
- [~] Middleware protects `/control-room` and `/api/control/v1` (cookie presence + rate limit)
- [~] `vitest.config.ts` added (scoped unit tests)
- [!] MFA end-to-end not complete; no DB migrations/sessions table; no runtime smoke tests

## Phase 2.2 — Security and Foundation Completion (LOCAL, PARTIAL, 2026-12-05)
- [x] Re-inspected repo/docs/git/worktree and reconciled role-model discrepancy (no silent replacement)
- [x] Created `docs/CONTROL_ROOM_ROLE_PERMISSION_MATRIX.md`
- [~] Added reusable server-side guards on Control Room module pages and shared API permission helper
- [~] Added CSRF utility + CSRF token endpoint (`/api/control/v1/csrf`) and CSRF validation for unsafe API methods in guard helper
- [~] Added focused unit tests: control-room RBAC + CSRF (total 47 unit tests passing)
- [x] `npx tsc --noEmit`, `npm run lint`, `npm test -- --run`, `npm run build` passed
- [!] End-to-end MFA enrollment/challenge/verify/recovery/session-bound enforcement NOT complete (DB migration approval required)
- [!] Dedicated session rotation/revocation storage NOT implemented (proposal only; no migration)
- [!] Audit event coverage for login/logout/MFA/denials not fully wired; no runtime verification
- [!] No migrations/seeds/DB writes/deploy/commit/push

## Phase 2.3A — Local Runtime Verification, Audit Completion & Integration Testing (LOCAL, PARTIAL, 2026-12-05)
- [x] Re-inspected repo/docs/git/worktree/runtime config (no secrets printed); confirmed no DB writes/migrations/seeds performed
- [x] Safe local runtime smoke checks (dev server on :3210): `/` 200, `/control-room/login` 200, `/control-room/dashboard` unauthenticated 307 redirect, `/cms-studio` 200, `/api/control/v1/{me,health,audit,csrf}` unauthenticated 401 JSON
- [~] Audit plumbing improved: `recordAuditLog` returns boolean; Control Room audit wrapper adds requestId/source metadata and typed actions; permission-denied API guard records audit best-effort
- [x] Mocked integration/unit API guard tests added (`tests/unit/control-room-http.test.ts`, `tests/unit/control-room-api.test.ts`) covering 401/403/400/200/CSRF-missing unsafe method; total 56 tests passing
- [x] `npx tsc --noEmit`, `npm run lint`, `npm test -- --run`, `npm run build` passed
- [~] ZOS Studio unified-platform direction recorded in master status docs (docs only; no Phase 3 implementation)
- [!] Login/logout runtime verification NOT performed (would require persistent DB/session writes; no safe approved test account flow)
- [!] Full audit event wiring for real login/logout/MFA/admin flows NOT complete; no persistent audit DB write verification
- [!] MFA end-to-end remains incomplete; no migration/session storage implemented
- [!] No commit/push/deploy/Vercel/DNS/env/prod DB changes

## Phase 3 — ZOS Studio Proprietary Platform (LOCAL, IN PROGRESS, 2026-12-05)
- [x] Native ZOS data layer (`src/lib/zos/db.ts`, `content.ts`, `collections.ts`, `content-schema.ts`) with local-DB safety guard
- [x] Proprietary auth: PBKDF2-compatible login, DB-backed `zos_sessions`, `zos_audit_log`, logout/me, unified identity
- [x] TOTP MFA (AES-256-GCM at rest): setup, verify, disable, and login challenge gate (`MfaGate`)
- [x] RBAC server-side enforcement for all 10 approved roles; session-bound MFA enforcement
- [x] Double-submit CSRF (`zos_csrf` + `x-zos-csrf`) on all ZOS mutations; `zosMutate` client helper
- [x] Nine functional directorates: Command Centre, Company, Products, Website, Infrastructure, Security, Intelligence, Automation, Integrations
- [x] Settings directorate (`zos_settings`) drives session TTL and password minimum at runtime
- [x] Website directorate: pages editor, generic content collections, media library, site settings, navigation, revisions/rollback
- [x] Binary media upload (S3/MinIO or local), dimensions via sharp, public file serving, URL registry preserved
- [x] Rich markdown block editor with live preview using the public `MarkdownProse` renderer
- [x] SEO parity: per-record canonical/no-index metadata, sitemap includes published pages, robots disallows `/zos` and `/control-room`
- [x] Cache revalidation hooks on publish/update/delete/restore (best-effort; public routes currently dynamic)
- [x] Legacy `/control-room/*` module pages server-redirect to `/zos/*`; legacy dashboard uses native DB/audit
- [x] Control Room auth resolves native ZOS session first; transitional `payload-token` verification no longer boots Payload
- [x] Runtime verified: all public routes 200, all 14 ZOS pages 200, editor/publisher role matrix, CRUD, revisions, MFA, media, SEO endpoints
- [x] `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (58/58), `npm run build` pass
- [~] Full runtime role-matrix evidence for every non-super-admin role (auditor, read-only observer, directors, managers) still pending
- [!] Payload packages/config/collections/(payload) admin routes/lib remain installed and active; removal blocked pending parity sign-off and explicit owner approval
- [!] No commit/push/deploy/Vercel/DNS/env/prod DB changes


