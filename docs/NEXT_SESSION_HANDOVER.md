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
- **Phase 3 — ZOS Studio proprietary platform: IN PROGRESS (local, uncommitted).** All nine directorates are implemented and functional. Payload remains installed as legacy and is not yet removed.

## 5. Last Successfully Completed Task
- Local Vercel build remediation (2026-12-04): Tailwind lockfile repair, Dockerfile build-stage fix, Vercel environment doc correction, and full local validation.
- Hydration-safe deterministic background (`faaa7bf`): typecheck, lint, unit/integration 38/38, production build, Playwright homepage 2/2, zero hydration warnings.
- Phase 4 QA audit, Glassmorphism + `TypewriterText`, `/api/v1/admin/dashboard-stats` auth hardening, 20/20 E2E tests, and `docs/QUALITY_ASSURANCE_REPORT.md`.
- **Phase 3 (2026-12-05, local):** native ZOS auth/session/MFA/CSRF/RBAC/audit, all nine directorates, content collections, pages editor, media binary upload, revisions/rollback, settings, automation, integrations, and legacy Control Room redirects.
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
