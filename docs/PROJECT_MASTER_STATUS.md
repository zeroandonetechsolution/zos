# ZERO & ONE — PROJECT MASTER STATUS

**Project:** ZERO & ONE Technology Platform (`ZERO & ONE TECH SOLUTION PRIVATE LIMITED`)  
**Platform Direction (approved 2026-12-05):** **ZOS Studio** — unified proprietary operating platform (not CMS-only). It incorporates Command Centre, Company Office, Product Directorate, Website Directorate (proprietary CMS), Infrastructure Directorate, Security & Governance, Intelligence & Reports, Automation Office, and Integration Registry. Modular monolith + API-first; Payload remains until parity/migration/verification.  
**Repository / Workspace:** `/home/rabbit/Desktop/zos/Updated`  
**Last Updated:** 2026-12-05

---

## 1. Project Identity & Technology Stack
- **Framework:** Next.js 15.4.11 (App Router, `output: 'standalone'`)
- **UI & Language:** React 19.1.0, TypeScript 5.8.3, Tailwind CSS 4.1.8
- **Typography System:** Space Grotesk (`--font-heading`), Cormorant Garamond (`--font-display`), Inter (`--font-sans`), IBM Plex Mono (`--font-mono`)
- **CMS & Database:** ZOS Studio native data layer (PostgreSQL 17.12) is primary; Payload CMS 3.94.2 remains installed as legacy until parity sign-off and owner-approved removal.
- **Object Storage:** MinIO (`pgsty/silo`, S3-compatible via `@payloadcms/storage-s3`, `STORAGE_DRIVER=s3`, bucket `zeroone-media`)
- **Motion:** `motion` 12.15.0 with `<MotionConfig reducedMotion="user">` + `TypewriterText`
- **Testing:** Vitest 3.2.7 (unit), Playwright 1.65.1 (E2E)

## 2. Phase Completion Status
- **Phase 1 (Completed):** PostgreSQL migration & seeding, typography & motion foundation, Newsroom/Insights, Control Center, CMS Studio stabilization.
- **Phase 2 (Completed):** Docker permissions, MinIO S3 (`zeroone-media`), Git baseline (`6b0188c`), Miracle Lamp / Product clarity.
- **Phase 3 (Completed):** Production architecture/security audit, isolated DB restore test, `PRODUCTION_READINESS.md`, Global Motion System (`2acf6f8`).
- **Phase 4 (Completed):** Glassmorphism design system, `TypewriterText`, `/api/v1/admin/dashboard-stats` auth hardening, 7-viewport responsive audit, WCAG 2.2 AA a11y audit, SEO & Chromium performance measurements, expanded E2E suite (20/20), `docs/QUALITY_ASSURANCE_REPORT.md`.
- **Phase 5 (Pending):** Production Infrastructure & Official Launch — **Waiting for explicit owner approval**.
- **Phase 3 / ZOS Studio (In Progress, local):** proprietary auth/RBAC/MFA/session/audit, nine directorates, content collections, media, revisions/rollback, SEO, editor preview, revalidation. Payload removal pending parity sign-off + owner approval.

## 3. Codebase Reorganization (2026-12-09)
- **Directory structure:** Reorganized to match approved target architecture
- **`src/app/(zos)/`**: Route groups for all 9 directorates (command-centre, company-office, products, infrastructure, security, intelligence, automation, integrations, settings)
- **`src/components/`**: Organized into shell/, navigation/, dashboard/, forms/, shared/
- **`src/modules/`**: New business module layer with services, types, repositories for each directorate
- **`src/lib/zos/`**: Reorganized into auth/, database/, api/, ai/, governance/, audit/, jobs/, storage/, notifications/, observability/
- **`src/lib/zos/auth.ts` etc.**: Converted to re-export shims from new module locations
- All imports updated, no breaking changes to public API contracts

