# ZOS Directorate Specifications

**Version:** 1.0 (Blueprint)  
**Date:** 2026-12-09  
**Status:** Proposed specifications. Existing implementation is partial; see reconciliation doc.

## Global Rules

- All directorates use server-side ZOS auth/RBAC/CSRF/audit.
- No CMS, Payload CMS, or Website Directorate.
- Every mutating action requires permission, validation, audit event, and user-safe response.
- Human approval is required for sensitive/destructive/security-critical/external/financial-impact actions.
- AI actions are bounded by autonomy level (L0-L4) and policy.

## 1. Command Centre

### Purpose
Executive operational overview of company health, priorities, alerts, and cross-directorate status.

### Responsibilities
- Aggregate KPIs and health signals from directorates.
- Surface pending approvals, incidents, failed jobs, and security alerts.
- Provide drill-down links to source records.

### Features / Workflows
- Dashboard cards: users/sessions, products, incidents, automation runs, integrations, audit events, enquiries.
- Alert queue: acknowledge/assign/escalate (proposed).
- Daily/weekly executive report generation (proposed).

### Interfaces / Data / APIs
- UI: `/zos/dashboard`.
- APIs: `/api/zos/v1/health`, `/api/zos/v1/intelligence`, `/api/zos/v1/audit` (read), directorate summaries.
- Data: read-only aggregates from domain tables.

### Permissions
- Read: `dashboard.read`. Acknowledge/assign alerts (proposed): `settings.manage` or future `command.manage`.

### AI Capabilities
- L0: anomaly summaries. L1: priority recommendations. L2: draft incident/exec report. L3/L4: not for destructive actions.

### Human Approval
- Required for external notifications, escalations with customer impact, or policy changes.

### Failure/Recovery
- If a source unavailable, show partial dashboard with "unavailable" state; never fabricate metrics.

### Acceptance Criteria
- Metrics come from real DB/API queries; partial failures isolated; role-restricted actions enforced.

## 2. Company Office

### Purpose
Manage company structure, departments, assignments, policies, and internal announcements.

### Responsibilities
- Department registry and hierarchy.
- User assignment to departments/titles/scopes.
- Company documents and announcements.

### Features / Workflows
- CRUD/archive departments; prevent duplicate names/invalid parent loops.
- Assign/unassign users; primary assignment rule; history/audit.
- Document draft/review/approve/archive workflow.
- Announcements targeted by audience and publish window.

### Interfaces / Data / APIs
- UI: `/zos/company`.
- APIs: `/api/zos/v1/company/departments`, `/assignments`, `/directory`, `/documents`, `/announcements`, `/history`.
- Data: `zos_departments`, `zos_org_assignments`, `zos_company_documents`, `zos_company_announcements`, `users`, `zos_audit_log`.

### Permissions
- Read: `company.read`. Manage: `company.manage`.

### AI Capabilities
- L0: org gap analysis. L1: restructure suggestions/draft announcements. L2: draft document updates for approval. No autonomous personnel actions.

### Human Approval
- Required for assignment changes affecting privileged access, policy publication, broad announcements.

### Failure/Recovery
- Validation blocks invalid hierarchy/duplicates; archive instead of destructive delete where references exist.

### Acceptance Criteria
- Real users only; hierarchy renders from DB; search/filter/pagination work; audit history visible; unauthorized mutations 401/403.

## 3. Product Directorate

### Purpose
Operate the internal product lifecycle and product health registry.

### Responsibilities
- Product registry/profile ownership.
- Lifecycle, releases, milestones, incidents, activity.

### Features / Workflows
- Create/edit/archive product; assign owner/manager/category/stage.
- Manage releases/milestones with status transitions.
- Track incidents (severity/status/owner/resolution).
- Product detail page with timeline/activity/reporting.

