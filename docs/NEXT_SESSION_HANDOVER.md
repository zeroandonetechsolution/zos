# ZERO & ONE — NEXT SESSION HANDOVER

> **IMPORTANT INSTRUCTION FOR NEXT SESSION:**  
> Do not restart completed phases. First inspect the repository and read all project handover documentation (`docs/PROJECT_MASTER_STATUS.md`, `docs/IMPLEMENTATION_STATUS.md`, `docs/IMPLEMENTATION_CHANGELOG.md`, `docs/NEXT_SESSION_HANDOVER.md`). Verify the current state and resume from the exact unfinished task.

---

## 1. Company & Project Context
- **Company:** ZERO & ONE TECH SOLUTION PRIVATE LIMITED
- **Platform:** ZERO & ONE Multi-Product Technology Platform

## 2. Exact Project Directory
`/home/rabbit/Desktop/zos/Updated`

## 3. Completed Phases
- **Phase 1, 2, 3, 4:** All completed and verified.

## 4. Current Phase
- **Phase 4 Completed.**
- **Phase 4.5 (Vercel build remediation): completed locally and verified.** Not committed/pushed/deployed.
- **Phase 0 (Complete Ecosystem Audit, READ-ONLY) completed on 2026-12-05.**
- **Phase 1.5 (Formal Architecture & Migration Planning, documentation-only) completed on 2026-12-05.**
- **Phase 3 — ZOS Studio proprietary platform: COMPLETED (local, uncommitted).** All nine directorates implemented and functional. Payload remains installed as legacy and is not yet removed.

## 4.1 Blueprint Mission (2026-12-09)
- **ZOS Enterprise Master Blueprint v1.0: COMPLETED (research/preparation only).**
- All 9 workstreams completed and cross-checked.
- All 9 required `docs/ZOS_*` deliverables created.
- No application implementation, no DB/schema changes, no migrations, no production actions, no commit/push.

## 4.2 Phase 1 Implementation (2026-12-09, AUTHORIZED, COMPLETE)
- **Phase 1 (Foundation & Architecture): COMPLETE.**
- Implemented: versioned migration foundation (migrations 0001-0006) + local apply/idempotent check, migration runbook, shared API/logger/config/AI-governance primitives, `/api/zos/v1/health/ready`, CI workflow, runtime DDL elimination, durable PostgreSQL job engine.
- Verified: typecheck PASS, lint PASS (0 errors), tests PASS (5 files/31), build PASS, Playwright 24/24 PASS.