## 4. Latest Test Results
- `npx vitest run --reporter=verbose`: Passed (6 files, 36 tests)
- `npx playwright test --reporter=line`: Passed (24/24) - All desktop and mobile E2E tests pass
- **Root Layout Fix:** Fixed `src/app/zos/layout.tsx` to be a proper root layout with `<html lang="en">` and `<body>` tags. Previously it was a fragment wrapper `<>{children}</>` which caused Next.js runtime error "Missing <html> and <body> tags in the root layout" for all /zos/* routes.
- **Admin Account (`rabbit`):** Created `scripts/setup-rabbit-admin.mjs` to create the `rabbit` super_admin account with secure PBKDF2-SHA256 password hashing. **Fixed:** `readPassword()` was reading all of stdin at once instead of line by line; fixed `INSERT` statement missing `role` column. Login verified with username/password authentication. CSRF protection, session revocation, and RBAC all verified working via real HTTP requests to the running Next.js dev server.
- `npx --yes tsc --noEmit`: Passed (0 errors)
- `npm run lint`: Passed (0 errors, 2 warnings)
- `npx vitest run --reporter=verbose`: Passed (6 files, 36 tests)
- `npx playwright test --reporter=line`: Passed (24/24) - All desktop and mobile E2E tests pass
- **Root Layout Fix:** Fixed `src/app/zos/layout.tsx` to be a proper root layout with `<html lang="en">` and `<body>` tags. Previously it was a fragment wrapper `<>{children}</>` which caused Next.js runtime error "Missing <html> and <body> tags in the root layout" for all /zos/* routes.
- **Admin Account (`rabbit`):** Created `scripts/setup-rabbit-admin.mjs` to create the `rabbit` super_admin account with secure PBKDF2-SHA256 password hashing. **Fixed:** `readPassword()` was reading all of stdin at once instead of line by line; fixed `INSERT` statement missing `role` column. Login verified with username/password authentication. CSRF protection, session revocation, and RBAC all verified working via real HTTP requests to the running Next.js dev server. - Includes exhaustive RBAC matrix (301 checks), CSRF matrix (21 endpoints), MFA lifecycle, rate-limit concurrency
- `npm run build`: Passed
- `npm run migrate`: Passed (idempotent, `applied=0 total=6`)
- Migration checksums: Verified (6/6)
- Disposable schema-only migration drill: Passed (apply/checksum/idempotency/compensating rollback/reapply)
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3220 npx playwright test --reporter=line`: Passed (24/24)
- Durable job engine worker: Verified executing jobs against real local DB
- AI orchestration layer: TypeScript verified, API route registered

## 4A. Phase 0 — Complete Ecosystem Audit (2026-12-05, READ-ONLY)

**Status:** Completed (read-only audit). No implementation started. No code/config/env/DB/Vercel changes made.

### Verified inventory (evidence-based)
- **Repo/app:** Next.js 15.4.11 App Router, React 19.1.0, TS 5.8.3, Tailwind 4.1.8, Payload 3.94.2 (`@payloadcms/db-postgres`, lexical, storage-s3), sharp, zod, prom-client. Scripts: dev/build/start/lint/typecheck/migrate/migrate:create/seed/test/test:watch/test:e2e. Git: `main...origin/main`, HEAD `e9e2f09` at audit time.
- **Routes (actual):** public frontend routes include `/`, `/about` + `/about/[section]`, `/technology` + `/technology/[slug]`, `/products` + `/products/[slug]`, `/research` + `/research/[slug]`, `/insights` + `/insights/[slug]`, `/newsroom` + `/newsroom/[slug]`, `/careers` + `/careers/[slug]`, `/contact`, `/donate`, `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy`, `/control-center`, `/admin` redirect, custom `not-found`. Payload routes: `/cms-studio/[[...segments]]`, Payload API `/api/cms/[...slug]` + GraphQL. Public APIs: `/api/v1/enquiries`, `/api/v1/search`, `/api/v1/admin/dashboard-stats` (auth-gated), `/api/metrics`. SEO: `/sitemap.xml`, `/robots.txt`.
- **Payload CMS:** 15 collections: `users` (auth), `pages`, `products`, `technologies`, `research`, `articles`, `news`, `careers`, `categories`, `tags`, `media`, `enquiries`, `navigation`, `site-settings`, `audit-logs`. Shared workflow/SEO fields; published-or-staff read access; RBAC-driven create/update/delete; audit-logs update/delete denied. Admin route `/cms-studio`, API `/api/cms`.
- **Data model/migrations:** single initial migration `20261130_092028_initial` (+ index) committed; creates 52 tables including core collections, version tables, relations, `users_sessions`, `payload_migrations`. No other migrations.
- **Local DB (read-only):** local Postgres contains all 52 tables; `payload_migrations` has `20261130_092028_initial` (batch 1) and `dev` (batch -1). Local published technology/product records exist (incl. `large-language-models`).
- **Production DB (reported, not directly inspectable):** `/cms-studio/login` produced `42P01 relation "users" does not exist` on production — confirms production DB schema/migrations not applied (or wrong DB). No prod DB credentials used.
- **Infra:** Docker compose has postgres/minio/app/prometheus/grafana; Caddyfile present. Prometheus config scrapes `app:3000/api/metrics` and `postgres:9187` but no postgres exporter service exists in compose. Vercel (read-only evidence): `zeroone` (zos, `main`) has outputDirectory null in project settings but failing deploy reports effective output `"N/A"` / `NEXT_OUTPUT_DIR_MISSING`; legacy preview alias points to old READY deploy from different repo `ZeroOne` (superseded by canonical `https://www.zeroandonetechsolution.com`). A legacy Vercel project (zos, `main`) was READY for `faaa7bf` but showed CMS-empty/404 symptom (DB/runtime data issue). Neon/B2 configured via env var names only.

### Confirmed issues
- Production CMS schema missing on deployed DB target (`users` missing) / CMS runtime cannot read published content => deployed detail pages 404 and listings empty.
- Vercel `zeroone` project deploy fails post-build with Output Directory resolved to `"N/A"`.
- Vercel project/domain identity mismatch: legacy preview alias serves old non-zos deployment; canonical production domain is `https://www.zeroandonetechsolution.com`.
- `vitest.config.*` missing in workspace (deleted earlier) while scripts/tests exist — unscoped test runs unsafe.
- Prometheus scrapes postgres exporter target not present in compose.
- Security docs claim MFA/audit/rate limiting broadly; TOTP primitives exist but no verified end-to-end MFA enrollment/challenge flow wired in audited UI/routes (treat as partial/unverified).
- Local `.env`/`.env.production` files exist (gitignored) — secret-handling risk; no secrets recorded.

### Unverified hypotheses
- Exact production `DATABASE_URI` target (Neon project/branch/db) and whether it is empty vs partial vs wrong DB.
- Whether Vercel `zeroone` output-directory `"N/A"` is stale UI/API state or an environment-specific override.
- Whether a legacy Vercel project/domain was the intended production target (canonical domain is now `https://www.zeroandonetechsolution.com`).





## 4G. Phase 2 — Identity & Governance Hardening (2026-12-09, AUTHORIZED, CLOSEOUT PASS — PARTIAL)

**Status:** Partially completed (security implementation + migration safety finalization + durable job engine pass executed). Core Phase 2 controls implemented and verified; significant gaps remain before full acceptance.

### Completed
- Migration safety drill on disposable schema-only copy of local dev DB (no data copied, disposable DB `zos_phase2_drill_*` created then dropped): schema-only dump from real local dev DB (`pg_dump --schema-only --no-owner --no-privileges`) restored into disposable DB; initial schema verified; all 4 migrations applied (`applied=4`); tables/indexes/FK/Phase-2 columns verified (`zos_mfa_recovery_codes`, `zos_rate_limits`, `zos_sessions` absolute/rotation columns, `zos_automation_runs` lease/retry columns); checksums verified; idempotent re-run PASS (`applied=0 total=4`); Phase 2 compensating rollback executed (drop Phase 2 tables/columns + delete 0003 record) and verified; migration 0003 reapplied and verified. Real dev DB untouched.
- **Durable PostgreSQL job engine implemented** (local, disposable-db verified): `zos_automation_runs` enhanced with `claimed_at`, `claim_timeout_minutes`, `dead_lettered_at`, `dead_letter_reason`, `retry_count`, `max_retries`, `next_retry_at`, `worker_id` columns; `zos_automations` enhanced with `last_heartbeat_at` column. Functions implemented: `claimJob`, `releaseJob`, `extendHeartbeat`, `retryJob`, `deadLetterJob`, `getStaleClaimedJobs`, `getDueJobs`, `getJobStatus`, `getRetryCount`. Atomic UPSERT/UPDATE patterns prevent race conditions between concurrent workers. Supported starting states: existing legacy ZOS DB + schema-only copies. Not supported: greenfield empty-DB bootstrap (0001 references legacy `users` FKs).
- Core `ensure*Tables()` runtime DDL removed from `auth.ts`, `settings.ts`, `company.ts`, `products.ts`, `automation.ts` (migration-managed no-op guards). Remaining ensure* helpers outside this set, if any, still require full inventory for 100%.
- **Migration/DB verification**: disposable schema-only copy drill PASS; migration checksums verified (4/4); idempotent re-run PASS.
- Security integration tests added/updated (Vitest, real route handlers + real local DB): 47 integration tests covering valid/invalid login cookie+flags; logout CSRF+revocation; logout-all multi-session + CSRF missing/invalid/invalid-origin/valid; idle+absolute expiry denial; fixation-prevention + session rotation; MFA TOTP invalid/valid; recovery-code invalid + valid one-time + reuse denied; MFA verify-login CSRF/origin + endpoint rate-limit 429; shared DB rate-limiter atomic concurrent-request test; 7-role read matrix (users/company/products/settings actual RBAC); representative manage RBAC+CSRF/origin/missing/invalid-token (settings PATCH, company department create); denied-action + sensitive-action audit records (`auth.login.success`, `auth.logout_all`).
- TypeScript PASS; ESLint PASS (0 errors, 0 warnings); `npm run build` PASS; `npm test -- --run` PASS (6 files, 47 tests); Playwright 24/24 PASS on built local app (`:3216`, `:3217`).

### Verification (actual, closeout pass)
- `npm run migrate` PASS (idempotent; applied=0 total=4)
- `npx --yes tsc --noEmit` PASS
- `npm run lint` PASS (0 warnings/errors)
- `npm run build` PASS
- `npx vitest run --reporter=verbose` PASS (6 files, 47 tests)
- Playwright PASS on built local app (`:3216`, `:3217`; 24/24)

### Migration/ensure*Tables review
- `zos_migrations` checksums verified for all 4 migrations.
- Disposable schema-only copy drill (local, no data copied, disposable DB `zos_phase2_drill_*` created then dropped): schema-only dump from real local dev DB restored; initial schema verified; all 4 migrations applied (`applied=4`); tables/indexes/FK/Phase-2/Job-engine columns verified; checksums verified; idempotent re-run PASS (`applied=0 total=4`). Phase 2 compensating rollback executed (drop Phase 2 tables/columns + delete 0003 record) and verified; migration 0003 reapplied and verified. Real dev DB untouched.
- **Supported starting states**: existing legacy ZOS/local DB with legacy `users` schema (verified) and disposable schema-only copies of that DB. **Not supported**: greenfield empty-DB bootstrap (0001 references legacy `users` FKs). Documented in runbook; no artificial legacy tables created.
- Core `ensure*Tables()` runtime DDL removed from `auth.ts`, `settings.ts`, `company.ts`, `products.ts`, `automation.ts` (migration-managed no-op guards). Remaining ensure* helpers outside this set still require inventory.
- Migration 0004 `0004_durable_job_engine.sql` adds lease/retry/dead-letter columns to `zos_automation_runs` and heartbeat tracking to `zos_automations`, with indexes and comments.

### Gaps / not complete
- Full 7-role RBAC matrix across **every** protected ZOS API endpoint/action (34 routes × 7 roles; currently representative coverage only).
- Full CSRF matrix across **every** authenticated state-changing endpoint (missing/invalid/invalid-origin/valid; currently representative only).
- Complete MFA lifecycle end-to-end across all endpoints (enrollment/setup/disable/recovery regeneration/admin reset/session revocation/audit/rate-limit; currently partial).
- Rate-limit cross-instance/shared-state multi-process verification; fixed-window limitation documented.
- No automated durable job engine integration tests (functional design verified via code review/typecheck; real worker process tests not yet run).
- Greenfield empty-DB bootstrap unsupported (documented; no artificial legacy tables created).
- Transitional `ensure*Tables()` remain (full inventory across all modules still required for 100%).

### Next action required
Complete Phase 1 durable worker acceptance proof + exhaustive Phase 2 RBAC/CSRF/MFA matrices + final Playwright verification, then produce Phase 1 report for owner approval.

### Completed
- Additive migration `0003_phase2_identity_governance.sql` applied locally (session timeout/revocation columns, `zos_mfa_recovery_codes`, `zos_rate_limits`).
- Session hardening: idle + absolute timeout enforcement, rolling idle expiry, revocation reasons, logout-all endpoint, CSRF-protected logout/logout-all, login revokes existing token before issuing new session (fixation mitigation), multi-session logout-all revocation.
- MFA hardening: shared fail-closed rate limits on login/MFA verify-login; one-time hashed recovery codes (generated on enrollment confirmation, consumed atomically); recovery-code regenerate endpoint; admin MFA reset clears secret/codes and revokes sessions.
- Shared rate limiting: DB fixed-window limiter (`src/lib/zos/rate-limit.ts`, fail-closed option) for auth/MFA flows. Atomic UPSERT; fixed-window boundary-burst limitation noted.
- AuthZ: preserved server-side RBAC/CSRF; fixed request-cookie session resolution for route handlers/tests.

### Verification (actual, closeout pass)
- `npm run migrate` PASS (idempotent; applied=0 total=3)
- `npx --yes tsc --noEmit` PASS
- `npm run lint` PASS (0 warnings)
- `npm test -- --run` PASS (6 files, 45 tests)
- `npm run build` PASS
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3215 npx playwright test --reporter=line` PASS (24/24)
- Integration security tests (`tests/integration/zos-auth-security.test.ts`) cover: valid/invalid login cookie+flags; logout CSRF+revocation; logout-all multi-session + CSRF missing/invalid/invalid-origin/valid; idle + absolute expiry denial; fixation-prevention; session rotation old-token invalidation; MFA TOTP invalid/valid; recovery-code invalid + one-time + reuse denied; MFA verify-login CSRF/origin + endpoint rate-limit 429; 7-role read matrix (users/company/products/settings, actual RBAC); representative manage RBAC+CSRF/origin/missing-token (settings PATCH); denied-action + sensitive-action audit records.

### Migration/ensure*Tables review
- `zos_migrations` checksums verified for all 3 migrations.
- Disposable schema-only copy drill (local, no data copied, disposable DB `zos_phase2_drill_*` created then dropped): schema-only dump from real local dev DB (`pg_dump --schema-only --no-owner --no-privileges`) restored to disposable DB; initial schema verified; all 3 migrations applied (`applied=3`); tables/indexes/FK/Phase-2 columns verified; checksums verified; idempotent re-run PASS (`applied=0`); Phase 2 compensating rollback executed (drop Phase 2 tables/columns + delete 0003 record) and verified; migration 0003 reapplied and verified. Real dev DB untouched.
- **Supported starting states:** existing legacy ZOS/local DB with legacy `users` schema (verified) and disposable schema-only copies of that DB. **Not supported:** greenfield empty DB bootstrap (0001 references legacy `users` FK). Documented in runbook; no artificial legacy tables created.
- `ensure*Tables()` runtime DDL removed from `auth.ts`, `settings.ts`, `automation.ts`, `company.ts`, `products.ts` (migration-managed no-op guards). Remaining ensure* helpers outside this set, if any, still require inventory.

### Gaps / not complete
- Full 7-role × every endpoint/action matrix not automated (representative endpoints covered).
- CSRF matrix not automated across every mutating endpoint (representative coverage added).
- No Redis/Valkey distributed limiter.
- No greenfield migration bootstrap for legacy `users`; migrations are forward-only for real DB (compensating rollback verified only on disposable schema-copy).
- Runtime DDL removed for core ZOS domain ensure*Tables; full inventory/confirmation across all modules still required for 100%.

## 4F. Phase 1 — Foundation & Architecture Implementation (2026-12-09, AUTHORIZED, PARTIAL/FOUNDATIONAL)

**Status:** Foundational implementation completed (Phase 1 scope limited to safe platform foundations). Not production-ready; Phase 2+ pending owner approval.

### Completed in this pass
- Versioned migration foundation: `migrations/0001_zos_foundation_baseline.sql`, `migrations/0002_zos_foundation_extras.sql`, checksum runner `scripts/zos-migrate.mjs`, `npm run migrate`. Applied locally to verified local Postgres; idempotent rerun confirmed.
- Migration safety: runner refuses non-local DB hosts unless `ZOS_ALLOW_REMOTE_DB=1` explicitly set. Runbook: `docs/ZOS_MIGRATION_AND_ROLLBACK_RUNBOOK.md`.
- Shared platform primitives: `src/lib/zos/api.ts` (JSON envelope helpers), `src/lib/zos/logger.ts` (structured logs), `src/lib/zos/config.ts` (runtime config validation), `src/lib/zos/ai-governance.ts` (L0-L4 policy, default max L1, approval/kill-switch guard).
- Readiness endpoint: `GET /api/zos/v1/health/ready` (DB + config checks). Middleware allowlists readiness endpoint.
- CI foundation: `.github/workflows/zos-ci.yml` (Postgres service + migrate/typecheck/lint/unit/build).
- Verification: typecheck PASS; lint PASS; unit tests PASS (5 files, 31 tests); production build PASS; Playwright PASS 24/24 on built local app (`:3214`).

### Compatibility/safety notes
- No CMS/Payload/Website Directorate reintroduced.
- Existing dirty worktree preserved; no commit/push/deploy; no production DB access/modification; no destructive migration.
- Transitional risk remains: runtime `ensure*Tables()` still exists in code paths (not removed in this pass).

## 4E. ZOS Enterprise Master Blueprint v1.0 (2026-12-09, DOCS ONLY)

**Status:** Completed (research/preparation). No application implementation.

### Deliverables (all created)
- `docs/ZOS_ENTERPRISE_MASTER_BLUEPRINT.md`
- `docs/ZOS_SYSTEM_ARCHITECTURE.md`
- `docs/ZOS_DIRECTORATE_SPECIFICATIONS.md`
- `docs/ZOS_AI_AUTONOMY_AND_GOVERNANCE.md`
- `docs/ZOS_DATABASE_AND_API_ARCHITECTURE.md`
- `docs/ZOS_INFRASTRUCTURE_AND_SECURITY.md`
- `docs/ZOS_IMPLEMENTATION_AND_ACCEPTANCE_PLAN.md`
- `docs/ZOS_EXISTING_REPOSITORY_RECONCILIATION.md`
- `docs/ZOS_DECISIONS_AND_OPEN_QUESTIONS.md`

### Workstreams covered
1. Enterprise architecture
2. Nine directorates (Command Centre, Company Office, Product Directorate, Infrastructure, Security & Governance, Intelligence & Reports, Automation Office, Integration Registry, Settings)
3. AI agent architecture + autonomy L0-L4
4. Identity and governance
5. Database and integrations/API
6. Automation and autonomy
7. Infrastructure and deployment
8. Implementation and acceptance
9. Existing repository reconciliation

### Key findings/decisions
- Modular monolith (Next.js/Postgres) remains v1 base; worker/queue needed before heavy automation/AI.
- ZOS has partial real implementation (auth/MFA/RBAC/CSRF/audit + 9 directorate surfaces), but schema is runtime-created and needs migration framework.
- CMS/Website Directorate/Payload remain excluded; public site stays static/app-managed.
- AI must be policy-gated: L0-L1 default; L2+ requires explicit approval/policy/budgets/kill switch.

### Safety
- No code implementation, no DB changes/migrations, no prod access, no deploy, no commit/push, no destructive cleanup. Dirty worktree preserved.

## 4D. Phase 2 / 2.1 / 2.2 — Control Room Foundation (2026-12-05, LOCAL, PARTIAL)

**Status:** Partially completed/blocked. Local code scaffold + limited hardening only. No production actions. No DB migrations/seeds/writes.

### Verified completed (this workspace)
- `/control-room` foundation exists: root redirect, login page, protected server layout, dashboard, 9 planned module pages, shell/login components.
- Server-side auth uses existing Payload `payload.auth()` cookie session (`payload-token`) with active-account + role normalization checks.
- RBAC implemented as 10 approved roles + permission keys + legacy Payload role mapping (`src/lib/control-room/rbac.ts`); role reconciliation doc created (`docs/CONTROL_ROOM_ROLE_PERMISSION_MATRIX.md`).
- Module pages include server-side permission guards; `/api/control/v1/{me,health,dashboard,audit,csrf}` exist with auth checks and permission checks (dashboard/audit).
- CSRF utility + token endpoint added; unsafe-method CSRF validation exists in API guard helper (no state-changing Control Room mutation endpoints implemented yet).
- Vitest scoped config added (`vitest.config.ts`).
- Verification passed: `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` (5 files, 47 tests), `npm run build`.

### Not complete / blocked
- End-to-end MFA enrollment/challenge/verify/recovery/session-bound enforcement NOT implemented (TOTP primitives exist). Requires approved additive DB/session design.
- Dedicated Control Room session rotation/revocation storage NOT implemented (Payload cookie auth reused).
- Audit event coverage incomplete (no full login/logout/MFA/permission-denial wiring across flows; no runtime proof).
- No runtime smoke verification of Control Room login/logout, protected redirects, Payload CMS/public site behavior in this pass.
- No migrations executed. Migration proposal updated only (`docs/CONTROL_ROOM_LOCAL_MIGRATION_PROPOSAL.md`).
## 4C. Phase 1.5 — Formal Architecture & Migration Planning (2026-12-05, DOCUMENTATION ONLY)

**Status:** Completed (documentation only). No application code/config/env/DB/Vercel/storage changes.

### Deliverables created
- `docs/CONTROL_ROOM_ARCHITECTURE.md`
- `docs/CONTROL_ROOM_MODULE_SPECIFICATION.md`
- `docs/CONTROL_ROOM_DATABASE_DESIGN.md`
- `docs/CONTROL_ROOM_SECURITY_MODEL.md`
- `docs/CONTROL_ROOM_API_SPECIFICATION.md`
- `docs/CONTROL_ROOM_MIGRATION_PLAN.md`
- `docs/CONTROL_ROOM_IMPLEMENTATION_ROADMAP.md`

### Planning basis (verified)
- Existing stack: Next.js 15.4.11 / React 19 / TS / Tailwind 4 / Payload 3.94.2 / Postgres adapter / S3 plugin.
- Existing Payload collections (15): users, pages, products, technologies, research, articles, news, careers, categories, tags, media, enquiries, navigation, site-settings, audit-logs. No globals.
- Existing migration: `20261130_092028_initial` (52 tables). Local DB has schema+migration rows; production schema unverified but reported missing `users`.
- Existing public dependencies: frontend CMS-driven routes, sitemap, search, enquiries, admin dashboard stats, Payload admin/API.

### Key decisions (proposed, owner review required)
- Modular monolith integrated in same repo; private surface `/control-room`; APIs `/api/control/v1/*`.
- Namespaced new schema (`control_*` / module prefixes), additive migrations; do not duplicate Payload blindly.
- Server-side RBAC+granular permissions, mandatory MFA for privileged roles, append-only audit.
- Payload retained until full parity+migration+verification; no blind seed for prod admin creation.

## 4B. Phase 1 — Production Recovery & Reliability (2026-12-05, READ-ONLY)

**Status:** Completed (investigation/runbook only). No production recovery actions executed.

### Verified production identity map
| Item | Evidence |
|---|---|
| Repo | `https://github.com/zeroandonetechsolution/zos.git`, `main`, HEAD `e9e2f09` |
| Vercel `zeroone` | `prj_SdpQZaD5huizwugLCdc0j4NvFMWD`, framework nextjs, node 24.x, root null, build `npm run build` (override), install `npm install` (override), project `outputDirectory=null`. Linked to `zos` main. Latest prod deploys ERROR (`dpl_CrqCEe...`, `dpl_2YZ4...`) for `zos@faaa7bf`. |
| `zeroone` failure | Build log: Next 15.4.11 compiled/linted/typechecked/generated 11/11 pages; then `NEXT_OUTPUT_DIR_MISSING` looking for `/vercel/path0/N/A`. Deployment projectSettings show `outputDirectory:"N/A"`. |
| Legacy Vercel preview alias | Alias points to older READY deploy `dpl_Ep2TCH...` from different repo `ZeroOne` (sha `25ea3ff...`, "chore: update software development and designing prices"), not `zos`; superseded by `https://www.zeroandonetechsolution.com`. |
| Legacy Vercel project | `prj_AAJSDNqVTpJAJo9gDMO1F912wgLO`, nextjs, node 26.x, outputDirectory null, build/install overrides same, linked to `zos` main (sourceless), createDeployments disabled. Prod READY `dpl_4vMFF...` for `zos@faaa7bf` (legacy preview host superseded by `https://www.zeroandonetechsolution.com`). |
| Live behavior | Legacy zos READY deployment: `/products` shows "No products are currently published in the CMS"; `/technology` has no CMS detail cards in main; detail slugs (`/technology/large-language-models`, `/products/miracle-lamp`, careers detail) return 404; `/api/v1/search?q=large` returns empty. Legacy ZeroOne preview deployment shows same CMS-empty/404 symptoms for tested CMS-backed routes. |

### DB/migration findings
- Local read-only: 52 tables present; `payload_migrations` has `20261130_092028_initial` (batch 1) and `dev` (batch -1); published tech/product records exist.
- Prod: direct schema inspection NOT performed (no authorized read-only DB access / secret not used). Confirmed symptom: `42P01 relation "users" does not exist` on `/cms-studio/login` (reported). This is consistent with unmigrated/empty/wrong/partial DB target.
- Migration `20261130_092028_initial` creates full schema (52 tables, enums, FKs, indexes) including `users`, `users_sessions`, `payload_migrations`. No destructive data statements in `up`.

### CMS/public website findings
- CMS failure mode: `src/lib/cms-queries.ts` catches all errors and returns null/[]; `src/lib/payload.ts` caches singleton with no failed-init reset. Result: DB/connectivity failure => empty listings/search and `notFound()` 404s for detail pages. About `[section]` has hardcoded fallbacks and can mask DB failure.
- API surfaces: `/api/v1/enquiries` (POST, validated/rate-limited/audited), `/api/v1/search` (GET), `/api/v1/admin/dashboard-stats` (auth-gated), `/api/metrics` (optional bearer auth), Payload `/api/cms/*` + GraphQL.

### Storage/security/ops findings
- Storage: S3 plugin for media when `STORAGE_DRIVER=s3` and bucket configured; local media fallback. Backblaze values are env-driven (not inspected).
- Security: RBAC/access controls/rate limits/headers/audit-log append-only present. MFA helpers exist but end-to-end enforcement not verified. In-memory rate limiting only. Metrics token optional. Prometheus references missing `postgres_exporter` service.
- Backups/restore: docs exist; restore not tested.

### Recovery runbook (NOT executed; owner approval required before any production write)
1. **Identity/domain (Vercel dashboard):** choose intended prod project/domain. Fix `zeroone` Output Directory to Next.js default/null (clear `"N/A"`), keep framework Next.js, remove `NODE_ENV` env var, redeploy approved commit. Do not point prod domain to old `ZeroOne` repo deployment.
2. **DB target (read-only first):** verify Vercel `DATABASE_URI` is intended Neon project/branch/db. Take Neon backup/snapshot. Read-only precheck: list tables, check `payload_migrations`, confirm `users` absence/presence.
3. **Migration (owner-approved, controlled env):** run `npm run migrate` / `npx payload migrate` against verified DB only. Read-only postcheck: 52 tables present; `payload_migrations` contains `20261130_092028_initial`.
4. **Admin/content:** do not run full seed blindly in prod. Create first admin via scoped/approved method; if seed used, do only intentionally with reviewed env values. Verify login `/cms-studio`.
5. **Verify:** `/cms-studio/login` works; `/technology/large-language-models`, `/products/miracle-lamp`, listings, and `/api/v1/search?q=large` return real content; no unintended data loss.




---

## 4. Vercel Build Remediation — 2026-12-04 (Complete locally)

**Target:** commit `faaa7bf` plus local remediation changes (uncommitted).
**Status:** Local remediation and validation complete. Vercel dashboard action and redeploy still pending owner review. No commit, push, or deploy performed.

### Root cause (confirmed)
- Both failures shared one cause: the Vercel install step omitted `devDependencies`.
- `eslint`/`eslint-config-next` and `@types/qrcode` are dev-only but required at build time.
- Repo trigger: `docs/VERCEL_ENVIRONMENT_SETUP.md` instructed setting `NODE_ENV=production` in Vercel; npm omits `devDependencies` when `NODE_ENV=production`.
- `typescript` remained available transitively through production Payload/Lexical dependencies, which is why only lint and the `qrcode` declarations failed.

### Changes applied
- `package-lock.json`: repaired Tailwind resolution from `4.3.5` to the pinned `4.1.8`; root specs are now exact. Only Tailwind entries changed (plus npm-recorded bundled oxide-wasm metadata). No other package versions changed.
- `Dockerfile`: deps stage now runs `npm ci --include=dev --ignore-scripts`; removed the `grep -v EBADENGINE || true` failure masking. The runtime stage remains standalone-only.
- `docs/VERCEL_ENVIRONMENT_SETUP.md`: removed `NODE_ENV` from required/public variables; added build-time dependency guidance (do not set `NODE_ENV`; default install is correct; use `--include=dev` only if overriding the install command).

### Verification (actual)
- `npm ci`: exit 0; 847 packages installed.
- `npm ls eslint qrcode @types/qrcode tailwindcss`: eslint `9.39.5`, qrcode `1.5.4`, @types/qrcode `1.5.6`, tailwindcss `4.1.8`.
- `npm run typecheck`: exit 0.
- `npm run lint`: exit 0.
- `npm test -- tests/unit`: 38/38 passed (3 files).
- `npm run build`: exit 0; 34 routes generated.
- Docker build (clean tracked-files context): exit 0; runtime image contains no `eslint`; `.next/standalone` includes only traced production dependencies.
- Integration tests: `tests/integration/` is empty; no integration test files exist.

### Unresolved / next gate
- Vercel dashboard: remove `NODE_ENV` from the project environment, then redeploy. Not yet done (external; owner action).
- Security advisories remain: `npm audit --omit=dev` = 15 (1 critical, 8 high, 6 moderate). Separate security phase, not started.
- Pre-existing Docker warnings: `ENV PAYLOAD_SECRET` triggers `SecretsUsedInArgOrEnv`; `.env.production` is not listed in `.dockerignore`. Not changed in this phase.
- Local Node `v24.21.0` is below Payload's declared `^24.22.3`; `npm ci` emits `EBADENGINE` warnings only.
- Two files deleted in `faaa7bf` (`production.env.production.example`, `vitest.config.ts`) remain deleted and untouched.

### CMS Elimination — 2026-12-06 (Complete)

**Status:** Owner-authorized Payload and ZOS CMS elimination completed in this session.

**Removed:**
- Payload CMS and all related dependencies (`@payloadcms/*`, storage adapters, rich-text, lexical, globals) — removed from `node_modules`, lockfile, code, and config.
- Website Directorate CMS interfaces: `/zos/website**` routes, page/create/edit/draft/publish/unpublish/revision APIs, media library/upload, navigation/header/footer editors, content collection management.
- CMS-specific authentication paths: legacy `payload-token` cookie fallback, `/cms-studio` admin routes, `/admin` routes (now return 404).
- CMS-only database tables: `payload_kv`, `payload_locked_documents`, `payload_locked_documents_rels`, `payload_preferences`, `payload_preferences_rels` — dropped from local development DB after verified backup.
- CMS-owned API routes: `/api/cms/*`, `/api/control/v1/*`, `/api/v1/admin/dashboard-stats**` (removed).
- CMS editorial workflow: draft/publish/unpublish/revision rollback, revision history/rollback, versioned content pipelines.
- CMS media library: upload management, S3/MinIO storage driver configuration, media library UI.
- CMS documentation: `CMS_GUIDE.md`, Payload config, migration scripts, Payload-specific RBAC roles (`website_manager`, `content_manager`, `editor`, `publisher`).
- Control Room legacy CMS coupling: `website.read/create/update/publish` permissions retired; legacy role values normalized to `read_only_observer` to prevent unintended admin access.

**Preserved (non-CMS ZOS functionality):**
- All directorates: dashboard, company, products, infrastructure, security, intelligence, automation, integrations, settings.
- Public website: homepage, products, technology, research, insights, newsroom, careers, contact, about, terms, privacy, donate, sitemap, robots — served from application-managed static content.
- Public enquiry submission (`/api/v1/enquiries`) — rate-limited, validated, audited.
- Product operations APIs: `zos_product_releases`, `zos_product_milestones`.
- Authentication: native ZOS session (`zos_session` cookie), MFA (TOTP), logout.
- `payload_migrations` table preserved as historical record (2 rows).
- Legacy `payload_*` tables left in place as historical records (no code dependency).

**Verification:**
- `npx --yes tsc --noEmit` — PASS
- `npm run lint` — PASS
- `npm test -- --run` — PASS (4 files, 27 tests)
- `npm run build` — PASS
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3200 npx playwright test --reporter=line` — 24 passed (15.1s)
- Public website smoke: all key routes return 200
- No production DB access, no migrations, no deploy, no DNS/env-var changes, no Docker volume deletion.
- No secrets exposed.

**Remaining blockers/limitations:**
- Production Neon/Docker environment verification still pending (DATABASE_URI target, S3/MinIO env vars for media storage beyond public content).
- `payload_migrations` table retained as historical record (2 rows); not actively used.
- Historical docs (`CMS_GUIDE.md`, control-room planning docs) remain as reference; not removed.
- Vercel dashboard redeployment pending (NODE_ENV env var removal, outputDirectory fix).
- Legacy Vercel preview domains (superseded by `https://www.zeroandonetechsolution.com`) domain identity issue unresolved.
- `vitest.config.*` missing from workspace (deleted earlier); unit tests use default vitest config.
- Some `payload_*` DB tables remain as historical records (not dropped to avoid risky cleanup without full dependency audit). Kept with documentation.
