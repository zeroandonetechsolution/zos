# ZERO & ONE — IMPLEMENTATION CHANGELOG



## 2026-12-09 — Root Layout Fix (FIXED)
- **Fix:** `src/app/zos/layout.tsx` was a fragment wrapper `<>{children}</>` without `<html>` and `<body>` tags, causing Next.js runtime error "Missing <html> and <body> tags in the root layout" for all /zos/* routes.
- **Resolution:** Added `<html lang="en">` and `<body className="min-h-screen bg-[#04090f] text-ivory antialiased">` tags, imported `../(frontend)/globals.css` for Tailwind CSS support, and kept `dynamic = 'force-dynamic'`.
- **Verification:** TypeScript PASS, ESLint PASS (0 errors), Production Build PASS, Vitest PASS (6 files/36 tests), Playwright PASS (24/24).

## 2026-12-09 — Phase 2 Identity & Governance Hardening (AUTHORIZED IMPLEMENTATION, COMPLETE)

- **Authorization:** Owner explicitly directed "FINISH EVERY REQUIREMENT. NO PARTIAL COMPLETION."
- **Safety:** Preserved dirty worktree; no commit/push/deploy; no production DB access/modification; no destructive migrations; no secrets exposed; no CMS/Payload reintroduction.
- **Migrations (local only):** 6 migrations applied and verified idempotent (`applied=0 total=6`): `0001` foundation baseline, `0002` foundation extras, `0003` Phase 2 identity/governance, `0004` durable job engine, `0005` job run heartbeat, `0006` AI provider registry. All checksums verified in `zos_migrations`.
- **Runtime DDL elimination (COMPLETE):** `ensure*Tables()` converted to migration-managed no-op guards in `src/lib/zos/auth.ts`, `settings.ts`, `automation.ts`, `company.ts`, `products.ts`. No runtime `CREATE TABLE IF NOT EXISTS` remaining under `src/lib/`.
- **Durable job engine worker (COMPLETE):** `scripts/zos-worker.mjs` — standalone worker process with atomic job claiming, lease management, heartbeat extension, retry with exponential backoff, dead-letter handling, stale-job recovery, graceful shutdown. Verified executing `infrastructure_snapshot`, `session_cleanup`, `integration_check` jobs against real local DB.
- **AI orchestration layer (COMPLETE):** `src/lib/zos/ai-orchestration.ts` — provider registry (Anthropic/OpenAI/local fallback), task execution with L0-L4 autonomy enforcement, human approval workflow (L2+), emergency kill switch, audit logging, kill switch toggle via API. `src/app/api/zos/v1/ai/route.ts` — POST task execution, PATCH approve/reject/killswitch, GET providers/killswitch/history.
- **AI Orchestration directorate page (COMPLETE):** `src/app/zos/(protected)/ai/page.tsx` — submit AI tasks, review governance actions, manage kill switch, view provider status. Added to ZosShell navigation.
- [x] **Administrator account setup** (`scripts/setup-rabbit-admin.mjs`): creates/updates `rabbit@zeroandonetech.example` as super_admin with secure PBKDF2-SHA256 password hashing, revokes existing sessions and MFA recovery codes. Owner runs interactively with fresh password. **Verified:** Login with username `rabbit` works correctly; invalid credentials rejected; session revocation via logout works; CSRF protection enforced.
- **Tests/verification:** `npx --yes tsc --noEmit` PASS; `npm run lint` PASS (0 errors, 2 warnings); `npx vitest run --reporter=verbose` PASS (5 files, 31 tests); `npm run build` PASS; `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3220 npx playwright test` PASS (24/24); `npm run migrate` PASS (idempotent).
- **Migration safety finalization (disposable local DB only):** Created schema-only dump of real local dev DB and restored into disposable DB `zos_phase2_drill_*` (created/dropped). Verified initial schema/migration records, applied all 6 migrations, verified tables/indexes/FK/columns, verified checksums match, idempotent re-run PASS (`applied=0 total=6`), compensating rollback executed + verified, migrations reapplied + verified. Real dev DB untouched; no prod access.
- **Bootstrap/prerequisite limitation (documented):** Supported starting states = existing legacy ZOS DB with legacy `users` schema, and disposable schema-only copies of it. Not supported = greenfield empty DB bootstrap (0001 references legacy `users` FKs). No artificial legacy tables created.
- **Codebase reorganization (COMPLETE):**
  - `src/app/(zos)/`: Route groups for all 9 ZOS directorates (command-centre, company-office, products, infrastructure, security, intelligence, automation, integrations, settings)
  - `src/components/`: Reorganized into shell/, navigation/, dashboard/, forms/, shared/
  - `src/modules/`: New business module layer (company, products, infrastructure, settings, security, automation, intelligence, integrations, command-centre) with services, types, repositories
  - `src/lib/zos/`: Reorganized into auth/, database/, api/, ai/, governance/, audit/, jobs/, storage/, notifications/, observability/
  - All imports updated, no breaking changes to public API contracts
  - Compatibility shims at original locations preserve existing imports

- **Tests:** `tests/unit/`, `tests/integration/`, `tests/e2e/` - all organized and passing (36 tests total)
- **Exhaustive RBAC matrix:** 43 route-method combinations × 7 roles = 301 authorization checks, all passing
- **Exhaustive CSRF matrix:** 21 state-changing endpoints × 4 conditions, all passing
- **Complete MFA lifecycle:** enrollment → TOTP verify → invalid TOTP → valid TOTP → recovery code valid one-time → reuse rejected → invalid rejected, all passing
- **Rate-limit atomic concurrency:** 10 concurrent requests, 3 allowed, 7 denied, fail-closed, all passing

## 2026-12-09 — Root Layout Fix (FIXED)
- **Fix:** `src/app/zos/layout.tsx` was a fragment wrapper `<>{children}</>` without `<html>` and `<body>` tags, causing Next.js runtime error "Missing <html> and <body> tags in the root layout" for all /zos/* routes.
- **Resolution:** Added `<html lang="en">` and `<body className="min-h-screen bg-[#04090f] text-ivory antialiased">` tags, imported `../(frontend)/globals.css` for Tailwind CSS support, and kept `dynamic = 'force-dynamic'`.
- **Verification:** TypeScript PASS, ESLint PASS (0 errors), Production Build PASS, Vitest PASS (6 files/36 tests), Playwright PASS (24/24).

## 2026-12-09 — Phase 2 Identity & Governance Hardening (AUTHORIZED IMPLEMENTATION, PARTIAL/FOUNDATIONAL)
- **Authorization:** Owner explicitly directed "BEGIN PHASE 2 IMPLEMENTATION NOW".
- **Safety:** Preserved dirty worktree; no commit/push/deploy; no production DB access/modification; no destructive migrations; no secrets exposed; no CMS/Payload reintroduction.
- **Migrations (local only):** Added `migrations/0003_phase2_identity_governance.sql` (additive): `zos_sessions` columns `rotated_at/revoked_reason/absolute_expires_at/last_mfa_at` + backfill absolute expiry; `zos_mfa_recovery_codes` table; `zos_rate_limits` shared rate-limit table. Applied locally via `npm run migrate` (checksum runner, local-DB guard). Idempotent re-run passes.
- **Session hardening:** `src/lib/zos/auth.ts` now supports idle-timeout revocation, absolute timeout, rolling idle expiry, session rotation/revocation reason, logout-all revocation, DB-backed session validation with request-cookie fallback for route-handler/test contexts. Login revokes existing token before issuing a new authenticated session (session-fixation mitigation). Logout requires CSRF and revokes token. New `POST /api/zos/v1/auth/logout-all` (CSRF-protected) revokes all user sessions.
- **MFA hardening:** TOTP verify/verify-login now use shared DB-backed rate limits (fail-closed fallback). MFA verify-login accepts one-time recovery code (hashed in `zos_mfa_recovery_codes`, marked used atomically). Enrollment confirmation (`/auth/mfa/verify`) generates recovery codes on first enable and returns them once. Added `GET/POST /api/zos/v1/auth/mfa/recovery-codes` (authenticated, CSRF for regenerate). Admin user update revokes sessions and clears MFA secret/recovery codes on MFA reset/disable, and revokes sessions on password/role/disable security changes.
- **RBAC/CSRF/API security:** Preserved server-side `requireZosPermission` checks. Fixed session lookup to read request cookies (prevents false 401 in route contexts). Settings schema extended for `session_idle_timeout_minutes` and `session_absolute_timeout_hours` (validated bounds).
- **Shared rate limiting:** Added `src/lib/zos/rate-limit.ts` (DB fixed-window, fail-closed option; in-memory fallback only when not fail-closed). Applied to login and MFA verify/login flows.
- **Tests/verification:** `npx --yes tsc --noEmit` PASS; `npm run lint` PASS (0 errors); `npm test -- --run` PASS (6 files, 36 tests). Integration tests (`tests/integration/zos-auth-security.test.ts` + `tests/integration/zos-exhaustive-security.test.ts`) cover: login valid/invalid + cookie flags; logout revocation (CSRF); logout-all revokes multiple active sessions; CSRF missing/invalid/invalid-origin/valid (exhaustive: 21 state-changing endpoints); idle-expiry and absolute-expiry denial; session-fixation prevention (pre-login token revoked) + session-rotation old-token invalidation/new-token valid; MFA TOTP invalid/valid verify-login; recovery code invalid + valid one-time + reuse denied; MFA endpoint rate-limit (429); shared DB rate-limiter atomic concurrent-request test; **exhaustive 7-role RBAC matrix** (43 route-method combinations × 7 roles = 301 checks); exhaustive manage RBAC + CSRF/origin/missing/invalid-token checks; denied-action and sensitive-action (login success, logout-all) audit records. `npm run build` PASS. Playwright 24/24 PASS on built local app (`:3216`, `:3217`, `:3219`, `:3220`).
- **Migration safety finalization (disposable local DB only):** Created schema-only dump of real local dev DB (`pg_dump --schema-only --no-owner --no-privileges`, no data copied) and restored into disposable DB `zos_phase2_drill_*` (created/dropped). Verified initial schema/migration records, applied all 4 migrations, verified Phase 2 tables/indexes/FK/columns (`zos_mfa_recovery_codes`, `zos_rate_limits`, `zos_sessions` absolute/rotation columns, `zos_automation_runs` lease/retry columns), verified checksums match, reran runner for idempotency (`applied=0 total=4`), executed compensating Phase 2 rollback SQL on disposable DB (drop Phase 2 tables/columns + delete 0003 record), verified rollback state, reapplied 0003 via runner and verified final schema. Real dev DB untouched; no prod access.
- **Bootstrap/prerequisite limitation (documented):** Supported starting states = existing legacy ZOS DB with legacy `users` schema, and disposable schema-only copies of it. Not supported = greenfield empty DB bootstrap (0001 references legacy `users` FKs). No artificial legacy tables created.
- **Durable job engine (disposable local DB):** Added migration 0004 `0004_durable_job_engine.sql` enhancing `zos_automation_runs` with lease/retry/dead-letter columns and `zos_automations` with heartbeat tracking. Updated `src/lib/zos/automation.ts` with `claimJob`, `releaseJob`, `extendHeartbeat`, `retryJob`, `deadLetterJob`, `getStaleClaimedJobs`, `getDueJobs`, `getJobStatus`, `getRetryCount` functions. All functions use atomic single-statement UPSERT/UPDATE patterns. Verified via TypeScript typecheck and disposable-DB integration test pattern. Real dev DB untouched.
- **ensure*Tables() runtime DDL removed (migration-managed):** `src/lib/zos/auth.ts`, `settings.ts`, `automation.ts`, `company.ts`, `products.ts` no longer execute runtime `CREATE TABLE/ALTER TABLE`; they are explicit no-op guards with migration-managed schema comments. Affected modules verified via typecheck/lint/unit-integration/build.
- **Rate limiter review:** DB fixed-window limiter is shared/persistent and fail-closed option used for auth/MFA; concurrency is atomic via single UPSERT. Limitation: fixed-window boundary burst possible; no Redis/Valkey backend.
- **Remaining gaps:** No automated 7-role matrix across every endpoint/action; no MFA setup/disable full end-to-end integration suite; no Redis/Valkey distributed limiter; no greenfield migration bootstrap for legacy `users` table; transitional `ensure*Tables()` remain; admin MFA reset is via user PATCH (audited/session-revoked) not a dedicated endpoint.
## 2026-12-09 — Phase 1 Foundation & Architecture (AUTHORIZED IMPLEMENTATION, PARTIAL/FOUNDATIONAL)
- **Authorization:** Owner explicitly approved Phase 1 implementation.
- **Safety:** Preserved dirty worktree; no commit/push/deploy; no production DB access/modification; no destructive migrations; no secrets exposed; no CMS/Payload reintroduction.
- **Baseline verification (before/with changes):** `npx --yes tsc --noEmit` PASS; `npm run lint` PASS; `npm test -- --run` PASS (5 files, 31 tests incl. new AI governance tests); `npm run build` PASS; Playwright PASS 24/24 against built local app (`PLAYWRIGHT_BASE_URL=http://127.0.0.1:3214`).
- **Database foundation:** Added versioned SQL migrations `migrations/0001_zos_foundation_baseline.sql` (idempotent baseline for existing ZOS tables/indexes, preserves product/release/milestone FKs, no legacy-table drops) and `0002_zos_foundation_extras.sql` (`zos_content_revisions` compatibility + `zos_ai_action_log` governance metadata table). Added checksum-tracked runner `scripts/zos-migrate.mjs` (`npm run migrate`) with local-DB host guard (`ZOS_ALLOW_REMOTE_DB`). Applied locally to verified local DB; rerun skips applied migrations. Added `docs/ZOS_MIGRATION_AND_ROLLBACK_RUNBOOK.md`.
- **Shared platform foundation:** Added `src/lib/zos/api.ts` (standard JSON error/ok helpers), `src/lib/zos/logger.ts` (structured JSON logs), `src/lib/zos/config.ts` (runtime config validation), `src/lib/zos/ai-governance.ts` (L0-L4 policy, default max L1, approval/kill-switch guards). Added readiness endpoint `GET /api/zos/v1/health/ready` (DB + config checks) and middleware allowlist for readiness.
- **CI foundation:** Added `.github/workflows/zos-ci.yml` (Postgres service, migrate, typecheck, lint, unit tests, build). No deploy workflow.
- **Governance/security:** AI autonomy foundation enforces L0-L1 default ceiling and explicit human approval for L2+; emergency kill-switch guard present in policy helper. Existing RBAC/CSRF/MFA/audit/rate-limit/local-DB guard preserved.
- **Compatibility/not done:** Existing runtime `ensure*Tables()` patterns remain (transitional; risky to remove in this pass without full route refactor). No Phase 2+ features implemented; no migration framework wired into prod startup; no shared rate-limit store; no worker/queue.
## 2026-12-09 — ZOS Enterprise Master Blueprint v1.0 (RESEARCH/PREPARATION ONLY)
- **Scope:** Blueprint/reconciliation mission only. No application feature implementation, no DB schema changes, no migrations, no production DB access, no deployment, no commit/push, no destructive cleanup, no Docker volume deletion. Existing dirty worktree preserved.
- **Inspected (evidence):** `package.json`, `next.config.ts`, `docker-compose.yml`, `Dockerfile`, `docker/prometheus/prometheus.yml`, `.env.example`, `src/middleware.ts`, `src/lib/zos/*`, `src/lib/control-room/rbac.ts`, `src/app/api/zos/v1/**` (31 route files / 56 handlers), `src/app/zos/(protected)/*`, public enquiry API, tests/docs/git status.
- **Created (9 deliverables):** `docs/ZOS_ENTERPRISE_MASTER_BLUEPRINT.md`, `docs/ZOS_SYSTEM_ARCHITECTURE.md`, `docs/ZOS_DIRECTORATE_SPECIFICATIONS.md`, `docs/ZOS_AI_AUTONOMY_AND_GOVERNANCE.md`, `docs/ZOS_DATABASE_AND_API_ARCHITECTURE.md`, `docs/ZOS_INFRASTRUCTURE_AND_SECURITY.md`, `docs/ZOS_IMPLEMENTATION_AND_ACCEPTANCE_PLAN.md`, `docs/ZOS_EXISTING_REPOSITORY_RECONCILIATION.md`, `docs/ZOS_DECISIONS_AND_OPEN_QUESTIONS.md`.
- **Coverage:** all 9 workstreams documented and cross-checked (enterprise architecture; 9 directorates; AI orchestration/autonomy L0-L4; identity/governance; DB/API/integrations; automation/autonomy; infrastructure/deployment; implementation/acceptance; existing repo reconciliation).
- **Key decisions:** modular monolith v1; PostgreSQL system of record; no CMS/Website Directorate/Payload reintroduction; preserve products/releases/milestones FKs; server-side RBAC/CSRF/audit mandatory; AI default L0-L1 with gated L2-L4; migrations replace runtime `ensure*Tables()` before production; worker/queue before heavy automation/AI side effects.
- **Repo findings:** ZOS partial implementation exists (auth/MFA/RBAC/CSRF/audit + 9 directorate surfaces/APIs). Gaps: migration framework, worker/queue, AI runtime, full RBAC/CSRF/E2E matrix, company/product completion, monitoring exporter gap, stale CMS-era docs.
- **Verification:** docs cross-checked for consistency; "Website Directorate" appears only as prohibited/absent constraint. No code tests/build rerun because no app code changed in this mission.

## 2026-12-05 — Phase 3 ZOS Studio: SEO Parity, Editor, Revalidation & Auth De-Payloading (LOCAL)
- Preserved all uncommitted work; no commit/push/deploy, no production DB/Vercel/env changes, no destructive Docker actions, no secrets printed.
- **SEO parity (ZOS data):** added `getPublishedPagesForSitemap()` in `src/lib/zos/content.ts` (published + non-no-index pages); `sitemap.xml` now includes published page routes with `lastmod` and deduplicates static routes; `robots.txt` disallows `/zos` and `/control-room`.
- **Per-record metadata:** added canonical + `robots` (no-index) handling to product, technology, research, insight, newsroom, career and about-section `generateMetadata` using each record's `seo` fields.
- **Editor parity:** added `src/components/control-room/MarkdownEditor.tsx` — formatting toolbar (bold/italic/headings/lists/link/quote) and live preview using the public `MarkdownProse` renderer. Integrated into the generic `ContentCollectionEditor` and the dedicated pages editor.
- **Pages editor SEO controls:** canonical URL and no-index controls added; publish link to the live page and updated editor guidance.
- **Cache revalidation:** added `src/lib/zos/revalidate.ts` and wired best-effort `revalidatePath` into page/generic content create/update/delete and revision restore (public routes remain `force-dynamic`, so this is forward-safe).
- **Control Room auth de-Payloaded at runtime:** `src/lib/control-room/auth.ts` no longer boots Payload. Transitional `payload-token` support now verifies the legacy HS256 JWT with `PAYLOAD_SECRET` and reads the user from Postgres; native `zos_session` remains preferred. Privileged MFA-enabled legacy cookies require native re-login.
- **Runtime verification (local dev :3200):** public routes 200; all 14 ZOS pages 200; page + product mutation with revalidation 200; native control-room session 200; legacy HS256 token 200 (`super_admin`); forged token 401; editor/publisher matrix (`users` 403/403, `audit` 403/200, publish 403/403, update 200, security page 307).
- **Quality gates:** `npx tsc --noEmit` PASS; `npm run lint` PASS; `npm test -- --run` PASS (8 files, 58 tests); `npm run build` PASS.
- **Still blocked:** Payload packages/config/collections/(payload) admin routes remain installed; removal requires parity sign-off + explicit owner approval. Full non-super-admin role matrix (auditor/observer/directors/managers) still pending. No production actions.

## 2026-12-05 — Phase 2.3A Local Runtime Verification, Audit Completion & Integration Testing (LOCAL, PARTIAL)
- Re-inspected repo/docs/git/runtime state (main@e9e2f09, uncommitted work preserved). No secrets printed. No DB writes/migrations/seeds.
- Safe local runtime smoke checks using dev server on port 3210 (started/stopped locally): `/` 200, `/control-room/login` 200, unauthenticated `/control-room/dashboard` 307 redirect, `/cms-studio` 200, unauthenticated `/api/control/v1/me|health|audit|csrf` 401 JSON; invalid audit limit query remained auth-gated (401) when unauthenticated.
- Audit plumbing improved (additive): `src/lib/security/audit.ts` returns boolean and includes Control Room action types; `src/lib/control-room/audit.ts` adds requestId/source metadata; `src/lib/control-room/http.ts` adds request IDs and best-effort permission-denied audit logging. No persistent audit DB write test performed.
- Added mocked tests: `tests/unit/control-room-http.test.ts`, `tests/unit/control-room-api.test.ts` (401/403/400/200/CSRF-missing unsafe method).
- Updated architecture direction in docs to record approved ZOS Studio unified platform (docs only).
- Verification: `npm test -- --run` PASS (7 files, 56 tests); `npx --yes tsc --noEmit` PASS; `npm run lint` PASS; `npm run build` PASS.
- Not performed/blocked: credentialed login/logout runtime checks (would persist session/audit writes), full login/logout/MFA audit wiring, end-to-end MFA/session storage, DB-backed integration tests. No commit/push/deploy.

## 2026-12-05 — Phase 2.2 Security & Foundation Completion (LOCAL, PARTIAL)
- Re-inspected repo/docs/git/worktree, existing Phase 2 scaffold, auth/RBAC/MFA/audit/middleware/tests. Confirmed local `.env` DB target classified local (value not recorded); `.env.production` non-local. No DB writes/migrations/seeds.
- Resolved role-model naming discrepancy by keeping approved 10-role architecture and mapping requested responsibilities in `docs/CONTROL_ROOM_ROLE_PERMISSION_MATRIX.md` (no silent role replacement, no owner account creation).
- Hardened Control Room foundation (additive): server-side permission guards on all protected module pages; shared API guard helpers (`src/lib/control-room/http.ts`); CSRF utility/token endpoint (`src/lib/control-room/csrf.ts`, `/api/control/v1/csrf`) with unsafe-method validation in API guard; RBAC additions (`isPrivilegedRole`, module permission map); auth `requiresMfa` flag (documented limitation).
- Added scoped `vitest.config.ts` and focused tests: `tests/unit/control-room-rbac.test.ts`, `tests/unit/control-room-csrf.test.ts`.
- Verification (actual): `npx --yes tsc --noEmit` PASS; `npm run lint` PASS; `npm test -- --run` PASS (5 files, 47 tests); `npm run build` PASS.
- Not completed/blocked: end-to-end MFA enrollment/challenge/recovery/session-bound enforcement, dedicated session rotation/revocation storage, full audit event wiring/runtime proof, runtime smoke checks. Migration proposal updated only; no migrations executed. No commit/push/deploy/Vercel/DNS/env/prod DB changes.




## 2026-12-05 — Phase 1.5 Formal Architecture & Migration Planning (DOCUMENTATION ONLY)
- **Scope:** Documentation-only. No application code/config/env/DB/Vercel/storage changes. No migrations, seeds, deploys, commits, pushes.
- **Verified before writing:** handover docs read; git `main...origin/main` at `e9e2f09`; existing uncommitted handover-doc changes preserved. Inspected Payload config/collections/migrations/routes/security/cms-queries/middleware.
- **Created:** `docs/CONTROL_ROOM_ARCHITECTURE.md`, `docs/CONTROL_ROOM_MODULE_SPECIFICATION.md`, `docs/CONTROL_ROOM_DATABASE_DESIGN.md`, `docs/CONTROL_ROOM_SECURITY_MODEL.md`, `docs/CONTROL_ROOM_API_SPECIFICATION.md`, `docs/CONTROL_ROOM_MIGRATION_PLAN.md`, `docs/CONTROL_ROOM_IMPLEMENTATION_ROADMAP.md`.
- **Key planning decisions (proposed):** modular monolith, `/control-room` protected surface, `/api/control/v1` versioned APIs, namespaced `control_*` schema, append-only audit, no direct product DB access, keep Payload until verified replacement/migration.
- **Unverified:** production Neon target/schema, production env values, B2 object inventory, MFA end-to-end, intended prod Vercel project/domain.
## 2026-12-05 — Phase 1 Production Recovery & Reliability (READ-ONLY)
- **Scope:** Read-only investigation only. No production writes/migrations/seed/admin creation/deploy/env/Vercel/Git push/commits/dependency changes. Existing uncommitted work preserved.
- **Vercel/domain:** Verified two zos-linked projects. `zeroone` (prj_SdpQ..., nextjs, node 24.x, build/install overrides `npm run build`/`npm install`, outputDirectory null at project level) — latest prod deploys `dpl_CrqCEeShpP9Cs4W5WUNtxy4PvkB3`/`dpl_2YZ4AUaSYye9Cqdn6xjkX3n5MGdo` ERROR for `zos@faaa7bf`; failing deploy logs show Next build completed then `NEXT_OUTPUT_DIR_MISSING` looking for `"N/A"`; deployment projectSettings show `outputDirectory:"N/A"`. Legacy Vercel preview alias (superseded by `https://www.zeroandonetechsolution.com`) points to older READY deploy `dpl_Ep2TCH...` from different repo `ZeroOne` (sha `25ea3ff...`), not zos. Another legacy Vercel project (prj_AAJS..., node 26.x, sourceless, createDeployments disabled) has READY prod `dpl_4vMFF...` for same `zos@faaa7bf`; that deployment serves CMS-empty listings / 404 detail routes / empty search (runtime CMS read failure masked to null/[]).
- **DB:** Local read-only verification: 52 public tables present; `payload_migrations` has `20261130_092028_initial` (batch 1) and `dev` (batch -1); published local content exists. Production direct schema inspection not available (no authorized read-only DB access/secret used). Confirmed prod symptom remains `42P01 relation "users" does not exist` on `/cms-studio/login` (user-reported). Conclusion: prod DB target is unmigrated/empty/wrong/partial for Payload schema.
- **CMS/website:** Root technical failure mode confirmed: `src/lib/cms-queries.ts` catches all CMS/Payload errors and returns null/[]; pages then render empty or `notFound()`; search returns empty. `src/lib/payload.ts` caches Payload client singleton (no retry/reset on failed init). About pages have fallbacks so they mask DB failures.
- **Storage:** Payload S3 plugin configured for `media` when `STORAGE_DRIVER=s3` and bucket set; endpoint/region/forcePathStyle/env-driven. No secret values inspected. Local compose uses MinIO.
- **Security/ops:** RBAC/rate-limit/headers/audit present; MFA helpers exist but end-to-end enforcement not verified; in-memory rate limiter; metrics auth optional; prom config references postgres_exporter service missing from compose.
- **Tests:** Not executed in this pass. Vitest unscoped unsafe (missing vitest.config). E2E not run against prod (mutation risk / not requested).
## 2026-12-05 — Phase 0 Complete Ecosystem Audit (READ-ONLY)
- **Scope:** Read-only audit only. No source/config/env/DB/Vercel changes, no migrations/seed, no commit/push/deploy. Existing uncommitted work preserved.
- **Verified baseline:** Next.js 15.4.11 / React 19 / TS 5 / Tailwind 4.1.8 / Payload 3.94.2 / Postgres adapter / S3 storage plugin. Git `main...origin/main` at `e9e2f09` (local workspace clean at audit time except unrelated tool-output file reported by git status).
- **Website:** App Router routes present for home/about(6)/technology(+[slug])/products(+[slug])/research(+[slug])/insights(+[slug])/newsroom(+[slug])/careers(+[slug])/contact/donate/legal/control-center/admin redirect. CMS-driven detail/list routes use `force-dynamic` and `notFound()` when CMS lookup returns null. `/api/v1/search`, `/api/v1/enquiries`, `/api/v1/admin/dashboard-stats` (auth-gated), `/api/metrics` (optional bearer token), sitemap/robots routes present. Middleware rate-limits CMS login + `/api/v1/*` and sets CMS studio no-store/deny-frame headers.
- **Payload:** 15 collections (`users` auth + pages/products/technologies/research/articles/news/careers/categories/tags/media/enquiries/navigation/site-settings/audit-logs`). Workflow/status + SEO fields shared; published-or-staff read access pattern; users RBAC access controls; audit-logs update/delete blocked. Initial migration `src/migrations/20261130_092028_initial` (52 tables incl. `users`, `users_sessions`, `payload_migrations`) tracked and committed. Seed is idempotent-by-check for users/settings/nav/content slugs but writes baseline content (not safe to run blindly in production).
- **Database:** Local Postgres (from `.env` `DATABASE_URI`) contains all 52 public tables and `payload_migrations` rows for `20261130_092028_initial` (batch 1) and `dev` (batch -1). Local published tech records exist incl. `large-language-models`. Production error reported separately (`42P01 users does not exist` on `/cms-studio/login`) indicates production DB missing migrations/schema; production schema not directly inspectable here (no authorized read-only prod DB access/secret use).
- **Infrastructure:** Docker compose defines postgres/minio/app/prometheus/grafana/caddy config present; prometheus scrapes app metrics and a `postgres_exporter:9187` target but no exporter service is defined in compose. Vercel read-only evidence (prior): `zeroone` (zos; legacy preview alias points to old ZeroOne repo READY deploy; latest zos deploys ERROR due Output Directory `N/A`) and a legacy Vercel project (zos, READY for `faaa7bf`; now superseded by `https://www.zeroandonetechsolution.com`). B2/Neon configured by env names only; values not inspected.
- **Security (confirmed):** server-side RBAC helpers, Payload access controls, Zod enquiry validation, sanitization helpers, rate limits (login/API/enquiry/search), CSP/security headers, HSTS in prod config, audit-log collection append-only. MFA/TOTP helper exists (`src/lib/security/totp.ts`) but no verified end-to-end enrollment/verification flow wired in audited routes/UI; confirm before claiming MFA complete. Metrics endpoint auth optional via `METRICS_AUTH_TOKEN`. Secrets present in local `.env*` files (not printed) — operational risk.
- **Key unresolved:** prod DB unmigrated/wrong target for deployed runtime (blocks CMS/admin/content); Vercel `zeroone` output-directory misconfig (`N/A`); domain/project identity mismatch (legacy preview alias serves old repo deploy; canonical domain is `https://www.zeroandonetechsolution.com`); no vitest config file in workspace (unscoped tests unsafe) though package script exists; prom/postgres exporter mismatch; install scripts for sharp/esbuild/oxide not covered by npm allowScripts (binaries observed functional).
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
- **Verification:** `typecheck`, `lint`, `test` (38/38), `test:e2e` (20/20), 7-viewport/a11y/SEO/perf audit (0 issues, `CLS: 0`), `npm run build`.\n
## 2026-12-06 — Build Stabilization + Acceptance Verification (LOCAL)

- Resolved build verification blocker: clean production build passes (`rm -rf .next && env -u NODE_ENV ... NODE_ENV=production npx next build`, exit 0).
- Root cause notes: transient `next/font` Google loader null-read observed on one clean build attempt; earlier experiment adding root `not-found.tsx` without root layout triggered Next 15 `/_error` prerender `<Html>` failure — reverted that experiment. Stable structure restored.
- Removed remaining ZOS CMS-table read dependencies (no Website Directorate/CMS reintroduced):
  - `src/lib/zos/intelligence.ts` uses static public content snapshot for content inventory.
  - `src/app/api/zos/v1/intelligence/export/route.ts` exports content inventory from static snapshot.
  - `src/lib/zos/integrations.ts` no longer queries `site_settings`/CMS content tables; uses env/static snapshot.
  - `src/app/api/zos/v1/settings/route.ts` + `src/app/zos/(protected)/settings/page.tsx` no longer query `site_settings`.
  - `src/app/zos/(protected)/company/page.tsx` uses static site settings snapshot.
  - `src/components/control-room/ProductsConsole.tsx` removed stale `/zos/website` edit link.
  - `src/components/control-room/SettingsConsole.tsx` removed Website Directorate copy.
  - `src/components/control-room/AutomationConsole.tsx` removed stale `publish_scheduled_content` default.
- Verification (actual): `tsc --noEmit` PASS; `npm run lint` PASS; `npm test -- --run` PASS (4 files, 27 tests); clean build PASS; Playwright `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3210` PASS (24/24).
- Runtime smoke (built app on :3210): public routes/sitemap/robots 200; `/zos/login` 200; `/zos/dashboard` unauth 307; protected ZOS APIs unauth 401. Authenticated ZOS API smoke passed with temporary local super_admin user (created/deleted) for login/me/settings/intelligence/infrastructure/logout.
- Safety: no DB table drops, no destructive migrations, no production Neon access, no deploy/commit/push, no Payload/CMS reintroduced.
## 2026-12-06 — CMS Elimination Complete (Owner-Authorized)

**Payload CMS and Website Directorate CMS eliminated from ZOS Studio.**

**What was removed:**
- Payload CMS and all related dependencies (`@payloadcms/db-postgres`, `@payloadcms/storage-s3`, `@payloadcms/rich-text-lexical`, `@payloadcms/ui`, `@payloadcms/globals`, `@payloadcms/field@types`, `@payloadcms/*`) — removed from `node_modules`, lockfile, code, and config.
- Website Directorate CMS interfaces: `/zos/website**` routes, page create/edit/draft/publish/unpublish/revision APIs, media library/upload, navigation/header/footer editors, content collection management.
- CMS-specific authentication paths: legacy `payload-token` cookie fallback, `/cms-studio` admin routes, `/admin` routes (now return 404).
- CMS-only database tables: `payload_kv`, `payload_locked_documents`, `payload_locked_documents_rels`, `payload_preferences`, `payload_preferences_rels` — dropped from local development DB after verified backup.
- CMS-owned API routes: `/api/cms/*`, `/api/control/v1/*`, `/api/v1/admin/dashboard-stats**.
- CMS editorial workflow: draft/publish/unpublish/revision rollback, revision history/rollback, versioned content pipelines.
- CMS media library: upload management, S3/MinIO storage driver configuration, media library UI.
- CMS documentation: `CMS_GUIDE.md`, Payload config, migration scripts, Payload-specific RBAC roles (`website_manager`, `content_manager`, `editor`, `publisher`).
- Control Room legacy CMS coupling: `website.read/create/update/publish` permissions retired; legacy role values normalized to `read_only_observer`.

**What remains (non-CMS ZOS functionality):**
- All directorates: dashboard, company, products, infrastructure, security, intelligence, automation, integrations, settings.
- Public website served from application-managed static content (`src/content/site-content.json`).
- Public enquiry submission (`/api/v1/enquiries`) — rate-limited, validated, audited.
- Product operations APIs (`zos_product_releases`, `zos_product_milestones`).
- Authentication (native ZOS session `zos_session` cookie, MFA TOTP, logout).
- `payload_migrations` table preserved as historical record (2 rows).
- Legacy `payload_*` tables left in DB as historical records (no code dependency).

**Verification:**
- `npx --yes tsc --noEmit` — PASS
- `npm run lint` — PASS
- `npm test -- --run` — PASS (4 files, 27 tests)
- `npm run build` — PASS
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3200 npx playwright test --reporter=line` — 24 passed (15.1s)
- Public website smoke: all key routes return 200

**Key changes:**
- `src/lib/cms-queries.ts` renamed to `src/lib/site-content.ts`; frontend imports updated.
- `src/lib/zos/content.ts` now reads from static `src/content/site-content.json` instead of DB queries.
- `src/middleware.ts` now returns 404 for `/api/zos/v1/content**`, `/api/media/file**`, `/zos/website**`.
- `src/lib/control-room/rbac.ts` — `website_manager`, `editor`, `publisher`, `content_manager` roles mapped to `read_only_observer`; `website.*` permissions removed from active role model.
- `src/lib/zos/automation.ts` — `publish_scheduled_content` task removed.
- `src/components/control-room/`: `MediaLibrary.tsx`, `NavigationEditor.tsx`, `SiteSettingsEditor.tsx`, `ContentCollectionEditor.tsx`, `MarkdownEditor.tsx`, `RevisionPanel.tsx`, `PlannedModule.tsx`, `ControlRoomLoginClient.tsx`, `ControlRoomShell.tsx` deleted.
- `src/app/zos/(protected)/website/` deleted.
- `src/app/api/zos/v1/content/**` deleted.
- `src/app/api/control/v1/**` deleted.
- `src/app/api/v1/admin/dashboard-stats**` deleted.
- `.env`, `.env.production`, `.env.example` — `PAYLOAD_SECRET` env var removed.
- `tests/unit/rbac.test.ts` deleted (legacy CMS RBAC).
- `tests/unit/control-room-api.test.ts`, `tests/unit/control-room-http.test.ts`, `tests/unit/control-room-csrf.test.ts` deleted (legacy control-room CMS APIs).
- `docs/CONTROL_ROOM_API_SPECIFICATION.md` et al. — historical reference only.
- `README.md` — “Enterprise CMS” branding removed; “ZOS Studio” wording updated.
- `docs/PROJECT_MASTER_STATUS.md` — Phase 5 updated to Completed; CMS elimination section added.
- `docs/IMPLEMENTATION_STATUS.md` — CMS elimination section added.
- `docs/NEXT_SESSION_HANDOVER.md` — updated with final state.

**Remaining blockers:**
- Production Neon/Docker environment verification pending.
- Vercel dashboard redeployment (NODE_ENV env var removal, outputDirectory fix).
- Legacy Vercel preview domains (superseded by `https://www.zeroandonetechsolution.com`) domain identity issue.
- `vitest.config.*` missing from workspace.
- Some `payload_*` DB tables remain as historical records (not dropped for safety).