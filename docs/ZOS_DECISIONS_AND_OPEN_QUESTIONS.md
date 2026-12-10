# ZOS Decisions and Open Questions

**Version:** 1.0 (Blueprint)  
**Date:** 2026-12-09

## 1. Decisions Established (This Blueprint)

| ID | Decision | Rationale |
|---|---|---|
| D-001 | Keep modular monolith for v1 | Matches existing Next.js codebase; lowest risk/cost |
| D-002 | PostgreSQL is the system of record | Already used; relational integrity needed |
| D-003 | No CMS/Website Directorate/Payload reintroduction | Owner constraint; public site is static/app-managed |
| D-004 | Preserve existing product/release/milestone records and FKs | Owner constraint; business data continuity |
| D-005 | Server-side RBAC/CSRF/audit mandatory for all mutations | Security baseline |
| D-006 | AI default autonomy L0-L1; L2+ requires policy and approval | Prevent unsafe autonomous actions |
| D-007 | Migrations must replace runtime `ensure*Tables()` before production | Schema control/rollback safety |
| D-008 | Add worker/queue before heavy automation/AI side effects | Reliability/idempotency |
| D-009 | Local DB host guard remains mandatory | Prevent accidental remote/prod DB access |
| D-010 | Public API remains minimal and separate from ZOS internal API | Attack surface control |

## 2. Assumptions

- Existing local development stack (Postgres/MinIO) remains the test target.
- Current dirty worktree changes are intentional and must be preserved.
- `users` table remains canonical identity source for now.
- Budget requires self-hosted/low-cost managed services; no enterprise SaaS assumptions.
- No production credentials or production DB access are available in this mission.

## 3. Open Questions (Owner/Stakeholder)

| ID | Question | Impact | Recommended default |
|---|---|---|---|
| Q-001 | What is the production hosting target (VPS, managed PaaS, existing Docker host)? | deployment/IaC | single VPS/docker-compose with managed backups |
| Q-002 | What managed PostgreSQL/provider is approved for production? | backups/HA/cost | managed Postgres with PITR |
| Q-003 | Which model providers are approved for AI features? | AI gateway/policy/cost | none until approved; L0-L1 internal only |
| Q-004 | What data may be sent to AI providers? | privacy/compliance | no secrets/PII; internal summaries only |
| Q-005 | Is SSO (OIDC/SAML) required? | identity roadmap | local accounts + MFA first |
| Q-006 | What are RPO/RTO targets? | backup/DR design | RPO 24h, RTO 4h |
| Q-007 | Who are approval owners for security/prod actions? | governance workflow | super_admin + designated admin |
| Q-008 | Should enquiries remain in DB table or get dedicated workflow module? | company/command center | keep table, add workflow fields |
| Q-009 | Retention periods for audit/enquiries/incidents? | compliance/storage | audit 365d+, enquiries 365d configurable |
| Q-010 | Is Redis/Valkey acceptable for queue/rate limiting? | automation/scale | yes, small managed/self-hosted instance |

## 4. External Dependencies

- Production database/service credentials (not available).
- Domain/DNS/TLS/proxy configuration for deployment.
- Approved object storage/backup target.
- Approved AI provider keys/policies (future).
- Email/SMS provider for notifications (if required).

## 5. Technical Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Runtime schema drift (`ensure*Tables`) | failed deploys/data mismatch | baseline migrations, CI migration tests |
| In-memory rate limits | bypass on multi-instance/restart | shared store (Redis/Postgres) |
| In-process automations | lost/duplicate jobs | durable queue + idempotency |
| Dirty worktree mixed scope | regressions/confusion | phase branches/commits after approval, careful tests |
| Missing RBAC tests | privilege escalation | endpoint/page matrix tests |
| No AI policy engine yet | unsafe future agent actions | block L2+ until controls exist |
| Stale docs (CMS era) | operator mistakes | mark historical, update canonical docs |
| Missing postgres exporter service | false monitoring confidence | add exporter or remove scrape target |

## 6. Unavailable Information

- Real production topology and credentials.
- Actual production data volume/performance profile.
- Legal/compliance retention mandates.
- Approved budget/provider limits for AI/infra.
- Final owner approval for next implementation phase.
