# ZERO & ONE — ZOS Enterprise Master Blueprint v1.0

**Project:** ZERO & ONE ZOS (Unified Operating Platform)  
**Version:** 1.0  
**Date:** 2026-12-09  
**Status:** BLUEPRINT COMPLETE (research/preparation). **Not implemented.**  
**Repository:** `/home/rabbit/Desktop/zos/Updated`  
**GitHub:** `https://github.com/zeroandonetechsolution/zos.git`

## 0. Executive Statement

This blueprint defines the target enterprise architecture for ZOS as a modular-monolith, API-first, security-governed operating platform for ZERO & ONE. It consolidates nine workstreams into one implementation-ready plan: architecture, directorates, AI autonomy/governance, identity/governance, database/API, automation, infrastructure/deployment, implementation/acceptance, and existing-repository reconciliation.

**Hard constraints (non-negotiable):**
- No CMS, no Payload CMS, no Website Directorate, no CMS reintroduction.
- Public website remains static/app-managed (`src/content/site-content.json` + site-content libs).
- No production DB access/modification, no deploy, no destructive cleanup, no secrets exposure.
- Preserve existing uncommitted work and existing product/release/milestone records/FKs.

## 1. Workstream Consolidation

| Workstream | Deliverable | Status |
|---|---|---|
| 1. Enterprise Architecture | `docs/ZOS_SYSTEM_ARCHITECTURE.md` | Complete |
| 2. Nine Directorates | `docs/ZOS_DIRECTORATE_SPECIFICATIONS.md` | Complete |
| 3. AI Agent Architecture | `docs/ZOS_AI_AUTONOMY_AND_GOVERNANCE.md` | Complete |
| 4. Identity & Governance | this doc §5 + `docs/ZOS_INFRASTRUCTURE_AND_SECURITY.md` | Complete |
| 5. Database & Integrations | `docs/ZOS_DATABASE_AND_API_ARCHITECTURE.md` | Complete |
| 6. Automation & Autonomy | this doc §7 + directorate/AI docs | Complete |
| 7. Infrastructure & Deployment | `docs/ZOS_INFRASTRUCTURE_AND_SECURITY.md` | Complete |
| 8. Implementation & Acceptance | `docs/ZOS_IMPLEMENTATION_AND_ACCEPTANCE_PLAN.md` | Complete |
| 9. Existing Repo Reconciliation | `docs/ZOS_EXISTING_REPOSITORY_RECONCILIATION.md` | Complete |

## 2. Current Baseline (Verified)

- **Stack:** Next.js 15.4.11 (App Router, standalone), React 19.1, TypeScript 5.8.3, Tailwind 4.1.8, PostgreSQL (`pg`), Vitest/Playwright.
- **Active surfaces:** public website; ZOS Studio `/zos/*`; ZOS API `/api/zos/v1/*` (31 route files / 56 handlers); public enquiry API `/api/v1/enquiries`.
- **Auth:** native `zos_session` cookie, PBKDF2 password verification, TOTP MFA (AES-256-GCM encrypted secret), CSRF double-submit + origin checks, server-side RBAC.
- **RBAC:** 7 active roles (`super_admin`, `admin`, `company_director`, `department_manager`, `product_manager`, `auditor`, `read_only_observer`); legacy CMS roles map to read-only observer.
- **Data:** local Postgres guard blocks non-local hosts unless `ZOS_ALLOW_REMOTE_DB=1`. Runtime `ensure*Tables()` creates ZOS tables (transitional risk).
- **Directorates present (partial):** Command Centre, Company Office, Product Directorate, Infrastructure, Security & Governance, Intelligence & Reports, Automation Office, Integration Registry, Settings.
- **CMS:** removed from active runtime; retired paths blocked by middleware. Legacy artifacts remain historical only.
- **Verification baseline (latest recorded):** typecheck/lint/unit/build passed in recent pass; Playwright 24/24 passed before latest edits (must be rerun after latest edits).

## 3. Target Enterprise Architecture

