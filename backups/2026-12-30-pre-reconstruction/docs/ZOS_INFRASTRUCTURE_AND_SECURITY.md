# ZOS Infrastructure and Security

**Version:** 1.0 (Blueprint)  
**Date:** 2026-12-09  
**Status:** Proposed target; current repo has local Docker/dev baseline.

## 1. Infrastructure (Current Verified)

From `docker-compose.yml` / Docker files:
- `postgres:17-alpine` (local, port 127.0.0.1:5432)
- MinIO (`pgsty/silo` image) for S3-compatible object storage (127.0.0.1:9000/9001)
- Next.js app container (127.0.0.1:3000)
- Prometheus (127.0.0.1:9090)
- Grafana (127.0.0.1:3001)
- Internal/public bridge networks; volumes for postgres/minio/media/prometheus/grafana.

Gaps:
- Prometheus scrapes `postgres:9187` exporter but no exporter service is defined.
- No worker/queue service.
- No centralized log stack.
- No production IaC in repo.

## 2. Environment Strategy

| Environment | Purpose | Data | Controls |
|---|---|---|---|
| Local dev | feature work, tests | local Postgres/MinIO only | DB host guard, no prod secrets |
| CI | automated tests/migrations | ephemeral containers | no prod access, seeded fixtures |
| Staging | pre-prod verification | sanitized snapshot/subset | production-like config, restricted access |
| Production | live operations | real data | approvals, backups, monitoring, least privilege |

## 3. Container Architecture

```mermaid
flowchart LR
  RP[Reverse Proxy/TLS] --> APP[ZOS App Container]
  RP --> GRAF[Grafana]
  APP --> PG[(PostgreSQL)]
  APP --> MINIO[(MinIO/S3)]
  APP --> PROM[Prometheus]
  WORKER[Worker Container\nproposed] --> PG
  WORKER --> MINIO
  WORKER --> Q[Queue/Redis optional]
  PROM --> APP
  PROM --> PGEXP[Postgres Exporter\nmissing/proposed]
```

## 4. Networking

- Public ingress only to reverse proxy.
- App/DB/object storage/worker on private network; DB not public in prod.
- Admin/metrics endpoints protected (token/IP allowlist/private network).
- TLS everywhere outside local dev.
- Egress allowlist for AI providers/integrations in production.

## 5. Storage and Data Services

- **PostgreSQL:** primary system of record; automated backups; PITR where supported.
- **Object storage:** media/exports/backups artifacts; bucket policies least-privilege.
- **Cache/queue:** Redis/Valkey only when justified (distributed rate limits, sessions optional, jobs). Not required for current local baseline.

## 6. Observability

- Metrics: app, DB, worker, queue, host/container.
- Logs: structured JSON, centralized sink, retention policy.
- Traces: OpenTelemetry for request/job/integration flows.
- Alerts: uptime, 5xx, auth abuse, DB/storage saturation, failed backups, failed automations, policy denials.

## 7. Backups and Disaster Recovery

| Asset | Backup | Frequency | Retention | Restore test |
|---|---|---:|---:|---:|
| PostgreSQL | logical + PITR/snapshot | daily + continuous WAL | 30-90 days | quarterly |
| Object storage | versioning + replication/backup | continuous/daily | 30-90 days | quarterly |
| Config/IaC | Git | every change | indefinite | per release |
| Audit exports | immutable object storage | daily | per policy (>=365d) | semiannual |

RPO target: <= 24h for logical backup, lower with PITR. RTO target: <= 4h for core ZOS (proposed; confirm).

## 8. Deployment and Rollback

- Build immutable image from commit.
- Run migrations in controlled step before/with compatible app release.
- Health-check gate before traffic switch.
- Rollback: redeploy previous image; DB rollback only with tested down migration/restore plan.
- No production deploy without approval and verification evidence.

## 9. Capacity and Cost (Budget-aware)

- Start small: 1 app, 1 worker, managed Postgres, object storage, managed logs/metrics or self-hosted low-cost stack.
- Scale triggers: CPU >70%, memory pressure, p95 latency, queue backlog, DB connections.
- Cost controls: right-size containers, log sampling/retention, storage lifecycle, AI token budgets, avoid always-on extra services.

## 10. Security Controls

### Identity and Access
- ZOS sessions: HttpOnly cookie, hashed server-side token, expiry, revocation.
- RBAC server-side; least privilege roles.
- MFA for privileged roles; recovery codes (proposed).
- Service identities for workers/integrations; agent identities for AI runs.

### Application Security
- CSRF double-submit + origin checks.
- Zod/strict input validation.
- Output encoding/React escaping; no unsafe HTML rendering of untrusted input.
- Rate limiting on login/API (move to shared store for scale).
- Secure headers and CSP in `next.config.ts`.

### Data Security
- Encryption in transit (TLS) and at rest (managed provider/storage).
- Secrets in env/secret manager; never in repo/logs/docs.
- PII minimization and retention policies.
- Audit logs append-only.

### Operational Security
- Vulnerability scanning for dependencies/images.
- Signed/immutable deploy artifacts.
- Break-glass admin with MFA + audit + time limit.
- Incident response runbook and emergency shutdown.

## 11. Emergency Shutdown

- Global read-only mode and automation kill switch.
- Per-agent and per-integration disable.
- Session revocation for compromised accounts.
- Key/secret rotation procedure.

## 12. Compliance and Retention

- Audit events retained >= 365 days (configurable).
- Access reviews quarterly.
- Data classification: Public, Internal, Confidential, Restricted.
- Approval records retained for sensitive actions.
- No personal/secret data in AI prompts beyond minimum required.
