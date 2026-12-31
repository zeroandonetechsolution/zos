# Control Room Local Migration Proposal (NOT EXECUTED)

**Status:** Proposed only. No migrations executed. No DB writes performed.  
**Date:** 2026-12-05  
**Phase:** 2.1 documentation

## Why this exists
Phase 2.1 requires secure session invalidation/rotation, end-to-end MFA enforcement, and richer Control Room audit events. Current implementation reuses Payload cookie auth (`payload-token`) and existing `audit-logs` collection. This is sufficient for a foundation scaffold but insufficient for full Control Room session/MFA guarantees.

## Verified current state
- Auth/session: Payload `users` auth + `payload-token` cookie; Control Room server checks use `payload.auth()`.
- MFA: TOTP helpers exist (`src/lib/security/totp.ts`) and `users` has `mfaEnabled`/`mfaSecretEncrypted`; no verified end-to-end Control Room enrollment/challenge/verify/recovery flow.
- Audit: `audit-logs` exists and is append-only via Payload access controls; app writes via `recordAuditLog`.
- Local DB is local (`.env` points to localhost). Production DB target is unverified.

## Proposed additive tables (local/staging first)
### control_sessions
- `id uuid pk`
- `user_id` FK -> existing users (or control_users in future)
- `session_hash` text unique not null (hashed token only)
- `created_at`, `expires_at`, `last_seen_at`
- `ip_address`, `user_agent`
- `mfa_verified_at` nullable
- `revoked_at` nullable, `revoke_reason` nullable
Indexes: user_id, expires_at, revoked_at.

### control_mfa_challenges / recovery codes (if needed)
- `control_mfa_recovery_codes`: id, user_id, code_hash, used_at, created_at.
- Optional challenge table only if server-side challenge state needed.

### control_audit_events (future, optional)
If `audit-logs` cannot represent Control Room correlation/request IDs cleanly, add additive `control_audit_events` as designed in DB design doc. Do not migrate destructive data.

## Existing data preservation
- Additive only; no drops/renames/alters to existing Payload tables.
- No backfill required for sessions/recovery codes.
- Existing audit logs remain source history.

## Rollback strategy
- Rollback by dropping only newly created additive tables in local dev after verification/snapshot.
- Never drop on production without approved backup/restore plan.

## Execution requirements (before any run)
1. Explicit owner approval.
2. Confirm target DB is local/staging (never production without separate approval).
3. Backup/snapshot before migration.
4. Use existing migration framework (`payload migrate` or approved SQL migration path) additively.
5. Post-migration read-only verification of tables/indexes.

## Not executed
No migration files were applied. No schema was changed.


## Phase 2.2 update (2026-12-05)
- No migrations executed. No seeds. No DB writes.
- Confirmed blockers remain for full end-to-end Control Room MFA enforcement and dedicated session-bound MFA verification/revocation: existing schema lacks Control Room session table and MFA recovery/challenge persistence.
- Proposed additive files (NOT created/executed): `control_sessions`, `control_mfa_recovery_codes` (and optional `control_mfa_challenges`) as described above; only after owner approves local/staging migration execution.
- CSRF utility added in app code (no DB). Route/API guards added in code (no DB).