```mermaid
flowchart TB
  subgraph Clients
    Staff[ZOS Staff Users]
    Public[Public Visitors]
  end
  subgraph App[ZOS Modular Monolith - Next.js]
    UI[ZOS Studio UI / Public Site]
    MW[Middleware: auth gate, rate limit, retired-path block]
    API[ZOS API v1 + Public API]
    AUTH[AuthN/AuthZ/MFA/CSRF/Audit]
    DOM[Domain Modules]
    AI[AI Orchestration - proposed]
  end
  subgraph Data
    PG[(PostgreSQL)]
    OBJ[(S3/MinIO)]
    AUD[(Audit/Event Records)]
  end
  subgraph Async[Proposed Async Plane]
    Q[Queue/Outbox]
    WK[Worker/Scheduler]
  end
  subgraph External[External/Approved]
    LLM[Model Providers]
    INT[Integrations/Webhooks]
  end
  subgraph Obs[Observability]
    PROM[Prometheus/Grafana]
    LOG[Central Logs/Traces]
  end

  Staff --> MW --> UI --> API
  Public --> MW --> UI
  API --> AUTH --> DOM
  DOM --> PG
  DOM --> OBJ
  DOM --> AUD
  DOM --> Q --> WK
  WK --> INT
  AI --> AUTH
  AI --> Q
  AI --> LLM
  API --> PROM
  WK --> PROM
  DOM --> LOG
```

### 3.1 Boundaries
- **UI:** server components for protected pages; client consoles for interactive workflows.
- **API:** versioned JSON envelope `{data,error}`; same contracts used by UI.
- **Domain:** `src/lib/zos/*` owns business rules/SQL; no DB access from UI.
- **Data:** PostgreSQL is system of record; object storage for files/exports.
- **Async:** worker/queue for automations, reports, webhooks, AI jobs (proposed).
- **AI:** model gateway + policy engine + tool router; no direct privileged mutation without checks.

### 3.2 Scalability & Modularity
- Scale app horizontally (stateless) after moving rate-limit/job state to shared stores.
- Keep module boundaries by directorate domain; extract only AI/connector workers if needed.
- Use outbox/events for cross-module side effects.

## 4. Nine-Directorate Operating Model

