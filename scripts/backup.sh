#!/usr/bin/env bash
# ZERO & ONE Corporate Platform — Automated Backup Script
# Backs up PostgreSQL database and local/MinIO media assets with timestamping.
set -euo pipefail

BACKUP_ROOT="${BACKUP_ROOT:-./backups}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
TARGET_DIR="${BACKUP_ROOT}/${TIMESTAMP}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

mkdir -p "${TARGET_DIR}"

echo "[backup] Starting backup at ${TIMESTAMP} -> ${TARGET_DIR}"

# 1. PostgreSQL dump
if [[ -n "${DATABASE_URI:-}" ]]; then
  pg_dump "${DATABASE_URI}" --format=custom --no-owner --no-acl -f "${TARGET_DIR}/postgres.dump"
  echo "[backup] PostgreSQL dump completed via DATABASE_URI."
elif docker compose ps postgres --status running >/dev/null 2>&1; then
  docker compose exec -T postgres pg_dump -U "${POSTGRES_USER:-zeroone}" -d "${POSTGRES_DB:-zeroone_platform}" --format=custom --no-owner --no-acl > "${TARGET_DIR}/postgres.dump"
  echo "[backup] PostgreSQL dump completed via docker compose."
else
  echo "[backup] ERROR: Neither DATABASE_URI is set nor postgres container is running." >&2
  exit 1
fi

# 2. Media backup (local uploads or MinIO mirror)
if [[ -d "./media" ]]; then
  tar -czf "${TARGET_DIR}/media-local.tar.gz" -C . media
  echo "[backup] Local media directory archived."
fi

if command -v mc >/dev/null 2>&1 && [[ -n "${MC_ALIAS:-}" ]]; then
  mc mirror --quiet "${MC_ALIAS}/${S3_BUCKET:-zeroone-media}" "${TARGET_DIR}/minio-media"
  echo "[backup] MinIO bucket mirrored."
fi

# 3. Checksums
(cd "${TARGET_DIR}" && sha256sum * > SHA256SUMS 2>/dev/null || true)

# 4. Prune old backups
find "${BACKUP_ROOT}" -maxdepth 1 -mindepth 1 -type d -mtime "+${RETENTION_DAYS}" -exec rm -rf {} +

echo "[backup] Completed successfully: ${TARGET_DIR}"
