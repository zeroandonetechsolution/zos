#!/usr/bin/env bash
# ZERO & ONE Corporate Platform — Restore Script
# Usage: ./scripts/restore.sh ./backups/<timestamp>
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <backup-directory>" >&2
  exit 1
fi

BACKUP_DIR="$1"
DUMP_FILE="${BACKUP_DIR}/postgres.dump"

if [[ ! -f "${DUMP_FILE}" ]]; then
  echo "[restore] ERROR: ${DUMP_FILE} not found." >&2
  exit 1
fi

if [[ -f "${BACKUP_DIR}/SHA256SUMS" ]]; then
  echo "[restore] Verifying backup checksums..."
  (cd "${BACKUP_DIR}" && sha256sum -c SHA256SUMS)
fi

echo "[restore] Restoring PostgreSQL from ${DUMP_FILE}..."
if [[ -n "${DATABASE_URI:-}" ]]; then
  pg_restore --clean --if-exists --no-owner --no-acl -d "${DATABASE_URI}" "${DUMP_FILE}"
elif docker compose ps postgres --status running >/dev/null 2>&1; then
  cat "${DUMP_FILE}" | docker compose exec -T postgres pg_restore -U "${POSTGRES_USER:-zeroone}" -d "${POSTGRES_DB:-zeroone_platform}" --clean --if-exists --no-owner --no-acl
else
  echo "[restore] ERROR: Neither DATABASE_URI is set nor postgres container is running." >&2
  exit 1
fi

if [[ -f "${BACKUP_DIR}/media-local.tar.gz" ]]; then
  tar -xzf "${BACKUP_DIR}/media-local.tar.gz" -C .
  echo "[restore] Local media directory restored."
fi

echo "[restore] Restore completed."
