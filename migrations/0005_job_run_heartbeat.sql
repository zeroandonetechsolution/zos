-- Phase 2: Durable job engine heartbeat column (additive, non-destructive)
-- Add last_heartbeat_at to zos_automation_runs for per-job worker heartbeat tracking.

ALTER TABLE zos_automation_runs
  ADD COLUMN IF NOT EXISTS last_heartbeat_at timestamptz;

CREATE INDEX IF NOT EXISTS zos_automation_runs_heartbeat_idx ON zos_automation_runs(last_heartbeat_at) WHERE last_heartbeat_at IS NOT NULL;

COMMENT ON COLUMN zos_automation_runs.last_heartbeat_at IS 'Timestamp of the last heartbeat from the worker claiming this job run';
