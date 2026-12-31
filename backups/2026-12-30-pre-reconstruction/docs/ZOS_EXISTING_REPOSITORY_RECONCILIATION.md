# ZOS Existing Repository Reconciliation

**Mission:** ZERO & ONE ZOS Enterprise Master Blueprint v1.0 (research/preparation only)  
**Date:** 2026-12-09  
**Repository:** `/home/rabbit/Desktop/zos/Updated` (`main...origin/main`)  
**Scope:** Read-only inspection of source, config, docs, tests, Docker, and git state. No code changes, no DB changes, no deploys.

## 1. Inspection Evidence

| Area | Evidence inspected |
|---|---|
| App/runtime | `package.json`, `next.config.ts`, `src/middleware.ts`, `src/app/**`, `src/lib/**`, `src/components/**` |
| ZOS API | 31 route files under `src/app/api/zos/v1/**` (56 exported HTTP handlers total) |
| Auth/RBAC | `src/lib/zos/auth.ts`, `src/lib/zos/password.ts`, `src/lib/zos/mfa.ts`, `src/lib/zos/csrf.ts`, `src/lib/control-room/rbac.ts` |
| Data layer | `src/lib/zos/db.ts`, `src/lib/zos/*` table ensure/create/query functions, `docker/postgres/init.sql` |
| Public site | `src/content/site-content.json`, `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/api/v1/enquiries/route.ts` |
| Infra | `docker-compose.yml`, `Dockerfile`, `docker/prometheus/prometheus.yml`, `.env.example` |
| Tests | `tests/unit/*` (4 files, 27 passing in latest verified run), `tests/e2e/*` (Playwright suite; 24 passed in latest verified run before latest edits) |
| Docs/git | `docs/*`, `git status --short` (dirty worktree preserved) |

## 2. Current-State Summary (Verified)

- **Platform shape:** Next.js 15.4.11 App Router monolith (`output: standalone`) with React 19/TypeScript/Tailwind 4. Public site + protected ZOS Studio (`/zos/*`) + ZOS API (`/api/zos/v1/*`).
- **CMS status:** Payload runtime removed from active ZOS flows; `/api/cms*`, `/admin`, `/zos/website*`, `/api/control/v1/*` are blocked/404 by middleware. Public content is static/app-managed (`src/content/site-content.json`). Legacy `payload_migrations` table remains historical; empty Payload lock/preference/KV tables were previously dropped locally (per handover).
- **DB safety:** `src/lib/zos/db.ts` refuses non-local DB hosts unless `ZOS_ALLOW_REMOTE_DB=1`. `.env.example` defaults to local Postgres.
- **Schema management:** No formal migration system for ZOS tables. ZOS modules use `CREATE TABLE IF NOT EXISTS` at runtime (`ensure*Tables()`), creating schema drift risk and making production rollout non-deterministic.
- **Identity:** Local `users` table (legacy-compatible shape) with PBKDF2 password hashes; ZOS sessions in `zos_sessions`; TOTP MFA secrets encrypted with AES-256-GCM (`MFA_ENCRYPTION_KEY`).
- **Governance:** Server-side permission checks in handlers via `requireZosPermission`; CSRF double-submit + origin/host check for unsafe methods; in-memory rate limiting; audit log in `zos_audit_log`.
- **Operational modules present:** dashboard, company, products, infrastructure, security, intelligence, automation, integrations, settings, account. Company/products have recent partial API/UI work in the dirty worktree.

## 3. Component Reconciliation Matrix

