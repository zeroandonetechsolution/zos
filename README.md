# ZERO & ONE — Corporate Digital Platform

**Legal Entity:** ZERO & ONE TECH SOLUTION PRIVATE LIMITED  
**Official Slogan:** *"Build From Zero, Powered By Innovation."*  
**Platform Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · ZOS Studio v3 · PostgreSQL · MinIO/S3 · Prometheus & Grafana

---

## Overview

This repository houses the complete corporate digital platform for **ZERO & ONE** — a multi-product technology company developing proprietary software, artificial intelligence, large language models, intelligent automation, and decision intelligence systems (including the flagship **MIRACLE LAMP** platform, currently *In Development*).

### Key Capabilities

- **Public Corporate Website:** Cinematic institutional design system across corporate, technology, product, research, insights, newsroom, careers, contact, and legal routes.
- **Deterministic Cosmic Rendering:** Server and client generate identical star fields from a fixed-seed integer PRNG with rounded style values, preserving SSR and twinkle animations without React hydration mismatches.
- **ZOS Studio (`/zos`):** Internal operations platform for company, products, infrastructure, security, intelligence, automation, integrations, and settings. CMS functionality has been removed; public website content is application-managed/static.
- **Role-Based Access Control (RBAC):** 5 institutional roles (`super_admin`, `admin`, `editor`, `author`, `analyst`) enforced server-side.
- **Security Controls:** TOTP MFA helpers with AES-256-GCM secret encryption, rate limiting, CSP and security headers, input sanitization, and immutable `audit-logs`.
- **Observability & Infrastructure:** Docker Compose stack with PostgreSQL, MinIO, application services, Prometheus, and Grafana; Caddy reverse proxy and automated backup/restore scripts.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env with strong AUTH_SECRET / MFA_ENCRYPTION_KEY, MFA_ENCRYPTION_KEY, and DATABASE_URI

# 3. Start infrastructure
docker compose up -d postgres minio

# 4. Run ZOS migrations and seed data
npm run migrate
npm run seed

# 5. Start the development server
npm run dev
```

Visit:

- **Public Website:** `http://localhost:3000`
- **ZOS Studio:** `http://localhost:3000/zos` (`/admin` and retired CMS routes return not found)

---

## Documentation Index

| Document | Description |
|---|---|
| [INSTALLATION.md](./INSTALLATION.md) | Step-by-step environment, database, storage, and seed setup |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Development workflow, npm scripts, testing, and code conventions |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System architecture, route groups, and directory structure |
| [DATABASE.md](./DATABASE.md) | ZOS Studio collections, relationships, and migration discipline |
| [CMS_GUIDE.md](./CMS_GUIDE.md) | Legacy CMS guide (historical; CMS functionality removed) |
| [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) | RBAC roles, permissions matrix, MFA, and audit logs |
| [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) | Public REST/GraphQL endpoints and custom `/api/v1/*` APIs |
| [SECURITY.md](./SECURITY.md) | CSP headers, rate limiting, TOTP MFA, sanitization, and auditing |
| [DEPLOYMENT.md](./DEPLOYMENT.md) | Production Docker Compose and Caddy HTTPS reverse proxy |
| [BACKUP_AND_RECOVERY.md](./BACKUP_AND_RECOVERY.md) | Automated PostgreSQL and media backup/restore procedures |
| [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) | Common build, database, and runtime issue resolutions |

---

## Recent Hardening

- **2026-12-04 — Hydration-safe cosmic backgrounds:** `CinematicBackground` now derives decorative star data from a fixed-seed integer PRNG and rounds every serialized style value. SSR HTML and the first client render match exactly; star density, responsive visibility, and `cosmic-twinkle` animations are unchanged.
- **Validation:** `npm run typecheck`, `npm run lint`, unit/integration tests (38/38), and `npm run build` pass. Playwright homepage checks pass at desktop, laptop, tablet, and mobile widths with zero console errors, hydration warnings, horizontal overflow, or failed star animations.