# ZERO & ONE — Production Hosting Architecture Comparison

**Project:** ZERO & ONE Corporate Technology Platform  
**Prepared:** 2026-12-01 (Phase 5 — Stage A)  

---

## 1. Option A — Self-Hosted VPS (Docker Compose + Caddy + PostgreSQL + MinIO + Monitoring)

### Architecture
- Single Linux VPS (e.g., 4 vCPU, 8 GB RAM, NVMe SSD) running Docker Engine & Docker Compose.
- **Containers:** `caddy` (automatic Let's Encrypt HTTPS, reverse proxy), `app` (Next.js 15 standalone + Payload CMS 3.94.2), `postgres` (PostgreSQL 17), `minio` (S3-compatible object storage), `prometheus`, `grafana`.
- **Networking:** Internal bridge (`zeroone_internal`) for service-to-service traffic; only ports `80`/`443` exposed publicly via Caddy.

### Pros
- **Zero architecture rewrite:** Matches the existing `docker-compose.yml`, `Dockerfile`, `Caddyfile`, `prometheus.yml`, `backup.sh`, and `restore.sh` 1:1.
- **Data sovereignty & predictability:** Full ownership of PostgreSQL 17, MinIO media objects, and Prometheus/Grafana telemetry with fixed monthly pricing.
- **Long-running Payload CMS compatibility:** No serverless cold starts or execution-time limits on migrations, media processing (`sharp`), or background jobs.

### Cons
- OS patching, Docker updates, and off-host backup replication must be maintained by operations.
- Vertical scaling initially (horizontal scaling requires externalizing DB/storage later).

---

## 2. Option B — Vercel + External Managed Services

### Architecture
- **Compute:** Vercel (Next.js 15 serverless/fluid compute).
- **Database:** External managed PostgreSQL (e.g., Neon, Supabase, RDS) with connection pooling (PgBouncer/Supavisor).
- **Object Storage:** External S3-compatible service (AWS S3 or Cloudflare R2).
- **Observability:** Vercel Analytics / external APM (replaces local Prometheus/Grafana Docker stack).

### Pros
- Zero OS/Docker maintenance; global edge CDN and instant preview deployments.
- Automatic horizontal scaling for public traffic spikes.

### Cons
- **Higher multi-vendor complexity & variable cost:** Requires 3+ separate accounts/billing (Vercel + Managed Postgres + S3/R2 + Monitoring).
- **Payload CMS + `sharp` caveats:** Serverless function bundle size/timeout limits and mandatory external connection pooling (`DATABASE_URI` pooler) for PostgreSQL 17.
- **Existing Docker/Caddy/Prometheus/Grafana investment unused.**

---

## 3. Comparison Matrix

| Dimension | Option A: Self-Hosted VPS (Docker + Caddy) | Option B: Vercel + Managed Services |
|---|---|---|
| **Alignment with Current Repo** | **Native (100% ready)** | Requires external DB, S3, and monitoring migration |
| **Monthly Cost Predictability** | Fixed, low (\$20–\$40/mo VPS) | Variable (seats + bandwidth + DB + storage) |
| **Payload CMS & Sharp Support** | Full Node.js runtime, no cold starts | Subject to serverless limits & pooling |
| **Data & Media Sovereignty** | Complete (PostgreSQL + MinIO on-box) | Distributed across SaaS providers |
| **Operational Maintenance** | Moderate (OS + backups) | Low (managed PaaS) |

## 4. Recommendation
**Recommended for Launch:** **Option A (Self-Hosted VPS with Docker Compose + Caddy)** — it preserves 100% of the verified ZERO & ONE architecture, keeps PostgreSQL 17 and MinIO tightly coupled over `zeroone_internal`, and provides predictable cost with full observability.
