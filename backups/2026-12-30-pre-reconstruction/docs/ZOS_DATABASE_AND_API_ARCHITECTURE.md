# ZOS Database and API Architecture

**Version:** 1.0 (Blueprint)  
**Date:** 2026-12-09  
**Status:** Proposed target. Current implementation uses runtime `CREATE TABLE IF NOT EXISTS` in app code.

## 1. Database Architecture

- **Primary DB:** PostgreSQL (local dev currently; managed Postgres in production target).
- **Access pattern:** parameterized SQL via `pg` pool (`src/lib/zos/db.ts`); no ORM currently.
- **Schema strategy (target):** versioned SQL migrations in `migrations/` with checksum tracking; CI applies to ephemeral DB; production requires backup + approval + rollback plan. Current `ensure*Tables()` is transitional and must be replaced by migrations.
- **Naming:** `zos_*` for ZOS-owned tables; existing `products`/`enquiries`/`users` preserved.

## 2. Domain Ownership

| Domain | Tables (current) | Proposed additions |
|---|---|---|
| Identity/Auth | `users`, `zos_sessions` | `zos_user_identities`, `zos_mfa_recovery_codes`, `zos_service_accounts`, `zos_agent_identities` |
| Governance | `zos_audit_log`, `zos_settings` | `zos_approval_requests`, `zos_policies`, `zos_policy_decisions` |
| Company | `zos_departments`, `zos_org_assignments`, `zos_company_documents`, `zos_company_announcements` | `zos_department_history` (optional; audit may suffice) |
| Products | `products`, `zos_product_meta`, `zos_product_releases`, `zos_product_milestones`, `zos_product_incidents` | `zos_product_activity`, `zos_product_attachments` |
| Automation | `zos_automations`, `zos_automation_runs` | `zos_jobs`, `zos_job_attempts`, `zos_schedules`, `zos_event_outbox` |
| Integrations | none (runtime checks) | `zos_integrations`, `zos_integration_envs`, `zos_integration_health`, `zos_webhook_endpoints`, `zos_webhook_deliveries` |
| Intelligence | none (aggregates) | `zos_reports`, `zos_report_runs`, `zos_report_exports` |
| Public | `enquiries` | `zos_enquiry_assignments`, `zos_enquiry_notes` |

## 3. Entity Relationships (Core)

```mermaid
erDiagram
  users ||--o{ zos_sessions : has
  users ||--o{ zos_audit_log : acts
  users ||--o{ zos_org_assignments : assigned
  zos_departments ||--o{ zos_org_assignments : contains
  zos_departments ||--o{ zos_departments : parent
  users ||--o{ zos_company_documents : authors
  users ||--o{ zos_company_announcements : authors

  products ||--|| zos_product_meta : has
  products ||--o{ zos_product_releases : has
  products ||--o{ zos_product_milestones : has
  products ||--o{ zos_product_incidents : has
  users ||--o{ zos_product_meta : owns_manages

  zos_automations ||--o{ zos_automation_runs : runs
  users ||--o{ zos_automation_runs : triggers

  zos_integrations ||--o{ zos_integration_health : checks
  zos_webhook_endpoints ||--o{ zos_webhook_deliveries : delivers

  users ||--o{ zos_approval_requests : requests
  users ||--o{ zos_approval_requests : approves
```

## 4. Key Table Contracts

### Identity
- `users`: canonical human identity; preserve existing rows. Required fields: email unique, role, account_status, password hash/salt, MFA flags.
- `zos_sessions`: hashed token only; expiry/revocation/IP/UA/mfa_verified; index by user and expiry.

### Governance
- `zos_audit_log`: append-only events. Fields: actor, action, resource_type/id, summary, request_id, ip, metadata JSONB, created_at. No update/delete API.
- `zos_settings`: typed keys with validation; audited changes.

### Company
- `zos_departments`: unique lower(name), optional parent/lead, status.
- `zos_org_assignments`: user+department+title+scope+primary+status; enforce one active primary per user (DB constraint/index).

### Products
- `products`: existing registry (preserve). 
- `zos_product_meta`: 1:1 by product_id; owner/manager/category/lifecycle.
- `zos_product_releases/milestones/incidents`: FK to products ON DELETE RESTRICT (target) or CASCADE only with explicit approval; prefer archive.

## 5. Data Lifecycle

