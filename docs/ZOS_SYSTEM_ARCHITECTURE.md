# ZOS System Architecture

**Version:** 1.0 (Blueprint)  
**Date:** 2026-12-09  
**Status:** Proposed target architecture (not implemented)

## 1. Architecture Principles

- **Modular monolith first:** one deployable Next.js/Node service with strict domain modules; extract services only when scale, isolation, or compliance requires it.
- **API-first:** every directorate capability exposed through versioned ZOS APIs; UI consumes same contracts.
- **Server-enforced governance:** authn, RBAC, CSRF, validation, audit, and approval checks execute server-side.
- **No CMS/Website Directorate:** public website remains static/app-managed content; no Payload/CMS runtime.
- **Local-dev safety:** DB client refuses non-local hosts unless explicitly overridden.
- **Evidence over assumption:** existing verified components are reused; gaps are tracked as decisions/tasks.

## 2. Context Diagram

```mermaid
flowchart LR
  U[ZOS Users\nSuper Admin/Admin/Director/Manager/Auditor/Observer] --> WEB[ZOS Studio Web\nNext.js App Router]
  PUB[Public Visitors] --> SITE[Public Website\nStatic/App-managed Content]
  WEB --> API[ZOS API /api/zos/v1/*]
  SITE --> PUBAPI[Public API /api/v1/*]
  API --> AUTH[Auth/RBAC/MFA/CSRF/Audit]
  API --> DOM[Domain Modules]
  DOM --> PG[(PostgreSQL)]
  DOM --> OBJ[(S3/MinIO Object Storage)]
  DOM --> BUS[(Event/Job Outbox\nproposed)]
  BUS --> WORKER[Worker/Scheduler\nproposed]
  WORKER --> INT[External Integrations]
  INT --> OBS[Metrics/Logs/Alerts]
  DOM --> OBS
  AI[AI Orchestration Layer\nproposed] --> DOM
  AI --> GATEWAY[Model Gateway\nproposed]
  GATEWAY --> LLM[Approved Model Providers]
  AI --> RAG[(RAG Index\nproposed)]
```

## 3. Application Boundaries

| Boundary | Responsibility | Current state |
|---|---|---|
| Public Website | Marketing/company/product/public content, enquiry capture | Existing, static content snapshot |
| ZOS Studio UI | Authenticated internal operations across 9 directorates | Existing partial |
| ZOS API | Versioned internal API, session-authenticated | Existing partial (`/api/zos/v1`) |
| Public API | Unauthenticated/public-safe endpoints (enquiry) | Existing minimal |
| Domain Services (`src/lib/zos/*`) | Business logic, validation, data access | Existing partial |
| Data Stores | PostgreSQL primary system of record; object storage for files | Existing partial |
| Worker/Scheduler | Async jobs, automation runs, notifications, reports | Proposed (in-process tasks exist) |
| AI Orchestration | Agent registry, planning, tool execution, approvals, evals | Proposed |
| Observability | Metrics/logs/traces/alerts/audit exports | Partial (Prometheus/Grafana/audit table) |

## 4. Frontend Architecture

- **Route groups:** `src/app/(public)` equivalent public routes; `src/app/zos/login`; `src/app/zos/(protected)/*` for directorates.
- **Server components by default:** protected layout resolves session server-side (`getControlRoomSession`) and redirects unauthenticated users.
- **Client components:** interactive consoles/forms use `zosMutate` (CSRF-aware) and local state; no direct privileged DB access.
- **UI system:** existing ZOS/control-room components and ZERO & ONE visual language; avoid generic SaaS redesign.
- **Error handling:** user-safe errors, empty states, loading states; 401/403/404/422/429 mapped consistently.

## 5. Backend Architecture

- **Handlers:** `src/app/api/zos/v1/**/route.ts` validate input, enforce CSRF for unsafe methods, require permission, call domain service, emit audit.
- **Domain layer:** `src/lib/zos/*.ts` owns queries/business rules; no UI logic.
- **Auth layer:** `src/lib/zos/auth.ts` sessions, MFA gate, audit, JSON response helpers.
- **RBAC:** `src/lib/control-room/rbac.ts` role normalization + permission checks.
- **Data access:** `src/lib/zos/db.ts` parameterized SQL via `pg` pool.
- **Validation:** Zod/explicit guards at API boundary; DB constraints as final guard.

## 6. Service Communication and Data Flow

### 6.1 Read flow
```mermaid
sequenceDiagram
  participant B as Browser
  participant M as Middleware
  participant P as Protected Page/API
  participant A as Auth/RBAC
  participant D as Domain Service
  participant DB as PostgreSQL
  B->>M: GET /zos/products or /api/zos/v1/products/*
  M->>M: cookie/rate-limit/retired-path checks
  M->>P: forward
  P->>A: requireZosPermission(resource.read)
  A->>DB: session lookup (hashed token)
  A-->>P: session or 401/403
  P->>D: list/get query
  D->>DB: parameterized SELECT
  DB-->>D: rows
  D-->>P: domain DTO
  P-->>B: HTML/JSON
```