### Interfaces / Data / APIs
- UI: `/zos/products` and product detail (proposed/partial).
- APIs: `/api/zos/v1/products/operations`, `/api/zos/v1/products/[id]`, `/api/zos/v1/products/incidents`.
- Data: `products`, `zos_product_meta`, `zos_product_releases`, `zos_product_milestones`, `zos_product_incidents`, `zos_audit_log`.

### Permissions
- Read: `products.read`. Manage: `products.manage`.

### AI Capabilities
- L0: health scoring/anomaly detection. L1: release risk/milestone slip recommendations. L2: draft release notes/incident summaries. L3: only internal non-destructive tasks (e.g., create draft report) if explicitly enabled.

### Human Approval
- Required for public release publication, customer-impacting status, incident closure with external comms.

### Failure/Recovery
- Preserve existing product FKs; block orphaned release/milestone/incident records; soft-archive products.

### Acceptance Criteria
- Existing releases/milestones remain accessible; CRUD audited; invalid transitions rejected; detail view uses real records.

## 4. Infrastructure Directorate

### Purpose
Provide visibility and controlled operations for infrastructure health and assets.

### Responsibilities
- Runtime/DB/storage health checks.
- Environment/service inventory (proposed).
- Backup/restore status tracking (proposed).

### Features / Workflows
- Health snapshot dashboard and history.
- Service inventory records (non-secret metadata).
- Backup verification records and restore drill logs.

### Interfaces / Data / APIs
- UI: `/zos/infrastructure`.
- APIs: `/api/zos/v1/infrastructure`, `/api/zos/v1/health`.
- Data: runtime checks now; `zos_infra_services`, `zos_infra_snapshots` proposed.

### Permissions
- Read: `infrastructure.read`. Manage: `infrastructure.manage`.

### AI Capabilities
- L0: detect degradation patterns. L1: recommend remediation. L2: open incident ticket draft. L3: run safe diagnostics only.

### Human Approval
- Required for restarts, failover, scaling, backup restore, destructive cleanup.

### Failure/Recovery
- Health probes timeout safely; no secrets exposed; partial results marked unavailable.

### Acceptance Criteria
- Checks are real; no credential leakage; errors isolated per component.

## 5. Security & Governance

### Purpose
Control identity, access, sessions, audit, and policy enforcement.

### Responsibilities
- User lifecycle and role assignment.
- Session/MFA management.
- Audit visibility and security policy.

### Features / Workflows
- User create/disable/role change/reset.
- Session list/revoke; MFA setup/verify/disable.
- Audit log filtering/export (permissioned).
- Approval policies and emergency shutdown (proposed).

### Interfaces / Data / APIs
- UI: `/zos/security`, `/zos/account`.
- APIs: `/api/zos/v1/users`, `/sessions`, `/audit`, `/auth/*`, `/csrf`.
- Data: `users`, `zos_sessions`, `zos_audit_log`, settings.

### Permissions
- Read: `security.read`/`audit.read`. Manage: `security.manage`.

### AI Capabilities
- L0: suspicious login/session anomaly detection. L1: access review recommendations. L2: draft access revocation proposals. No autonomous privilege escalation.

### Human Approval
- Required for role elevation, MFA reset, emergency shutdown, secret rotation actions.

### Failure/Recovery
- Fail closed on auth/RBAC/CSRF errors; preserve audit trail; lockout/rate-limit abuse.

### Acceptance Criteria
- 401/403 correct; privileged actions audited; session revocation effective; no secret exposure.

## 6. Intelligence & Reports

### Purpose
Provide trustworthy reporting across operations, security, products, and automations.

### Responsibilities
- KPI/report definitions and scheduled runs.
- Exports and evidence packs.
- Data lineage/provenance.

### Features / Workflows
- Report catalog, run history, CSV/JSON export.
- Cross-domain metrics (read-only).
- AI-generated summaries with citations to source records (proposed).

### Interfaces / Data / APIs
- UI: `/zos/intelligence`.
- APIs: `/api/zos/v1/intelligence`, `/api/zos/v1/intelligence/export`.
- Data: aggregates from domain tables; `zos_reports`, `zos_report_runs` proposed.