| Directorate | Primary purpose | Existing state | Key APIs (current/proposed) |
|---|---|---|---|
| Command Centre | executive situational awareness | partial | health/intelligence/audit aggregates |
| Company Office | org structure, assignments, docs, announcements | partial | company/* |
| Product Directorate | product lifecycle, releases, milestones, incidents | partial | products/* |
| Infrastructure Directorate | runtime/asset/backup health | partial | infrastructure/health |
| Security & Governance | identity, sessions, MFA, audit, policy | partial | auth/users/sessions/audit/csrf |
| Intelligence & Reports | KPIs, reports, exports, evidence | partial | intelligence/* |
| Automation Office | workflows, schedules, runs, approvals | partial | automation/* |
| Integration Registry | connectors, webhooks, health, secrets refs | partial | integrations/* |
| Settings | safe config and policy knobs | partial | settings |

All directorates require: purpose, workflows, UI, data ownership, APIs, permissions, AI limits, approval gates, failure recovery, acceptance criteria (detailed in `ZOS_DIRECTORATE_SPECIFICATIONS.md`).

## 5. Identity and Governance

### 5.1 Authentication
- Email/password login with PBKDF2 hash verification.
- Session token random, stored server-side as SHA-256 hash.
- Cookie: `zos_session`, HttpOnly, SameSite=Lax, Secure in production, path `/`.
- Idle/absolute timeout policy (target); current TTL setting exists.

### 5.2 MFA
- TOTP (RFC 6238 style) with AES-256-GCM encrypted secret at rest.
- Privileged roles require MFA verification for session elevation.
- Proposed: recovery codes, admin reset workflow, MFA enrollment audit.

### 5.3 RBAC / Permission Hierarchy
- Roles: Super Admin, Admin, Company Director, Department Manager, Product Manager, Auditor, Read-only Observer.
- Permissions: `dashboard.read`, `company.read/manage`, `products.read/manage`, `infrastructure.read/manage`, `security.read/manage`, `audit.read`, `automation.read/manage`, `integrations.read/manage`, `settings.read/manage`.
- Enforcement: middleware (coarse) + server-side `requireZosPermission` (authoritative) + UI gating (convenience only).

### 5.4 CSRF/API Security
- Double-submit CSRF cookie/header for unsafe methods.
- Origin/host validation.
- Rate limiting for auth/API.
- Input validation and safe JSON errors.

### 5.5 Service/Agent Identities
- Proposed `zos_service_accounts` and `zos_agent_identities` with scoped permissions, short-lived tokens/keys, owner, rotation, audit.

### 5.6 Audit/Approvals/Policy
- `zos_audit_log` append-only governance record.
- Proposed `zos_approval_requests` for sensitive actions.
- Policy engine evaluates actor, role, data class, autonomy level, tool, environment.

## 6. Database and Integration Architecture

```mermaid
erDiagram
  users ||--o{ zos_sessions : has
  users ||--o{ zos_org_assignments : assigned
  zos_departments ||--o{ zos_org_assignments : contains
  products ||--|| zos_product_meta : meta
  products ||--o{ zos_product_releases : releases
  products ||--o{ zos_product_milestones : milestones
  products ||--o{ zos_product_incidents : incidents
  zos_automations ||--o{ zos_automation_runs : runs
  zos_integrations ||--o{ zos_integration_health : health
  users ||--o{ zos_audit_log : acts
```

- **Migration target:** versioned SQL migrations; CI clean-DB apply; prod backup+approval+rollback.
- **API versioning:** `/api/zos/v1`; additive in v1; breaking => v2.
- **Integrations:** registry stores metadata and secret references only; outbound webhooks signed/idempotent; retries/backoff/dead-letter.
- **Backup/restore:** Postgres logical backup + PITR target; object storage versioning; quarterly restore drills.

## 7. Automation and Autonomy

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Approved: policy review
  Approved --> Scheduled
  Scheduled --> Running: trigger/manual/schedule
  Running --> Succeeded
  Running --> Failed
  Failed --> Retry: retry policy
  Retry --> Running
  Failed --> DeadLetter: retries exhausted
  Running --> AwaitingApproval: sensitive step
  AwaitingApproval --> Running: approved
  AwaitingApproval --> Cancelled: denied
  Succeeded --> [*]
  DeadLetter --> [*]
  Cancelled --> [*]
```

- Safe automatic: read-only checks, report snapshots, stale-session cleanup (idempotent).
- Approval required: security settings, privilege changes, destructive ops, external side effects, finance/customer-impacting actions.
- Controls: idempotency keys, locks, retry caps, audit, kill switch.

## 8. AI Orchestration and Governance

```mermaid
flowchart LR
  REQ[User/Job Request] --> POL[Policy + RBAC + Autonomy Check]
  POL --> PLAN[Planner]
  PLAN --> GATE[Tool Gate]
  GATE --> TOOLS[Approved ZOS Tools]
  PLAN --> RAG[RAG Retriever]
  RAG --> KG[(Approved Knowledge Index)]
  PLAN --> GW[Model Gateway]
  GW --> LLM[Approved Models]
  TOOLS --> AUD[Audit/Trace/Cost]
  LLM --> AUD
  GATE --> HITL[Human Approval]
  HITL --> TOOLS
```

- **L0 observe, L1 recommend, L2 approve-to-execute, L3 restricted auto, L4 coordinated multi-agent** (policy-bound).
- No unrestricted autonomous access; no secrets to models; no self-approval.
- Model gateway abstracts providers; RAG uses approved indexed sources with citations.

## 9. Infrastructure and Deployment

- **Dev:** Docker compose Postgres/MinIO/app/Prometheus/Grafana.
- **Prod target:** reverse proxy + stateless app + worker + managed Postgres + object storage + metrics/logs/alerts.
- **Missing now:** postgres exporter service, worker/queue, centralized logs/traces, IaC, backup automation evidence.
- **Release:** immutable image, migration gate, health checks, rollback to previous image.

## 10. Implementation and Acceptance

Phases (dependency-aware): stabilization -> migrations/CI -> identity/governance -> company -> products -> infra/security ops -> integrations -> automation worker -> intelligence -> AI L0-L1 -> governed L2+ -> production readiness.

Acceptance requires: real workflow tests, RBAC/CSRF/validation evidence, migration/rollback plan, observability, updated docs. See `ZOS_IMPLEMENTATION_AND_ACCEPTANCE_PLAN.md`.

## 11. Existing Repository Reconciliation

- **Reuse now:** Next.js app shell, DB local-safety guard, session/MFA/CSRF/RBAC/audit patterns, ZOS route structure, public site snapshot.
- **Reuse with verification:** runtime-created schemas, company/product partial features, automation/integration checks, rate limiting.
- **Incomplete:** company/product end-to-end workflows, migration framework, worker/queue, AI runtime, full test matrix.
- **Obsolete/inconsistent:** CMS-era docs/assumptions, runtime schema creation as long-term strategy, missing exporter service.
Details: `ZOS_EXISTING_REPOSITORY_RECONCILIATION.md`.

## 12. Key Risks and Dependencies

- Schema drift from runtime `ensure*Tables()` (high).
- In-memory rate limiting/automation (medium/high at scale).
- Dirty worktree regression risk (medium).
- Missing CI/migration/backup automation (high for prod).
- AI provider/data-governance decisions unavailable (blocks L2+).

## 13. Final Blueprint Rule

This blueprint is complete only as **research and planning**. No application feature implementation, schema migration, production access, deployment, or destructive action was performed. Implementation begins only after explicit owner approval.
