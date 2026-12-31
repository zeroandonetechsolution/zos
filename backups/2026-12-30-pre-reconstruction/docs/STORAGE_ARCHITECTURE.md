# ZERO & ONE — Object Storage Architecture

**Selected Storage Driver:** `s3` (MinIO self-hosted S3-compatible object storage via `@payloadcms/storage-s3`)  
**Fallback Development Driver:** `local` (local disk directory `./media`)

---

## 1. MinIO Configuration
- **Docker Service:** `minio` (`zeroone_minio`, image `pgsty/silo:RELEASE.2026-11-12T00-00-00Z`)
- **Persistent Volume:** `updated_minio_data` mounted at `/data`
- **Networks:**
  - `updated_zeroone_internal` (internal application-to-MinIO traffic via `http://minio:9000`)
  - `updated_zeroone_public` (loopback port publishing `127.0.0.1:9000` API and `127.0.0.1:9001` Console)
- **Bucket Name:** `zeroone-media`
- **Public Exposure:** None (`127.0.0.1` loopback binding only; never bound to `0.0.0.0`).

## 2. Required Environment Variable Names
Configure these in `.env` (never commit `.env` or secret values to Git):
- `STORAGE_DRIVER` (`s3` or `local`)
- `S3_ENDPOINT` (`http://127.0.0.1:9000` for host dev, `http://minio:9000` inside Docker)
- `S3_BUCKET` (`zeroone-media`)
- `S3_REGION` (`us-east-1`)
- `S3_ACCESS_KEY`
- `S3_SECRET_KEY`
- `S3_FORCE_PATH_STYLE` (`true`)

## 3. Local Development Procedure
1. Ensure Docker MinIO is running and healthy: `docker compose up -d minio`
2. Ensure `STORAGE_DRIVER=s3` and `S3_ENDPOINT=http://127.0.0.1:9000` are set in `.env`.
3. To switch to local disk uploads without Docker MinIO, set `STORAGE_DRIVER=local`.

## 4. Backup & Restore Procedure
- **Backup MinIO volume:** Archive `updated_minio_data` or mirror the `zeroone-media` bucket using `mc mirror` to an encrypted off-host backup location before any destructive maintenance.
- **Restore MinIO volume:** Restore the mirrored bucket contents into `zeroone-media` and verify media records in Payload CMS (`/cms-studio/collections/media`).
- See also `BACKUP_AND_RECOVERY.md` and `scripts/backup.sh`.

## 5. Production Storage Considerations
- Rotate `S3_ACCESS_KEY` and `S3_SECRET_KEY` from development defaults before production deployment.
- Keep MinIO Console (`9001`) restricted behind VPN/SSH tunnel or internal network; never expose it publicly.
- Enable TLS termination at the reverse proxy if S3 presigned URLs are served externally.
