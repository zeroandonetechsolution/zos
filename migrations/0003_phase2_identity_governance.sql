-- Phase 2: identity & governance hardening (additive, non-destructive)

ALTER TABLE zos_sessions
  ADD COLUMN IF NOT EXISTS rotated_at timestamptz,
  ADD COLUMN IF NOT EXISTS revoked_reason text,
  ADD COLUMN IF NOT EXISTS absolute_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_mfa_at timestamptz;

UPDATE zos_sessions
SET absolute_expires_at = COALESCE(absolute_expires_at, created_at + interval '7 days')
WHERE absolute_expires_at IS NULL;

CREATE INDEX IF NOT EXISTS zos_sessions_absolute_expires_idx ON zos_sessions(absolute_expires_at);

CREATE TABLE IF NOT EXISTS zos_mfa_recovery_codes (
  id bigserial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  used_at timestamptz,
  used_ip text,
  revoked_at timestamptz
);
CREATE INDEX IF NOT EXISTS zos_mfa_recovery_codes_user_idx ON zos_mfa_recovery_codes(user_id, used_at, revoked_at);

CREATE TABLE IF NOT EXISTS zos_rate_limits (
  key text PRIMARY KEY,
  count integer NOT NULL DEFAULT 0,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  reset_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS zos_rate_limits_reset_idx ON zos_rate_limits(reset_at);