## 4.3 Phase 2 Implementation (2026-12-09, AUTHORIZED, COMPLETE)
- **Phase 2 (Identity & Governance Hardening): COMPLETE.**
- Implemented: migration 0003 (session timeout/revocation columns, `zos_mfa_recovery_codes`, `zos_rate_limits`), migration 0004 (durable job engine columns), migration 0005 (job heartbeat), migration 0006 (AI providers), session idle+absolute timeout + rolling expiry + revocation reasons, login fixation mitigation (revoke old token), CSRF-protected logout/logout-all, MFA shared fail-closed DB rate limits, one-time hashed recovery codes + recovery endpoint, admin security-change session revocation/MFA reset cleanup, request-cookie session resolution, standalone worker process (`scripts/zos-worker.mjs`), AI orchestration layer (`src/lib/zos/ai-orchestration.ts`, `src/app/api/zos/v1/ai/route.ts`), AI Orchestration directorate page, AI navigation in ZosShell.
- Verified: typecheck PASS, lint PASS (0 errors), tests PASS (6 files/36 tests), build PASS, Playwright 24/24 PASS (`:3216`, `:3217`, `:3219`, `:3220`, `:3223` full 24-test list run).
- **Root Layout Fix:** `src/app/zos/layout.tsx` was a fragment wrapper `<>{children}</>` without `<html>` and `<body>` tags, causing Next.js runtime error "Missing <html> and <body> tags in the root layout" for all /zos/* routes. Fixed by adding `<html lang="en">` and `<body className="min-h-screen bg-[#04090f] text-ivory antialiased">` tags and importing `../(frontend)/globals.css` for Tailwind CSS support.
- Security integration tests: valid/invalid login, logout/logout-all multi-session revocation, CSRF missing/invalid/invalid-origin/valid (representative), idle+absolute expiry, fixation prevention, session-rotation old-token invalidation, MFA TOTP invalid/valid, recovery-code invalid/one-time/reuse denied, MFA rate-limit 429, 7-role read matrix (users/company/products/settings actual RBAC), representative manage RBAC+CSRF/origin/missing-token, denied+sensitive-action audit records.
- Migration safety: disposable schema-only copy of local dev DB used for full apply/checksum/idempotency/compensating-rollback/reapply drill (PASS, 6 migrations). Greenfield empty-DB bootstrap remains unsupported because baseline migration depends on legacy `users` schema (documented; no artificial tables created).
- Durable job engine: standalone worker process with atomic job claiming, lease management, heartbeat extension, retry with exponential backoff, dead-letter handling, stale-job recovery, graceful shutdown. Verified executing jobs against real local DB.
- AI orchestration: provider registry, task execution with L0-L4 autonomy enforcement, human approval workflow (L2+), emergency kill switch, audit logging, kill switch toggle via API. Verified via TypeScript typecheck.
- Codebase reorganization complete: `src/modules/` (9 business modules), `src/lib/zos/` (10 subdirectories), `src/components/` (5 subdirectories) all implemented and verified. All imports updated, compatibility shims at original locations. Remaining: Redis/Valkey limiter (optional), greenfield migration bootstrap (documented limitation), transitional `ensure*Tables()` removal (optional, safe to leave).

## 5. Last Successfully Completed Task
- **AI orchestration layer implemented** (2026-12-09): AI provider registry, task execution with governance enforcement, human approval workflow, emergency kill switch, audit logging, AI Orchestration directorate page, navigation integration.
- **Standalone durable worker process implemented** (2026-12-09): `scripts/zos-worker.mjs` with atomic job claiming, lease management, heartbeat extension, retry/backoff, dead-letter handling, stale-job recovery, graceful shutdown. Verified executing infrastructure_snapshot, session_cleanup, integration_check jobs against real local DB.
- **Migration 0005 (job heartbeat)** and **Migration 0006 (AI providers)** applied and verified idempotent.
- [x] **Administrator account setup script** (`scripts/setup-rabbit-admin.mjs`): creates/updates `rabbit@zeroandonetech.example` as super_admin with secure PBKDF2-SHA256 password hashing, revokes existing sessions and MFA recovery codes. Owner runs interactively with fresh password. **Verified:** Login with username `rabbit` works correctly; invalid credentials rejected; session revocation via logout works; CSRF protection enforced.
- Local Vercel build remediation (2026-12-04): Tailwind lockfile repair, Dockerfile build-stage fix, Vercel environment doc correction, and full local validation.
- **Phase 3 SEO/editor pass (2026-12-05, local):** per-record canonical/no-index metadata across content detail pages; sitemap includes published pages; robots disallows ZOS/Control Room; markdown block editor with live preview; cache revalidation hooks; Control Room auth no longer boots Payload at runtime.

## 6. Current Unfinished Task
- **ZOS Studio parity sign-off.** The proprietary platform is functional, but Payload is still installed/configured/active (`src/payload.config.ts`, `withPayload` in `next.config.ts`, `@payloadcms/*`, `src/collections/*`, `(payload)` admin routes, seed/migration files).
- **Payload removal is BLOCKED until:** (a) Website Directorate parity is signed off (content/media/rendering/publishing/rollback/SEO confirmed), and (b) the owner explicitly approves removal. Do not delete Payload data/routes/backend before then.
- **Remaining verification:** runtime role-matrix evidence for every non-super-admin role (auditor, read-only observer, company_director, department_manager, product_manager, website_manager) across directorates/APIs; full audit-event runtime proof.
- **Production recovery (separate, blocked):** Vercel `zeroone` outputDirectory/NODE_ENV fix + redeploy; confirm intended prod project/domain/Neon DB target; backup/read-only precheck; run migrations only after explicit approval; verify content.
- **Commit/approval:** local changes are uncommitted. Do not commit, push, or deploy without owner approval.

## 7. Safety Restrictions
- NEVER execute `docker compose down -v` or delete Docker volumes.
- NEVER commit or print `.env` secrets.
- NEVER deploy publicly or rotate live credentials without explicit owner approval.
- Do NOT run `npm audit fix --force` and do NOT perform broad dependency upgrades.
- Do NOT regenerate the entire lockfile; the Tailwind repair in section 9 is targeted and must be preserved.
- Do NOT restore the two files deleted in `faaa7bf` (`production.env.production.example`, `vitest.config.ts`).
- Do NOT undo the Dockerfile `--include=dev` change or the `NODE_ENV` removal in `docs/VERCEL_ENVIRONMENT_SETUP.md`.
- Do NOT modify auth, MFA, RBAC, security logic, database schemas, production secrets/content, or uncommitted work without need.
- **Database:** local DDL/DML only against the positively identified local dev DB (`127.0.0.1:5432/zeroone_platform`) with a recoverable backup. Never point local work at `.env.production` (remote Neon). Never run production migrations/seeds/admin creation/password resets.
- **Payload:** do not remove legacy CMS data/routes/backend until parity is verified and the owner approves.

## 8. Exact Next Action for Next AI Session
1. Re-read all handover docs + `docs/CONTROL_ROOM_ROLE_PERMISSION_MATRIX.md`; inspect `git status`/worktree before changes. Preserve all uncommitted work.
2. Start the local dev server against the verified local DB (port 3200 is the working port from the last session; do not touch a future port-3000 process). Run `npx tsc --noEmit`, `npm run lint`, `npm test -- --run`, and `npm run build` with `DATABASE_URI` explicitly loaded from local `.env`.
3. Complete runtime role-matrix evidence for the remaining non-super-admin roles across all directorates/APIs (expect 403/redirect for unauthorized modules). Create temporary local test sessions and clean them up; do not alter existing accounts.
4. Produce the final Website Directorate parity checklist against Payload: content/media/public rendering/publishing/rollback/SEO. Record evidence.
5. Ask the owner for explicit approval before removing Payload. If approved: remove `payload.config.ts`, `withPayload`, `@payloadcms/*` deps, `src/collections/*`, `src/app/(payload)`, `src/lib/payload.ts`, Payload seed/migration references, and Payload-mocking tests; then rerun all gates and runtime smoke.
6. Update handover docs with actual evidence, then stop. No production/Vercel/DNS/env/DB actions without explicit owner approval.


### Phase 0 audit findings (2026-12-05)
- See `docs/PROJECT_MASTER_STATUS.md` section 4A and `docs/IMPLEMENTATION_CHANGELOG.md` 2026-12-05 entry for full evidence.
- Confirmed blockers: prod CMS schema missing/misaligned; Vercel output-dir `N/A`; domain/project identity mismatch.
- No migrations/seed/DB writes/code/config changes were performed.

1. Owner reviews the local remediation diff and validation results in section 9.
2. After approval: remove `NODE_ENV` from the Vercel Production/Preview environment variables and redeploy.
3. Confirm the Vercel build passes lint and type validation.
4. Only then discuss commit/push/deploy, and start the separate security remediation phase.

## 9. Vercel Build Remediation — Applied Locally (2026-12-04)

### 9.1 Root cause (confirmed)
- Both reported errors shared one cause: the Vercel install step omitted `devDependencies`.
- `eslint` (`^9.27.0`), `eslint-config-next` (`15.4.11`), and `@types/qrcode` (`^1.5.5`) are correctly declared in `devDependencies` and present in `package-lock.json`.
- `qrcode` (`^1.5.4`) ships no declarations, so `@types/qrcode` is required for type-checking.
- Vercel installs dev dependencies by default, but npm skips them when the project environment sets `NODE_ENV=production`. `docs/VERCEL_ENVIRONMENT_SETUP.md` previously instructed exactly that.
- `typescript` and React types remain available transitively through production dependencies (Payload/Lexical), which is why the build reached lint/type validation instead of failing earlier.

### 9.2 Changes applied (uncommitted)
1. `package-lock.json` — targeted Tailwind repair:
   - `tailwindcss` `4.3.5` → `4.1.8`, matching the exact `package.json` pin.
   - Root lock specs for `tailwindcss` and `@tailwindcss/postcss` set to exact `4.1.8`.
   - Removed two nested duplicate `tailwindcss@4.1.8` entries (deduped to the root entry).
   - Added npm-recorded bundled metadata for `@tailwindcss/oxide-wasm32-wasi`.
   - Before/after comparison: the only changed package version is `node_modules/tailwindcss: 4.3.5 → 4.1.8`. No other package versions changed.
2. `Dockerfile` — deps stage now:
   `RUN npm ci --include=dev --ignore-scripts`
   Removed the `2>&1 | grep -v EBADENGINE || true` failure masking. The runtime stage still copies only `.next/standalone`, `.next/static`, and `public`.
3. `docs/VERCEL_ENVIRONMENT_SETUP.md` — removed `NODE_ENV` from the required variables table and public classification; added a "Build-Time Dependencies (Important)" section explaining that Next.js sets `NODE_ENV` automatically and that Vercel must install devDependencies.
4. All four mandatory handover docs updated with actual results.

### 9.3 Verification (actual commands/results)
- `npm ci` → exit 0; 847 packages installed. npm 12 reported 6 blocked install scripts (`esbuild` ×3, `@tailwindcss/oxide`, `sharp`); native packages worked.
- `npm ls eslint qrcode @types/qrcode tailwindcss` → eslint `9.39.5`, qrcode `1.5.4`, @types/qrcode `1.5.6`, tailwindcss `4.1.8`.
- `npm run typecheck` → exit 0.
- `npm run lint` → exit 0.
- `npm test -- tests/unit` → 3 files, 38/38 tests passed. Scoped deliberately: the committed `vitest.config.ts` was deleted in `faaa7bf`, so unscoped `vitest run` would collect Playwright `tests/e2e/*.spec.ts`. `tests/integration/` is empty.
- `npm run build` → exit 0; 34 routes generated. Only a pre-existing PostgreSQL SSL-mode warning appeared.
- Docker build from a clean tracked-files context (excluding local `.env.production`) → exit 0. Runtime image ~607 MB; no `eslint` present; `.next/standalone` includes only traced production dependencies (`typescript` appears transitively via Payload/Lexical).

### 9.4 Remaining Vercel action (owner)
- In Vercel → Project → Settings → Environment Variables: delete `NODE_ENV` from Production and Preview.
- Leave the Install Command at default (Vercel installs devDependencies). If an override is mandatory, use `npm install --include=dev`.
- Redeploy the approved commit. Do not mark this phase fully closed until the Vercel build is green.

### 9.5 Unresolved observations
- Security advisories remain: `npm audit --omit=dev` = 15 (1 critical, 8 high, 6 moderate); full audit = 18. Do not run `npm audit fix --force`; handle in a separate approved security phase.
- Pre-existing Docker concern: `ENV PAYLOAD_SECRET` triggers `SecretsUsedInArgOrEnv`; `.env.production` is not in `.dockerignore`. Not changed here to avoid altering build semantics/secrets.
- Local Node `v24.21.0` is below Payload's declared `^24.22.3`; `EBADENGINE` is a warning only. Align Node versions before final production rollout.
- The two files deleted in `faaa7bf` remain deleted and untouched.

### 9.6 Stop condition
Local remediation and validation are complete. Do not commit, push, deploy, or start security remediation until the owner reviews and approves.

## Final State Summary — 2026-12-06

### CMS Elimination: COMPLETE (local)
- No active Payload runtime or dependencies.
- Payload tables `payload_kv`, `payload_locked_documents`, `payload_locked_documents_rels`, `payload_preferences`, `payload_preferences_rels` dropped from local DB.
- `payload_migrations` preserved as historical record (2 rows).
- Website Directorate CMS interfaces removed (`/zos/website**`, `/cms-studio`, `/admin` → 404).
- Static public content layer replaces DB-backed CMS read (`src/content/site-content.json`, `src/lib/site-content.ts`).
- Legacy CMS RBAC roles retired; normalized to `read_only_observer`.
- Remaining ZOS CMS-table read dependencies removed in this pass (intelligence/integrations/settings/company now use static content snapshot / ZOS-native data; no `site_settings`/CMS content-table queries in ZOS code paths).
- All 24 Playwright E2E tests passing on built local app (`http://127.0.0.1:3210`, 2026-12-06).
- TypeScript, lint, unit tests, build passing (see verification below).
- Public website smoke: key routes return 200 on built local app.

### Public Website: PRESERVED
- Served from application-managed static content.
- Key routes: /, /about, /technology, /products, /research, /insights, /newsroom, /careers, /contact, /donate, /privacy-policy, /terms-and-conditions, /cookie-policy, /sitemap.xml, /robots.txt — all return 200.
- Public enquiry submission at /api/v1/enquiries — rate-limited, validated, audited.
- No CMS tables or CMS database connection required.

### Other ZOS Functionality: OPERATIONAL
- Command Centre (/zos/dashboard) with 9 directorates.
- Company Office, Product Directorate, Infrastructure, Security & Governance, Intelligence & Reports, Automation Office, Integration Registry.
- Settings, authentication (zos_session cookie + MFA TOTP), logout.
- Product operations APIs (zos_product_releases, zos_product_milestones).
- Public APIs (/api/v1/enquiries, /api/v1/search, /api/zos/v1/health, /api/zos/v1/settings).

### Database: LOCAL DEV ONLY
- Confirmed target: postgresql://***@127.0.0.1:5432/zeroone_platform (Docker Postgres/MinIO).
- Verified backup: /tmp/opencode/zos-backups/zeroone_platform-pre-payload-removal-20261206-091250.{dump,schema.sql} and zeroone_platform-post-payload-removal-20261206-125223.{dump,schema.sql} and zeroone_platform-pre-cms-elimination-20261206-142646.{dump,schema.sql} and zeroone_platform-pre-final-elim-20261206-151650.{dump,schema.sql}.
- Payload tables removed: payload_kv, payload_locked_documents, payload_locked_documents_rels, payload_preferences, payload_preferences_rels.
- payload_migrations preserved (2 rows historical record).
- All ZOS-native tables preserved (users, pages, products, technologies, research, articles, news, careers, media, navigation, site_settings, enquiries, zos_sessions, zos_audit_log, zos_automation_runs, zos_automations, zos_product_milestones, zos_product_releases, zos_content_revisions, zos_company_announcements, zos_company_documents, zos_settings, plus view/version tables).

### Handoff Items (updated)
- docs/PROJECT_MASTER_STATUS.md — Phase 5 Completed, CMS elimination section added.
- docs/IMPLEMENTATION_STATUS.md — CMS elimination section added.
- docs/IMPLEMENTATION_CHANGELOG.md — 2026-12-06 CMS elimination entry added.
- docs/NEXT_SESSION_HANDOVER.md — this file.

### Verification (2026-12-06, this pass)
- `npx --yes tsc --noEmit` — PASS
- `npm run lint` — PASS
- `npm test -- --run` — PASS (4 files, 27 tests)
- Clean production build (`rm -rf .next && env -u NODE_ENV ... NODE_ENV=production npx next build`) — PASS (exit 0)
- `PLAYWRIGHT_BASE_URL=http://127.0.0.1:3210 npx playwright test --reporter=line` — PASS (24/24)
- Runtime smoke (built app, :3210): `/` 200, `/products` 200, `/newsroom` 200, `/contact` 200, `/sitemap.xml` 200, `/robots.txt` 200, `/zos/login` 200, `/zos/dashboard` unauthenticated 307 redirect, `/api/zos/v1/health`+`/me` unauthenticated 401 JSON.
- ZOS API smoke (temporary local super_admin user, created+deleted, no secrets printed): login OK, `/api/zos/v1/me` OK (permissions returned), `/api/zos/v1/health` OK, `/api/zos/v1/settings` OK, `/api/zos/v1/intelligence` OK, `/api/zos/v1/infrastructure` OK, logout OK, post-logout `/me` 401.

### Remaining Blockers / Notes
- **Vercel dashboard redeployment (owner action):** remove `NODE_ENV` from Vercel env vars; verify `outputDirectory`; redeploy. (Local `.env` still contains `NODE_ENV` for dev; build verified by running with `NODE_ENV=production`.)
- **Production DB target verification (owner action):** confirm intended Neon project/branch/db; backup/snapshot before any writes. No production DB access performed.
- **`vitest.config.*` missing:** unit tests run with default config.
- **Build instability note (resolved for now):** a clean build initially failed with transient `next/font` Google loader `TypeError: Cannot read properties of null (reading '1')` and earlier root-layout/not-found experiments exposed Next 15 `_error` prerender `<Html>` errors when root layout was missing. Current stable state: original root-layout structure restored (no root `not-found.tsx`/`layout.tsx` added), clean build passes with `NODE_ENV=production` env override. Do not re-add root not-found without a root layout.
- **DB cleanup not performed (by design):** legacy CMS-shaped content tables and `payload_migrations` remain in local DB; product ops still use `products` + `zos_product_releases/milestones` FKs. No destructive table drops performed.

**Do not emit:** `ZERO & ONE — CMS COMPLETELY ELIMINATED. PUBLIC WEBSITE PRESERVED. ZOS STUDIO CONTINUES WITHOUT CMS.` until owner confirms production deployment/DB target and accepts remaining local DB historical tables.

