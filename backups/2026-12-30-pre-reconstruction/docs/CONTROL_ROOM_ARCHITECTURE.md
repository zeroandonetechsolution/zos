# ZERO & ONE — Control Room Architecture

**Status:** Phase 1.5 formal planning (documentation only).  
**Date:** 2026-12-05  
**Scope:** Proprietary ZERO & ONE Control Room integrated into existing `zos` project (`/control-room`).  
**Evidence basis:** verified against repository at `e9e2f09` (`main`), Phase 0/1 handover docs, and source inspection. Unverified items are labeled.

## 1. Project vision and objectives
Build a proprietary, secure, auditable internal operating platform for ZERO & ONE that:
- Replaces Payload CMS Studio (`/cms-studio`) capability-by-capability.
- Preserves the existing public website and content workflows.
- Expands into company, product, infrastructure, security, intelligence, automation, and integration management.
- Remains integrated into the existing Next.js project (no separate repo/second website).
- Uses modular monolith + API-first design until scale/ownership justifies extraction.

## 2. Application boundaries
| Area | Boundary | Notes |
|---|---|---|
| Public website | `src/app/(frontend)/*` routes | Existing corporate site; must remain functional during migration. |
| Existing CMS admin (legacy) | `/cms-studio`, `/api/cms/*`, Payload GraphQL | Keep until Phase 9 retirement criteria met. |
| Control Room (new) | `/control-room/*` UI + `/api/control/v1/*` APIs | New protected surface; server-side authz required on every route/API. |
| Public APIs (existing) | `/api/v1/enquiries`, `/api/v1/search`, `/api/metrics` | Preserve contracts; may be internally refactored later behind stable interfaces. |
| Data | PostgreSQL (Neon in prod target TBD) + S3-compatible object storage (MinIO local / B2-compatible prod) | No direct product DB access across products; Control Room owns its domain tables. |

## 3. Public website and private Control Room relationship
- Same Next.js deployment, same repo, same design system tokens/fonts, separate route groups/layouts.
- Public site reads published content through a **content read service** (initially Payload-backed; later Control Room-backed) with stable DTOs.
- Control Room writes/governs content through Control Room services/APIs; publishing updates the same canonical content records used by public read services.
- Shared concerns: auth primitives, audit, storage, DB client, validation, logging, feature flags.
- No Control Room component may be imported into public routes except neutral UI primitives.

## 4. Recommended modular monolith architecture
**Decision:** modular monolith (Next.js App Router + Node runtime + PostgreSQL).  
**Why:** single deploy, shared types/auth/DB, low operational overhead, fits current team/repo, supports phased replacement of Payload.  
**Rule:** modules communicate via service interfaces/events; no cross-module table writes.

```mermaid
flowchart LR
  subgraph Public[Public Website]
    W[Frontend Routes]
  end
  subgraph CR[Control Room /control-room]
    UI[Protected UI]
  end
  subgraph API[API Layer]
    PAPI[Existing /api/v1 + Payload APIs]
    CAPI[/api/control/v1/*]
  end
  subgraph Domain[Module Services]
    AUTH[Auth/RBAC]
    WEB[Website Directorate]
    CO[Company Office]
    PROD[Product Directorate]
    INFRA[Infrastructure]
    GOV[Security & Governance]
    INTEL[Intelligence]
    AUTO[Automation]
    INTG[Integration Registry]
  end
  subgraph Data[Data/Infra]
    PG[(PostgreSQL)]
    OBJ[(S3-Compatible Storage)]
    Q[Jobs/Queue]
    OBS[Logs/Metrics/Audit]
  end
  W --> PAPI
  UI --> CAPI
  PAPI --> WEB
  CAPI --> AUTH
  CAPI --> WEB
  CAPI --> CO
  CAPI --> PROD
  CAPI --> INFRA
  CAPI --> GOV
  CAPI --> INTEL
  CAPI --> AUTO
  CAPI --> INTG
  AUTH --> PG
  WEB --> PG
  WEB --> OBJ
  CO --> PG
  PROD --> PG
  INFRA --> PG
  GOV --> PG
  INTEL --> PG
  AUTO --> PG
  AUTO --> Q
  INTG --> PG
  Domain --> OBS
```

## 5. Application layers
1. **Presentation:** React server/client components, route handlers for page composition only.
2. **Application/service:** use-cases (publish page, invite user, register product, record incident). Enforces authz, validation, transactions, audit emission.
3. **Domain:** entities/value objects/policies (workflow transitions, permission checks, slug rules, publish rules).
4. **Repository/data-access:** SQL/Drizzle/Prisma/PG queries (decision pending; see ADR) isolated per module.
5. **Integration:** Vercel/GitHub/Neon/B2/product APIs/webhooks adapters with timeouts/retries/circuit rules.

Business logic must not live in React components or thin route handlers.

## 6. Module boundaries
| Module | Owns | Must not own |
|---|---|---|
| Auth/RBAC (foundation) | identities, sessions, MFA, roles, permissions, memberships | content publishing rules |
| Command Centre | dashboards, widgets, read models | source-of-truth business records |
| Website Directorate | pages/content/navigation/media metadata/site settings/publishing | company HR data, product internals |
| Company Office | company profile, departments, members, docs, tasks, approvals | payroll/financial accounting (out of initial scope) |
| Product Directorate | product registry, environments, releases, docs, health snapshots metadata | product user/customer DBs |
| Infrastructure Directorate | infra registry, health/backup/deploy/incident records | direct destructive cloud mutations (initially) |
| Security & Governance | audit events, security events, approvals, access reviews | business content |
| Intelligence & Reports | report definitions, snapshots, exports metadata | source mutation |
| Automation Office | workflows, triggers, runs, logs, retries | bypassing permission checks |
| Integration Registry | integration records, webhooks, secrets metadata, delivery logs | secret plaintext storage |

