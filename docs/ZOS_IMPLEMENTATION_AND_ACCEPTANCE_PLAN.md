# ZOS Implementation and Acceptance Plan

**Version:** 1.0 (Blueprint)  
**Date:** 2026-12-09  
**Status:** Proposed plan. Documentation completion does not equal implementation completion.

## 1. Delivery Strategy

- Deliver in dependency-aware phases on the existing modular monolith.
- Preserve dirty worktree; no destructive refactors.
- Every phase requires: code + tests + docs + evidence + rollback note.
- No production actions without explicit approval.

## 2. Dependency-Aware Sequence

```mermaid
flowchart TD
  A[Foundation: migrations, env safety, CI] --> B[Identity/Governance hardening]
  B --> C[Company Office completion]
  B --> D[Product Directorate completion]
  C --> E[Command Centre aggregates]
  D --> E
  B --> F[Infrastructure/Security directorate ops]
  B --> G[Integration Registry]
  B --> H[Automation engine]
  G --> H
  H --> I[Intelligence/Reports]
  E --> I
  B --> J[AI Orchestration L0-L1]
  I --> J
  J --> K[AI L2+ governed workflows]
  F --> L[Production readiness]
  H --> L
  K --> L
```

## 3. Phases

### Phase 0 — Baseline Stabilization (current)
- Fix regressions, rerun full Playwright after latest edits, sync handover docs.
- Exit: typecheck/lint/unit/build/Playwright green.

### Phase 1 — Data & Platform Foundation
- Introduce migration framework; baseline schema; remove runtime table creation.
- Add CI for typecheck/lint/unit/build/migration/test DB.
- Deliverables: migrations, migration runner, CI config, backup/rollback docs.

### Phase 2 — Identity & Governance Hardening
- Session policy (idle/absolute timeout, rotation), MFA recovery codes, user lifecycle, audit export, rate-limit shared store.
- Deliverables: security tests, role matrix tests, audit evidence.

### Phase 3 — Company Office Completion
- Finish pagination UI, hierarchy, history UI, full CRUD/assignment workflows, tests.
- Acceptance: all workflows real; 401/403/CSRF/validation covered.

### Phase 4 — Product Directorate Completion
- Product CRUD/archive, detail page, meta ownership/category/manager, releases/milestones/incidents/activity/reporting.
- Preserve existing products/releases/milestones FKs.

### Phase 5 — Infrastructure & Security Operations
- Persisted health snapshots, service inventory, alert rules, security dashboards.
- Deliverables: infra tables/APIs/UI, runbooks.

### Phase 6 — Integration Registry
- Registry records, secret references, health history, webhook contracts/delivery logs.
- Deliverables: registry CRUD, connector test framework.

### Phase 7 — Automation Engine
- Durable queue/worker, schedules, approvals, idempotency, retries, dead-letter, kill switch.
- Deliverables: worker service, job tables, run UI.

### Phase 8 — Intelligence & Reports
- Report definitions/runs/exports, reconciled metrics, scheduled reports.

### Phase 9 — AI Orchestration (L0-L1 first)
- Model gateway, agent registry, RAG read-only, eval/trace/cost controls.
- L2+ only after approval workflows and policy engine.

### Phase 10 — Production Readiness
- Staging soak, security/perf tests, backup/restore drill, monitoring/alerts, release/rollback runbooks.

## 4. Testing Strategy

| Layer | Scope | Tools |
|---|---|---|
| Unit | RBAC, validation, CSRF, password/MFA, service logic | Vitest |
| Integration | API+DB workflows, migrations, audit writes | Vitest + test Postgres |
| API | 200/201/400/401/403/404/409/429/CSRF | Playwright API or supertest-style harness |
| Browser/E2E | login/logout, role navigation, directorate workflows | Playwright |
| Security | authz bypass, CSRF, session fixation, brute force, injection, secrets leak | automated + checklist |
| Performance | key endpoints/pages, job throughput, DB query plans | k6/autocannon + profiling |
| Reliability | worker retries/idempotency, backup restore, failover | runbooks + drills |

## 5. Acceptance Criteria by Phase

- **Code:** merged-quality code in worktree; no secrets; no CMS.
- **Data:** migrations applied/rolled back in test; existing records preserved.
- **Security:** RBAC/CSRF/auth/session tests pass; no critical findings unresolved.
- **Functionality:** real workflows pass end-to-end; no fake data.
- **Observability:** logs/metrics/audit for critical actions.
- **Docs:** all four handover docs updated with evidence.

## 6. Phase Completion Report (Mandatory)

Each phase report must include:
- objective, scope completed/partial/blocked
- files changed
- DB changes/migrations
- tests run with actual results
- risks and rollback
- git status
- explicit next step

## 7. Release Criteria

- All required phase acceptance criteria met.
- No unresolved critical/high security issues.
- Backups and restore drill verified.
- Monitoring/alerts active.
- Runbooks approved.
- Owner approval for production.

## 8. Production-Readiness Checklist

- [ ] Migrations versioned and tested
- [ ] RBAC matrix verified for all roles
- [ ] CSRF/session/MFA tests pass
- [ ] Audit log coverage verified
- [ ] Backups configured and restore tested
- [ ] Secrets managed outside repo
- [ ] Logs/metrics/traces/alerts active
- [ ] Rate limits distributed/shared
- [ ] Worker/queue reliable (if enabled)
- [ ] AI autonomy controls/kill switch tested (if enabled)
- [ ] Rollback plan tested
