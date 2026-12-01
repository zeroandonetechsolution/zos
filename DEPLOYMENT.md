# Production Deployment Guide

## 1. Containerized Stack (`docker-compose.yml`)

The production topology includes:
- **`app`**: Multi-stage Next.js standalone container (`Dockerfile`)
- **`postgres`**: PostgreSQL 17 with `uuid-ossp` and `pg_trgm` extensions (`docker/postgres/init.sql`)
- **`minio`**: S3-compatible object storage for uploaded media
- **`prometheus`**: Scrapes `/api/metrics` (`docker/prometheus/prometheus.yml`)
- **`grafana`**: Observability dashboards (`docker/grafana/datasources/prometheus.yml`)

---

## 2. Production Environment Checklist

Before deploying:
1. Set `NODE_ENV=production`
2. Set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`
3. Generate unique 64-char hex secrets for `PAYLOAD_SECRET` and `MFA_ENCRYPTION_KEY`
4. Configure `STORAGE_DRIVER=s3` with production S3/MinIO credentials
5. Set a strong `METRICS_AUTH_TOKEN`

---

## 3. Reverse Proxy with Caddy (`docker/caddy/Caddyfile`)

A production-ready Caddyfile is provided at `docker/caddy/Caddyfile`. It handles:
- Automatic Let's Encrypt TLS certificates
- Zstd & Gzip compression
- HSTS and security headers
- Blocking public external access to `/api/metrics`

Start the full stack:

```bash
docker compose up -d --build
docker compose exec app npm run migrate
```