### Permissions
- Read: dashboard/intelligence read permissions by role. Export/manage: privileged roles (proposed `intelligence.manage`).

### AI Capabilities
- L0-L1: summaries/trends. L2: draft reports. L3: scheduled internal report generation. Must include source references.

### Human Approval
- Required for external distribution or reports containing sensitive data.

### Failure/Recovery
- Exports fail safely; partial data clearly labeled; no synthetic metrics.

### Acceptance Criteria
- Numbers reconcile with source queries; exports permission-checked and audited.

## 7. Automation Office

### Purpose
Safely automate internal workflows and scheduled checks.

### Responsibilities
- Automation definitions, schedules, runs, approvals.
- Retries/idempotency/failure handling.

### Features / Workflows
- Create/enable/disable/run automation.
- View run history/output/errors.
- Approval-gated automations for sensitive actions.
- Event-driven triggers (proposed).

### Interfaces / Data / APIs
- UI: `/zos/automation`.
- APIs: `/api/zos/v1/automation`, `/automation/[id]/run`, `/automation/run-due`.
- Data: `zos_automations`, `zos_automation_runs`; queue/outbox proposed.

### Permissions
- Read: `automation.read`. Manage/run: `automation.manage`.

### AI Capabilities
- L0: suggest automations. L1: propose workflow drafts. L2: create disabled draft automation. L3: execute only pre-approved low-risk jobs. L4: multi-step internal orchestration under policy.

### Human Approval
- Required for automations that mutate security settings, external systems, finances, or destructive ops.

### Failure/Recovery
- Idempotent job keys, retry caps, dead-letter, manual rerun, kill switch.

### Acceptance Criteria
- Runs recorded; no duplicate side effects; failures visible; manual run audited.

## 8. Integration Registry

### Purpose
Register and govern internal/external system integrations.

### Responsibilities
- Integration catalog, ownership, environments, health, secrets references.
- Webhook/event contracts and delivery status.

### Features / Workflows
- Register integration metadata (no raw secrets).
- Health checks and status history.
- Webhook endpoint registry and replay (proposed).
- Product linkage.

### Interfaces / Data / APIs
- UI: `/zos/integrations`.
- APIs: `/api/zos/v1/integrations`.
- Data: currently runtime checks; proposed `zos_integrations`, `zos_integration_secrets_refs`, `zos_integration_health`, `zos_webhooks`.

### Permissions
- Read: `integrations.read`. Manage: `integrations.manage`.

### AI Capabilities
- L0: detect failing integrations. L1: suggest remediation. L2: draft connector config. No autonomous secret changes.

### Human Approval
- Required for enabling outbound connectors, secret rotation, webhook replay affecting external systems.

### Failure/Recovery
- Circuit breaker, retry with backoff, disable integration, rotate credentials.

### Acceptance Criteria
- No secrets stored in plaintext; health/status auditable; product linkage explicit.

## 9. Settings

### Purpose
Manage safe platform configuration and policy knobs.

### Responsibilities
- Organization/profile settings.
- Security/session/password/audit-retention settings.
- Feature flags/policy references (proposed).

### Features / Workflows
- View/update validated settings.
- Audit every setting change (before/after metadata, no secrets).

### Interfaces / Data / APIs
- UI: `/zos/settings`.
- APIs: `/api/zos/v1/settings`.
- Data: `zos_settings`.

### Permissions
- Read: `settings.read`. Manage: `settings.manage`.

### AI Capabilities
- L0-L1: recommend safer defaults. L2: draft config change proposal. No autonomous setting changes.

### Human Approval
- Required for security-impacting settings and retention reductions.

### Failure/Recovery
- Validation rejects unsafe values; defaults used when missing; changes auditable.

### Acceptance Criteria
- Typed validation; audited changes; runtime consumers use settings safely.
