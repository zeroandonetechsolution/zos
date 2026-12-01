# ZERO & ONE — Production Readiness, Security & Recovery Guide

**Project:** ZERO & ONE Technology Platform (`ZERO & ONE TECH SOLUTION PRIVATE LIMITED`)  
**Last Updated:** 2026-12-01  

---

## 1. Production Architecture
- **Reverse Proxy:** Caddy (`docker/caddy/Caddyfile`) — automatic HTTPS via Let's Encrypt (`{$SITE_DOMAIN}`), zstd/gzip compression, HSTS (`max-age=31536000; includeSubDomains; preload`), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, private-IP restriction on `/api/metrics`.
- **Application:** Next.js 15.4.11 (`output: 'standalone'`) + Payload CMS 3.94.2 (`node:24-alpine`, non-root `nextjs` UID 1001, healthcheck `/api/metrics`).
- **Database:** PostgreSQL 17 (`postgres:17-alpine`), persistent volume `updated_postgres_data`, loopback-only `127.0.0.1:5432` (internal `postgres:5432` inside Docker).
- **Object Storage:** MinIO (`pgsty/silo`), persistent volume `updated_minio_data`, bucket `zeroone-media`, loopback-only `127.0.0.1:9000-9001` (internal `http://minio:9000` inside Docker).
- **Monitoring:** Prometheus (`prom/prometheus:v3.3.1`, `127.0.0.1:9090`) & Grafana (`grafana/grafana:12.0.1`, `127.0.0.1:3001`).

## 2. Security Audit Summary
- **Authentication & Sessions:** Payload auth (`tokenExpiration: 8h`, `maxLoginAttempts: 5`, `lockTime: 15m`, `httpOnly`, `sameSite: Lax`, `secure: true` in production).
- **RBAC:** Enforced across all 15 collections (`super_admin`, `admin`, `content_manager`, `editor`, `publisher`).
- **MFA:** `totp.ts` ready; currently `0` users have `mfa_enabled = true` or `mfa_secret_encrypted` populated.
- **Headers & Rate Limiting:** CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` in `next.config.ts`; login/API rate limiting and input sanitization in `src/lib/security/`.

## 3. Secret Rotation Procedure (Pre-Production)
Rotate all development secrets in `.env` before deploying to production (never commit `.env` or print secret values):
1. `PAYLOAD_SECRET`: Generate 64-char hex (`openssl rand -hex 32`). Existing JWT sessions will invalidate and require re-login.
2. `MFA_ENCRYPTION_KEY`: Generate 64-char hex (`openssl rand -hex 32`). Verified `0` encrypted MFA records exist in `users`; if MFA is enabled later, re-encrypt or re-enroll users before rotating.
3. `S3_SECRET_KEY`: Update MinIO root/service password and `.env` together, then restart `minio` and `app`.
4. `ADMIN_SEED_PASSWORD`: Update in `.env` and rotate staff passwords in `/cms-studio/collections/users`.
5. `METRICS_AUTH_TOKEN`: Generate strong token (`openssl rand -hex 32`) and update Prometheus scrape config.

## 4. Backup, Recovery & Isolated Restore Verification
- **Automated Backup:** `./scripts/backup.sh` (creates timestamped `postgres.dump` + `media` archive + `SHA256SUMS`, 14-day retention).
- **Restore Procedure:** `./scripts/restore.sh ./backups/<timestamp>` (verifies `SHA256SUMS`, restores via `pg_restore --clean --if-exists`).
- **Verified Isolated Test (2026-12-01):** Dumped `zeroone_platform` via `pg_dump -Fc`, restored into isolated `zeroone_restore_test`, verified `52` tables and `9` pages, then dropped `zeroone_restore_test` with zero impact to `zeroone_platform`.

## 5. Deployment & Rollback Procedure
1. Ensure DNS `A`/`AAAA` records point `SITE_DOMAIN` to the host and ports `80`/`443` are open for Caddy ACME.
2. Populate production `.env` with rotated secrets and `NODE_ENV=production`.
3. Build & start: `docker compose up -d --build` (never run `docker compose down -v`).
4. Run migrations: `docker compose exec app npm run migrate`.
5. Rollback: Checkout previous Git tag/commit, rebuild `app`, and restore `postgres.dump` if schema changed.
