# ZOS Migration and Rollback Runbook

## Scope
Foundation migration system for ZOS local/dev environments. No production execution.

## Current state
- Versioned SQL migrations live in `migrations/`.
- Runner: `scripts/zos-migrate.mjs` (`npm run migrate`).
- Tracking table: `zos_migrations` (filename, checksum, applied_at).
- Runner refuses non-local DB hosts unless `ZOS_ALLOW_REMOTE_DB=1` is explicitly set.

## Local apply
1. Ensure local Postgres is running and `DATABASE_URI` points to local DB.
2. Backup local DB before structural changes:
   - `pg_dump "$DATABASE_URI" > /tmp/zos_local_backup_$(date +%Y%m%d_%H%M%S).sql`
3. Run: `npm run migrate`
4. Verify: rerun `npm run migrate` (should skip applied migrations).

## Baseline
- `0001_zos_foundation_baseline.sql` creates/ensures existing ZOS tables/indexes idempotently.
- It does **not** drop legacy tables and does **not** modify existing product/release/milestone data.

## Rollback
- Forward-only SQL baseline; rollback is by restoring the pre-migration backup.
- For future migrations: include rollback notes/compensating SQL in the same PR/phase.
- Production (future, owner-approved only): snapshot/PITR + tested rollback plan before apply.

### Phase 2 compensating rollback (disposable-drill only, documented)
On a disposable schema-copy test DB (no data), Phase 2 can be rolled back by compensating SQL:
- `DROP TABLE IF EXISTS public.zos_rate_limits;`
- `DROP TABLE IF EXISTS public.zos_mfa_recovery_codes;`
- `ALTER TABLE public.zos_sessions DROP COLUMN IF EXISTS rotated_at, DROP COLUMN IF EXISTS revoked_reason, DROP COLUMN IF EXISTS absolute_expires_at, DROP COLUMN IF EXISTS last_mfa_at;`
- `DELETE FROM public.zos_migrations WHERE filename='0003_phase2_identity_governance.sql';`
Then rerun `npm run migrate` to reapply 0003. This was verified on a disposable schema-only copy of the local dev DB (2026-12-09). Do not run compensating rollback on real dev/prod without explicit approval and backup.

## Supported starting states / bootstrap
- **Supported:** existing legacy ZOS/local dev DB that already contains the legacy `users` table and existing app schema (upgrade path). This is the verified path.
- **Supported for verification:** disposable schema-only copy of that DB (`pg_dump --schema-only --no-owner --no-privileges` restored into a new local disposable DB, no data copied).
- **Not supported (current):** greenfield empty database bootstrap. `0001_zos_foundation_baseline.sql` references legacy `users(id)` foreign keys and assumes pre-existing legacy/core tables. A clean empty-DB apply fails with `relation "users" does not exist`.
- Do not create artificial legacy tables to fake bootstrap. Future work: add explicit prerequisite/bootstrap migration or documented schema prerequisites for greenfield installs.

## Safety rules
- No production migration.
- No destructive drops.
- Preserve products/releases/milestones FKs.
- Keep `ZOS_ALLOW_REMOTE_DB` guard.