### 6.2 Mutating flow
```mermaid
sequenceDiagram
  participant B as Browser
  participant API as ZOS API
  participant CSRF as CSRF Validator
  participant A as Auth/RBAC
  participant D as Domain Service
  participant DB as PostgreSQL
  participant AUD as Audit Log
  B->>API: POST/PATCH/DELETE + session cookie + x-zos-csrf
  API->>CSRF: origin/host + double-submit token
  CSRF-->>API: ok/403
  API->>A: requireZosPermission(resource.manage)
  A-->>API: session/401/403
  API->>D: validate + execute
  D->>DB: transaction/SQL
  D-->>API: result
  API->>AUD: zosAudit(action, actor, resource, summary, metadata)
  API-->>B: 200/201/4xx
```

## 7. Domain Module Map

| Domain | Primary tables (current/proposed) | Owner directorate |
|---|---|---|
| Identity & sessions | users, zos_sessions, zos_audit_log, zos_settings | Security & Governance / Settings |
| Company | zos_departments, zos_org_assignments, zos_company_documents, zos_company_announcements | Company Office |
| Products | products, zos_product_meta, zos_product_releases, zos_product_milestones, zos_product_incidents | Product Directorate |
| Infrastructure | snapshots/checks (proposed tables), existing runtime checks | Infrastructure Directorate |
| Automation | zos_automations, zos_automation_runs, job queue (proposed) | Automation Office |
| Integrations | integration registry/health/events (proposed) | Integration Registry |
| Intelligence | report definitions/runs/exports (proposed), audit/content/enquiry aggregates | Intelligence & Reports |
| Public enquiries | enquiries | Command Centre / Company Ops |

## 8. Scalability and Modularity

- **Phase A (now):** modular monolith, single Postgres, single app process.
- **Phase B:** add worker process for automation/reporting/integration jobs; same codebase, separate entrypoint.
- **Phase C:** extract high-churn/high-risk domains (AI orchestration, integration connectors) into services behind internal APIs/events.
- **Scaling controls:** stateless app instances, DB pooling, read replicas for reporting, object storage for files, queue for async work, cache for public content.
- **Modularity rule:** domain modules may not import UI; UI may not query DB directly; cross-domain access via service interfaces.

## 9. Multi-Product Company Architecture

- `products` is the canonical product registry; all product artifacts link by `product_id`.
- Product-specific integrations use Integration Registry records scoped to product/environment.
- Product incidents/releases/milestones/meta are product-owned records; company ownership/manager links use user IDs.
- Future external products (e.g. Miracle Lamp) integrate via signed service identities, webhooks/events, and scoped API keys; no direct DB coupling.

## 10. Failure Isolation and Recovery

| Failure | Isolation | Recovery |
|---|---|---|
| DB unavailable | API returns controlled 503/500; UI shows error state | health checks, restart, failover/restore per runbook |
| Storage unavailable | media/integration check degraded; core auth/content unaffected | retry/backoff, fallback local dev only |
| External integration down | connector marked degraded; circuit breaker/retry queue | manual disable, replay idempotent jobs |
| Automation task failure | run recorded failed; no silent success | retry with cap, dead-letter, operator alert |
| AI provider failure | model gateway fallback/deny | circuit breaker, human escalation |
| Bad deployment | standalone release rollback | blue/green or previous image restart |

## 11. Security Architecture (Summary)

- Cookie session (`zos_session`, HttpOnly/SameSite/Lax/Secure in prod).
- PBKDF2 password verification; MFA for privileged roles.
- CSRF double-submit + origin/host validation.
- RBAC server-side on every protected route/API.
- Immutable audit events for security-sensitive actions.
- Rate limiting on login/API; move to shared store for multi-instance.

## 12. Observability Architecture

- **Metrics:** Prometheus `/api/metrics` (already present) + app/worker/job metrics.
- **Logs:** structured JSON logs with request/session/actor IDs (proposed standardization).
- **Traces:** OpenTelemetry for API->DB->integration->worker spans (proposed).
- **Audit:** `zos_audit_log` as governance record; export to immutable storage for compliance.
- **Alerts:** auth failures spike, 5xx rate, job backlog, DB/storage health, integration degradation.

## 13. Deployment Topology

```mermaid
flowchart TB
  subgraph Dev[Development]
    DevApp[Next.js dev/server] --> DevPG[(Local Postgres)]
    DevApp --> DevMinio[(Local MinIO)]
  end
  subgraph Prod[Production - proposed]
    RP[Reverse Proxy/TLS] --> App1[ZOS App Instance]
    RP --> App2[ZOS App Instance]
    App1 --> PG[(Managed PostgreSQL)]
    App2 --> PG
    App1 --> OBJ[(Object Storage)]
    App2 --> OBJ
    Worker[Worker/Scheduler] --> PG
    Worker --> OBJ
    Prom[Prometheus] --> App1
    Graf[Grafana] --> Prom
  end
```

## 14. Architecture Decisions (v1)

- Keep modular monolith until measured need for extraction.
- Keep PostgreSQL as system of record.
- Keep static/app-managed public content; no CMS.
- Introduce migrations before production schema evolution.
- Introduce worker/queue before high-volume automation/AI.
- Gate all AI side effects by autonomy level and approvals.
