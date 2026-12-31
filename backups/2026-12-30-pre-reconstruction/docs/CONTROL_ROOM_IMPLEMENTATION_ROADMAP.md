# ZERO & ONE — Control Room Implementation Roadmap

**Status:** Phase 1.5 planning (documentation only).  
**Date:** 2026-12-05

## Phase 0 — Audit and architecture (COMPLETED - read-only)
- Repo/infra/DB/CMS/security audit completed.
- Deliverables: handover docs updated, risks and target architecture documented.

## Phase 1 — Existing platform recovery investigation (COMPLETED - read-only)
- Vercel/domain/DB/CMS failure diagnosis completed.
- Deliverable: recovery runbook. No production writes performed.

## Phase 1.5 — Formal architecture & migration planning (THIS PHASE - documentation only)
- Deliverables: architecture, module spec, DB design, security model, API spec, migration plan, roadmap.
- Exit: owner review/approval.

## Phase 2 — Control Room foundation (requires approval)
- `/control-room` protected shell/layout.
- New auth/RBAC/session/MFA foundation (or controlled integration decision).
- `control_*` additive schema + migrations (approved envs only).
- Audit event service, API versioning, validation/error/logging standards.
- Exit: secure login + RBAC + audit + empty dashboard shell tested.

## Phase 3 — Website Directorate (CMS replacement)
- Pages/content/navigation/media/settings/enquiries management.
- Draft/review/approve/schedule/publish/version flows.
- Public website read parity via service layer.
- Exit: CMS Studio capabilities replaced in Control Room.

## Phase 4 — Company Office + Product Directorate
- Company profile/departments/members/docs/tasks.
- Product registry/environments/releases/health metadata.

## Phase 5 — Infrastructure Directorate
- Read-only registries/health/deploy/backup/incident visibility.

## Phase 6 — Security & Governance hardening
- MFA enforcement, session admin, security events, approvals, access reviews.

## Phase 7 — Intelligence & Reports
- Verified dashboards/reports/exports.

## Phase 8 — Automation & Integration Registry
- Jobs/workflows/webhooks/integration health.

## Phase 9 — Payload retirement (approved migration)
- Rehearsed migration, parity verification, fallback window, dependency removal.

## Phase 10 — Final hardening & release
- Regression/security/performance/accessibility/backup-restore verification.

## Immediate next approved action
Owner approves production recovery sequence (Vercel identity/output-dir/env, correct Neon target, backup, migrate, controlled admin creation, verification). No writes before explicit per-step approval.
