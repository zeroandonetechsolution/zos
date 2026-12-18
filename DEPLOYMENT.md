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
2. Set `NEXT_PUBLIC_SITE_URL=https://www.zeroandonetechsolution.com`
3. Generate unique 64-char hex secrets for `AUTH_SECRET / MFA_ENCRYPTION_KEY` and `MFA_ENCRYPTION_KEY`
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

---

## 4. Hydration and Build Verification

The production site is `https://www.zeroandonetechsolution.com`. Before deploying, confirm:

```bash
npm run typecheck
npm run lint
npx vitest run tests/unit tests/integration
npm run build
```

Because `next.config.ts` uses `output: 'standalone'`, serve the local production artifact with the standalone server rather than `next start`:

```bash
PORT=3100 node .next/standalone/server.js
```

The cinematic star field is SSR-safe: `CinematicBackground` uses a fixed-seed integer PRNG, rounds serialized style values, and emits compact deterministic styles. A production smoke test should show matching SSR/client star markup, zero hydration warnings, no horizontal overflow, and active `cosmic-twinkle` animations at desktop and mobile widths.

**Remote Vercel note (2026-12-04):** the last triggered build at commit `252108a` compiled successfully but failed during validation with a missing build-time ESLint install and missing `qrcode` declarations (`src/lib/security/totp.ts`). Those are remote dependency-resolution issues, separate from the hydration fix; verify them on the next deployment. See [docs/VERCEL_ENVIRONMENT_SETUP.md](./docs/VERCEL_ENVIRONMENT_SETUP.md) for environment configuration.