| Component | Status | Evidence | Decision |
|---|---|---|---|
| Next.js app shell / standalone build | Reusable and verified | `package.json`, `next.config.ts`, build passes | Keep as modular-monolith base for v1. |
| Middleware route gating / rate limiting / retired-path blocking | Reusable but requiring verification | `src/middleware.ts`; unit/E2E partial | Keep; add tests for all retired paths and 429/401/403 semantics. |
| ZOS DB client local-host guard | Reusable and verified | `src/lib/zos/db.ts` | Keep; required safety control. |
| Native session auth (`zos_sessions`) | Reusable but requiring verification | `src/lib/zos/auth.ts`, login/logout routes | Keep; add session rotation/revocation/idle/absolute-timeout policy. |
| Password hashing (PBKDF2) | Reusable but requiring verification | `src/lib/zos/password.ts` | Keep for legacy compatibility; document migration to Argon2id as future decision. |
| MFA (TOTP + encrypted secret) | Reusable but requiring verification | `src/lib/zos/mfa.ts`, auth routes | Keep; add recovery codes, enrollment audit, reset/reenroll workflow. |
| CSRF double-submit | Reusable but requiring verification | `src/lib/zos/csrf.ts`, `zosMutate` | Keep; add automated negative tests per mutating endpoint. |
| RBAC matrix (7 active roles) | Reusable but requiring verification | `src/lib/control-room/rbac.ts` | Keep; align with blueprint permission catalog and directorate mapping. |
| Audit log (`zos_audit_log`) | Reusable but requiring verification | `src/lib/zos/auth.ts` `zosAudit()` | Keep; make append-only by policy, add integrity/export/retention controls. |
| Settings store (`zos_settings`) | Reusable but requiring verification | `src/lib/zos/settings.ts`, API/UI | Keep; extend with typed config registry and validation. |
| Company directory/departments/assignments | Incomplete | `src/lib/zos/company.ts`, company APIs/UI; history endpoint added in dirty tree | Complete before claiming directorate-ready. |
| Company docs/announcements | Reusable but requiring verification | company lib/API | Keep; add approval/publish workflow and audience controls. |
| Product releases/milestones | Reusable but requiring verification | `src/lib/zos/products.ts`, operations API/UI | Keep; preserve FK relationships. |
| Product registry/meta/incidents (new) | Incomplete | dirty worktree adds meta/incidents/detail API | Finish CRUD/UI/tests; add migration-safe schema. |
| Infrastructure checks | Reusable but requiring verification | `src/lib/zos/infrastructure.ts` | Keep as read model; add persisted snapshots and alert rules. |
| Integrations registry/checks | Incomplete | `src/lib/zos/integrations.ts` static checks only | Evolve into real registry with secrets refs, health history, contracts. |
| Automation engine | Incomplete | `src/lib/zos/automation.ts` interval tasks in-process | Keep concept; move to durable queue/scheduler with approvals/idempotency. |
| Intelligence/reporting | Incomplete | `src/lib/zos/intelligence.ts` snapshot/export | Keep; add report definitions, lineage, AI/RAG boundaries. |
| Public enquiry API | Reusable but requiring verification | `src/app/api/v1/enquiries/route.ts` | Keep; add spam controls, retention, workflow assignment. |
| Public content snapshot | Reusable but requiring verification | `src/content/site-content.json`, site-content libs | Keep until a non-CMS managed content source is formally approved; no CMS. |
| Playwright E2E baseline | Reusable but requiring verification | 24 passed before latest edits; not rerun after latest edits | Rerun after every phase; expand for ZOS workflows. |
| Unit tests | Incomplete | 4 files / 27 tests | Add RBAC/CSRF/API/data validation/service tests. |
| Docker Compose local stack | Reusable but requiring verification | `docker-compose.yml` | Keep for dev; add worker/queue services only when justified. |
| Prometheus/Grafana | Incomplete | compose + prometheus config; postgres exporter target missing service | Fix monitoring composition before production claims. |
| Legacy docs mentioning Payload/CMS/admin | Obsolete / inconsistent | README, ADMIN_GUIDE, CMS_GUIDE, historical phase docs | Mark historical/superseded; align to ZOS no-CMS reality. |
| Legacy Payload DB artifacts | Obsolete but sensitive | `payload_migrations` table, historical docs | Do not drop blindly; inventory and freeze. |

## 4. Reusable and Verified

- Next.js/TypeScript/Tailwind/standalone build foundation.
- Local DB host safety guard (`ZOS_ALLOW_REMOTE_DB`).
- ZOS session cookie model and server-side permission enforcement pattern.
- CSRF double-submit with origin/host verification.
- Audit logging call path (`zosAudit`) on sensitive handlers.
- Public site static delivery and enquiry capture baseline.
- Docker local dev topology for Postgres/MinIO/app/Prometheus/Grafana.

## 5. Reusable but Requiring Verification

- All ZOS runtime `ensure*Tables()` schemas (correctness, indexes, constraints, migration path).
- RBAC coverage across every mutating endpoint and page.
- MFA setup/login-disable/recovery/privileged enforcement.
- Rate limiting (in-memory only; not distributed).
- Integration health checks (reachability != contractual health).
- Automation task execution (no durable queue, lock, retry policy, or dead-letter handling).
- Product/company partial CRUD paths added in dirty worktree.
- Existing Playwright suite after latest edits.

## 6. Incomplete

- Company Office: server-side pagination UI, history UI depth, org hierarchy completeness, automated tests, full workflow evidence.
- Product Directorate: create/archive, full detail UI, ownership/category/manager UX, incidents/activity/reporting UI, tests.
- Identity admin workflows: invitations, recovery, SCIM/SSO readiness, service identities, agent identities.
- Durable workflow engine / scheduler / queue.
- AI agent runtime, model gateway, RAG corpus/indexing, evaluation/observability/cost controls.
- Formal DB migrations and rollback scripts.
- Centralized structured logging, tracing, alert routing.

## 7. Architecturally Inconsistent

- Runtime schema creation in app code vs. controlled migrations.
- In-memory rate limiting in a design that targets horizontal scale.
- Automation executed in-process without durable job state/locks.
- Static public content snapshot coexists with old CMS-era docs and some stale terminology.
- Legacy role names still present in historical docs/tests context; active RBAC is 7-role ZOS model.
- Monitoring config references postgres exporter but compose has no exporter service.
- Dirty worktree contains mixed stabilization + feature work and an untracked `final_acceptance_report.md` artifact.

## 8. Obsolete

- Payload CMS runtime paths and Website Directorate concepts (must remain absent).
- Legacy `/admin` / `/cms-studio` / `/api/control/v1` assumptions in old docs.
- Historical migration rows/narratives that imply CMS as active source of truth.

## 9. Missing

- Formal migration framework and environment-gated deployment procedure.
- Service/agent identity model and policy engine.
- Approval workflow records and human-in-the-loop gates.
- Event bus/outbox, webhook delivery ledger, idempotency keys.
- RAG data sources/indexes/citations/redaction rules.
- Backup automation verification, restore drills, DR runbooks tied to ZOS tables.
- Security tests (authz bypass, CSRF, session fixation, brute force, audit tamper evidence).
- Performance/load tests and SLOs.

## 10. Preserve / Do-Not-Touch During Next Implementation

- Do not discard dirty worktree changes.
- Do not drop legacy DB tables without backup + decision record.
- Do not reintroduce Payload/CMS/Website Directorate.
- Preserve `products`, `zos_product_releases`, `zos_product_milestones` data and FKs.
- Keep local-DB safety guard and CSRF/audit middleware patterns.