| Data | Create | Update | Archive/Delete | Retention |
|---|---|---|---|---|
| Audit logs | append | never | retention job after policy window | min 365 days default |
| Sessions | login | last_seen | revoke/expire cleanup | 30-90 days post-expiry |
| Users | admin/invite | admin/self limited | disable (default), hard delete exceptional | per HR/legal policy |
| Company records | manager/admin | manager/admin | archive | long-term |
| Product records | manager/admin | manager/admin | archive/soft-delete | long-term |
| Incidents/runs | system/user | status transitions | retain | operational + audit |
| Enquiries | public | internal status | archive/anonymize | configurable |

## 6. Migration Strategy

1. Inventory existing runtime-created tables and constraints.
2. Create baseline SQL migration capturing current canonical schema.
3. Add migration runner (idempotent, checksumed, transaction-aware where possible).
4. For each change: forward migration + rollback note + backup requirement.
5. CI: run migrations on clean Postgres; run tests.
6. Prod: backup/snapshot, maintenance window if needed, apply, smoke test, rollback plan ready.
7. Remove runtime `ensure*Tables()` after migration parity.

## 7. API Architecture

### Conventions
- Base: `/api/zos/v1` (internal, authenticated). Public: `/api/v1`.
- JSON envelope: `{ data, error }`.
- Auth: `zos_session` cookie; CSRF for unsafe methods.
- Errors: 400 validation, 401 unauthenticated, 403 forbidden/CSRF/MFA, 404 not found, 409 conflict, 429 rate-limited, 500 internal.
- Pagination: `page`, `limit`, return `total/page/limit`.
- Filtering: explicit query params; no arbitrary SQL.
- IDs: integer IDs currently; future UUIDs for new external-facing resources acceptable.

### Versioning
- URL major version (`v1`).
- Backward-compatible additive changes within v1.
- Breaking changes require `v2` or deprecation window.

### Endpoint Inventory (Current)

| Area | Endpoints | Methods |
|---|---|---|
| Auth | `/auth/login`, `/auth/logout`, `/auth/mfa/setup|verify|verify-login|disable` | POST |
| CSRF | `/csrf` | GET/POST |
| Me | `/me` | GET |
| Users | `/users`, `/users/[id]` | GET/POST/PATCH |
| Sessions | `/sessions`, `/sessions/[id]` | GET/DELETE |
| Audit | `/audit` | GET |
| Settings | `/settings` | GET/PATCH |
| Company | `/company/departments|assignments|directory|documents|announcements|history` | GET/POST/PATCH/DELETE (varies) |
| Products | `/products/operations`, `/products/[id]`, `/products/incidents` | GET/POST/PATCH/DELETE |
| Infrastructure | `/infrastructure`, `/health` | GET |
| Intelligence | `/intelligence`, `/intelligence/export` | GET |
| Automation | `/automation`, `/automation/[id]/run`, `/automation/run-due` | GET/POST/PATCH/DELETE |
| Integrations | `/integrations` | GET/POST (as implemented) |

## 8. API Security Controls

- Session lookup + role normalization + permission check per request.
- CSRF origin/host + double-submit for unsafe methods.
- Rate limit by IP and sensitive route.
- Input schema validation and length limits.
- Audit on mutations and denied access.
- No stack traces/secrets in responses.

## 9. Event Architecture (Proposed)

- **Outbox table:** `zos_event_outbox` for reliable domain events.
- **Event types:** `company.assignment.changed`, `product.incident.created`, `automation.run.failed`, `security.session.revoked`, etc.
- **Consumers:** notification, audit export, report refresh, AI indexer, webhooks.
- **Delivery:** at-least-once; consumers must be idempotent.

## 10. Webhooks and Integrations

- Registry stores endpoint metadata, env, product linkage, secret reference, enabled flag.
- Outbound deliveries signed (HMAC), timestamped, idempotency key.
- Delivery log with response code, latency, retry count.
- Retry: exponential backoff + cap + dead-letter.
- Inbound webhooks: signature verification, replay protection, rate limit.

## 11. Backup and Restore

- Nightly logical backup + WAL/PITR (managed Postgres target).
- Object storage versioning/backup.
- Quarterly restore drill to non-production environment.
- Backup scope includes ZOS tables and legacy preserved tables; exclude secrets.
- RPO/RTO defined in infra plan.
