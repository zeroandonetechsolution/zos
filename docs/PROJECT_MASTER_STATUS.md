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

## 3. Latest Test Results
- `npm run typecheck`: Passed (0 errors)
- `npm run lint`: Passed (0 errors, 0 warnings)
- `npm test`: 58/58 unit tests passed (latest ZOS session)
- `npm run build`: passed (latest ZOS session)
- `npm run test:e2e`: 20/20 Playwright E2E tests passed (pre-ZOS baseline)
- 7-viewport overflow & 14-route a11y/SEO audit: 0 issues, `CLS: 0`

## 4A. Phase 0 — Complete Ecosystem Audit (2026-12-05, READ-ONLY)

**Status:** Completed (read-only audit). No implementation started. No code/config/env/DB/Vercel changes made.

### Verified inventory (evidence-based)
- **Repo/app:** Next.js 15.4.11 App Router, React 19.1.0, TS 5.8.3, Tailwind 4.1.8, Payload 3.94.2 (`@payloadcms/db-postgres`, lexical, storage-s3), sharp, zod, prom-client. Scripts: dev/build/start/lint/typecheck/migrate/migrate:create/seed/test/test:watch/test:e2e. Git: `main...origin/main`, HEAD `e9e2f09` at audit time.
- **Routes (actual):** public frontend routes include `/`, `/about` + `/about/[section]`, `/technology` + `/technology/[slug]`, `/products` + `/products/[slug]`, `/research` + `/research/[slug]`, `/insights` + `/insights/[slug]`, `/newsroom` + `/newsroom/[slug]`, `/careers` + `/careers/[slug]`, `/contact`, `/donate`, `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy`, `/control-center`, `/admin` redirect, custom `not-found`. Payload routes: `/cms-studio/[[...segments]]`, Payload API `/api/cms/[...slug]` + GraphQL. Public APIs: `/api/v1/enquiries`, `/api/v1/search`, `/api/v1/admin/dashboard-stats` (auth-gated), `/api/metrics`. SEO: `/sitemap.xml`, `/robots.txt`.
- **Payload CMS:** 15 collections: `users` (auth), `pages`, `products`, `technologies`, `research`, `articles`, `news`, `careers`, `categories`, `tags`, `media`, `enquiries`, `navigation`, `site-settings`, `audit-logs`. Shared workflow/SEO fields; published-or-staff read access; RBAC-driven create/update/delete; audit-logs update/delete denied. Admin route `/cms-studio`, API `/api/cms`.
- **Data model/migrations:** single initial migration `20261130_092028_initial` (+ index) committed; creates 52 tables including core collections, version tables, relations, `users_sessions`, `payload_migrations`. No other migrations.
- **Local DB (read-only):** local Postgres contains all 52 tables; `payload_migrations` has `20261130_092028_initial` (batch 1) and `dev` (batch -1). Local published technology/product records exist (incl. `large-language-models`).
- **Production DB (reported, not directly inspectable):** `/cms-studio/login` produced `42P01 relation "users" does not exist` on production — confirms production DB schema/migrations not applied (or wrong DB). No prod DB credentials used.
- **Infra:** Docker compose has postgres/minio/app/prometheus/grafana; Caddyfile present. Prometheus config scrapes `app:3000/api/metrics` and `postgres:9187` but no postgres exporter service exists in compose. Vercel (read-only evidence): `zeroone` (zos, `main`) has outputDirectory null in project settings but failing deploy reports effective output `"N/A"` / `NEXT_OUTPUT_DIR_MISSING`; alias `zeroone-phi` points to old READY deploy from different repo `ZeroOne`. `zero-and-one-tech-solutions` (zos, `main`) READY for `faaa7bf` but shows CMS-empty/404 symptom (DB/runtime data issue). Neon/B2 configured via env var names only.

### Confirmed issues
- Production CMS schema missing on deployed DB target (`users` missing) / CMS runtime cannot read published content => deployed detail pages 404 and listings empty.
- Vercel `zeroone` project deploy fails post-build with Output Directory resolved to `"N/A"`.
- Vercel project/domain identity mismatch: `zeroone-phi` alias serves old non-zos deployment.
- `vitest.config.*` missing in workspace (deleted earlier) while scripts/tests exist — unscoped test runs unsafe.
- Prometheus scrapes postgres exporter target not present in compose.
- Security docs claim MFA/audit/rate limiting broadly; TOTP primitives exist but no verified end-to-end MFA enrollment/challenge flow wired in audited UI/routes (treat as partial/unverified).
- Local `.env`/`.env.production` files exist (gitignored) — secret-handling risk; no secrets recorded.

### Unverified hypotheses
- Exact production `DATABASE_URI` target (Neon project/branch/db) and whether it is empty vs partial vs wrong DB.
- Whether Vercel `zeroone` output-directory `"N/A"` is stale UI/API state or an environment-specific override.
- Whether `zero-and-one-tech-solutions` is the intended production project/domain.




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
| `zeroone-phi` alias | Alias points to older READY deploy `dpl_Ep2TCH...` from different repo `ZeroOne` (sha `25ea3ff...`, "chore: update software development and designing prices"), not `zos`. |
| Vercel `zero-and-one-tech-solutions` | `prj_AAJSDNqVTpJAJo9gDMO1F912wgLO`, nextjs, node 26.x, outputDirectory null, build/install overrides same, linked to `zos` main (sourceless), createDeployments disabled. Prod READY `dpl_4vMFF...` for `zos@faaa7bf` on `zero-and-one-tech-solutions.vercel.app`. |
| Live behavior | `zero-and-one-tech-solutions` (READY zos): `/products` shows "No products are currently published in the CMS"; `/technology` has no CMS detail cards in main; detail slugs (`/technology/large-language-models`, `/products/miracle-lamp`, careers detail) return 404; `/api/v1/search?q=large` returns empty. `zeroone-phi` (old ZeroOne deploy) shows same CMS-empty/404 symptoms for tested CMS-backed routes. |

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
