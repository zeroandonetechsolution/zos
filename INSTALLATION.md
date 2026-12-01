# Installation Guide

This guide walks through setting up the **ZERO & ONE** corporate platform locally or on a fresh server.

---

## 1. Prerequisites

- **Node.js:** `^22.23.5 || ^24.22.3 || >=26.13.1` recommended (verified on Node v24.x)
- **npm:** `>=10`
- **PostgreSQL:** `17+` (local service or Docker container)
- **Docker & Docker Compose** (optional for containerized PostgreSQL, MinIO, Prometheus, Grafana)
- **OpenSSL** (for generating cryptographic secrets)

---

## 2. Clone & Install Dependencies

```bash
npm install
```

---

## 3. Environment Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Generate strong secrets and update `.env`:

```bash
openssl rand -hex 32   # Use for PAYLOAD_SECRET
openssl rand -hex 32   # Use for MFA_ENCRYPTION_KEY
openssl rand -hex 24   # Use for METRICS_AUTH_TOKEN
```

Key environment variables:
- `DATABASE_URI`: PostgreSQL connection string (e.g. `postgresql://zeroone:zeroone_dev_password@127.0.0.1:5432/zeroone_platform`)
- `STORAGE_DRIVER`: `local` (default for dev) or `s3` (for MinIO / S3-compatible object storage)
- `ADMIN_SEED_EMAIL` & `ADMIN_SEED_PASSWORD`: Initial super-admin credentials created by `npm run seed`

---

## 4. Database Setup

### Option A: Using Docker Compose

```bash
docker compose up -d postgres minio
```

### Option B: Using Local PostgreSQL

```bash
sudo service postgresql start
sudo -u postgres psql -c "CREATE USER zeroone WITH PASSWORD 'zeroone_dev_password';"
sudo -u postgres psql -c "CREATE DATABASE zeroone_platform OWNER zeroone;"
sudo -u postgres psql -d zeroone_platform -c "CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\"; CREATE EXTENSION IF NOT EXISTS pg_trgm;"
```

---

## 5. Payload Import Map, Migrations & Seed

```bash
# Generate Payload CMS admin import map
npx payload generate:importmap

# Run database migrations
npm run migrate

# Seed initial corporate pages, technologies, MIRACLE LAMP product, navigation, and users
npm run seed
```

---

## 6. Build & Launch

```bash
# Development
npm run dev

# Production
npm run build
npm run start
```