## 7. API architecture
- Versioned internal API base: `/api/control/v1/...`
- Resource-oriented JSON APIs; mutation endpoints require CSRF/origin protections and session auth.
- Standard response envelope: `{ data, error, meta }` (final shape in API spec).
- Idempotency keys for create/execute operations where retries possible.
- Pagination/filter/sort conventions documented before implementation.
- Public website continues using existing `/api/v1/*` and CMS read layer until migrated.
- Webhooks (inbound): signed, timestamped, replay-protected, audited.
- Webhooks (outbound): signed, versioned, retry with backoff, dead-letter visibility.

## 8. Authentication architecture
- Control Room uses dedicated auth service (Phase 2) with server-side sessions.
- Credentials: email + password (Argon2id/bcrypt per final decision) + mandatory MFA for privileged roles.
- Session cookie: `__Host-` prefix, HttpOnly, Secure (prod), SameSite=Lax/Strict as appropriate, short TTL + rotation.
- CSRF protection for state-changing requests.
- Account states: active/suspended/locked/disabled-pending-verification.
- Login throttling/rate limiting (shared store in prod; in-memory only dev).
- Existing Payload users remain legacy auth for `/cms-studio` until retirement.

## 9. Authorization architecture
- Server-side RBAC + granular permissions (resource.action). Deny by default.
- Roles are templates; permissions are authoritative and independently configurable.
- Permission evaluation in service layer and API middleware/guards; UI hides only as convenience.
- Sensitive actions require elevated permission + recent auth / confirmation; high-risk actions may require approval workflow.
- Scope dimensions: global, module, product, environment (future).

## 10. Audit architecture
- Append-only `control_audit_events` (DB constraints + app denies update/delete).
- Every privileged mutation emits audit event (actor, actor type, role snapshot, action, resource, before/after diff or hashes, request metadata, correlation id).
- Audit UI is read/search/export only; no mutation endpoints.
- Security events (login failures, MFA, lockouts, permission denials) stored separately or typed within audit taxonomy.

## 11. Background job architecture
- Phase 2+: DB-backed job table/queue abstraction; Phase 8 can adopt Redis/BullMQ/worker if justified.
- Jobs: idempotent, retry with backoff, max attempts, dead-letter state, execution logs.
- Use for scheduled publishing, report generation, webhooks, health checks, backup checks, notifications.
- No long-running work in request path except small synchronous tasks.

## 12. Product integration architecture
- Products register in Product Directorate/Integration Registry.
- Integration modes: read-only API polling, signed webhooks, status endpoints, deep links.
- No direct DB connections to product databases.
- Minimum product contract: health/version endpoint, service token/OIDC auth, metrics/status schema, webhook signature scheme, ownership/contact metadata.

## 13. Infrastructure integration architecture
- Initial: read-only inventory + status ingestion (manual entry + API pulls where available).
- Vercel/GitHub/Neon/B2 integrations use least-privilege tokens stored in secret manager; Control Room stores metadata only.
- No remote shell/SQL/destructive infra actions in Control Room initial releases.

## 14. Observability
- Structured logs (JSON) with correlation/request IDs; never log secrets/PII payloads.
- Metrics endpoint for app health (auth required in prod).
- Audit events for admin actions; job execution logs for automations.
- Error tracking integration (TBD) with redaction.

## 15. Deployment architecture
- Existing: Vercel for Next.js app (verified projects exist; intended prod target requires owner decision). Docker compose for local/dev services.
- Control Room deploys with same app; route-level middleware protects `/control-room` and `/api/control/v1`.
- DB migrations run via controlled CI/operator step, never auto on request.
- Object storage: S3-compatible (MinIO local, Backblaze B2/S3 prod candidate).

## 16. Environment separation
- Local dev: Docker Postgres/MinIO, `.env` local only.
- Staging (recommended): Vercel preview + Neon branch/staging DB + non-prod storage bucket.
- Production: protected Vercel project/domain + production Neon DB/branch + production bucket + restricted secrets.
- No shared prod/staging DB. No production seed scripts.

## 17. Scalability considerations
- Stateless app instances; sessions in DB/secure store.
- Read models/materialized summaries for dashboard/reporting.
- Pagination everywhere; avoid unbounded admin queries.
- Background jobs for heavy work.
- Module extraction path: keep service interfaces clean so modules can become services later.

## 18. Architectural risks and decisions (ADRs summary)
| ID | Decision | Status | Rationale |
|---|---|---|---|
| ADR-001 | Modular monolith, not microservices | Proposed/accepted for planning | Lowest risk for phased CMS replacement. |
| ADR-002 | Keep Payload until full replacement verified | Accepted | Avoid content/admin outage. |
| ADR-003 | New Control Room schema namespaced (`control_*`/module prefixes) | Proposed | Avoid collisions with Payload tables. |
| ADR-004 | Public site uses stable read DTO/service | Proposed | Enables Payload->Control Room data source swap. |
| ADR-005 | No direct product DB access | Accepted | Ownership/security boundary. |
| ADR-006 | Append-only audit events | Accepted | Compliance/forensics. |
| ADR-007 | DB access layer for Control Room (Drizzle/SQL) separate from Payload | Proposed | Payload retirement requires independent persistence. |
| ADR-008 | Server-side authz in every route/action | Accepted | Non-negotiable. |

## 19. Verified vs unverified
- **Verified:** repo stack, routes, Payload collections, migration, RBAC/rate-limit/audit helpers, Vercel project mismatch/output-dir issue, local DB migrated, prod DB missing-schema symptom.
- **Unverified:** intended production Vercel/Neon target, prod schema state, prod env values, B2 bucket/object state, MFA end-to-end behavior, final ORM choice.
