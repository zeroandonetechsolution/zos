# Backup & Recovery Guide

## Automated Backup (`scripts/backup.sh`)

`scripts/backup.sh` creates timestamped backups under `./backups/<UTC-TIMESTAMP>/` containing:
- `postgres.dump` (custom-format `pg_dump` with `--no-owner --no-acl`)
- `media-local.tar.gz` (if `./media` exists)
- MinIO bucket mirror (if `mc` and `MC_ALIAS` are configured)
- `SHA256SUMS` integrity manifest

Old backups beyond `RETENTION_DAYS` (default: `14`) are automatically pruned.

### Usage

```bash
# Using Docker Compose postgres container
./scripts/backup.sh

# Or using an explicit DATABASE_URI
DATABASE_URI="postgresql://zeroone:password@127.0.0.1:5432/zeroone_platform" ./scripts/backup.sh
```

---

## Restore Procedure (`scripts/restore.sh`)

1. Verify checksums and restore PostgreSQL + local media:
   ```bash
   ./scripts/restore.sh ./backups/20261130T120000Z
   ```
2. If using MinIO/S3, mirror media back:
   ```bash
   mc mirror ./backups/20261130T120000Z/minio-media <alias>/<bucket>
   ```
3. Run `npm run migrate` if restoring into a newer application release.
