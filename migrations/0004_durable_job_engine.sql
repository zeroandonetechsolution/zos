-- Phase 2: Durable job engine enhancements (additive, non-destructive)
-- Builds on zos_automations and zos_automation_runs from migration 0001

-- Add lease and retry columns to zos_automation_runs for durable job engine
ALTER TABLE zos_automation_runs
  ADD COLUMN IF NOT EXISTS claimed_at timestamptz,
  ADD COLUMN IF NOT EXISTS claim_timeout_minutes integer DEFAULT 30,
  ADD COLUMN IF NOT EXISTS dead_lettered_at timestamptz,
  ADD COLUMN IF NOT EXISTS dead_letter_reason text,
  ADD COLUMN IF NOT EXISTS retry_count integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS max_retries integer DEFAULT 3,
  ADD COLUMN IF NOT EXISTS next_retry_at timestamptz,
  ADD COLUMN IF NOT EXISTS worker_id text;

-- Create index for claiming unclaimed jobs
CREATE INDEX IF NOT EXISTS zos_automation_runs_claimed_idx ON zos_automation_runs(claimed_at) WHERE claimed_at IS NULL;
CREATE INDEX IF NOT EXISTS zos_automation_runs_dead_letter_idx ON zos_automation_runs(dead_lettered_at) WHERE dead_lettered_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS zos_automation_runs_next_retry_idx ON zos_automation_runs(next_retry_at) WHERE next_retry_at IS NOT NULL;

-- Add worker tracking to zos_automations
ALTER TABLE zos_automations
  ADD COLUMN IF NOT EXISTS last_heartbeat_at timestamptz;

-- Create index for heartbeat monitoring
CREATE INDEX IF NOT EXISTS zos_automations_heartbeat_idx ON zos_automations(last_heartbeat_at) WHERE last_heartbeat_at IS NOT NULL;

-- Grant comment documentation
COMMENT ON COLUMN zos_automation_runs.claimed_at IS 'Timestamp when the job was claimed by a worker; NULL means unclaimed';
COMMENT ON COLUMN zos_automation_runs.claim_timeout_minutes IS 'Maximum minutes a job can remain claimed before it is considered stale and available for re-claim';
COMMENT ON COLUMN zos_automation_runs.dead_lettered_at IS 'Timestamp when the job was moved to dead-letter status';
COMMENT ON COLUMN zos_automation_runs.dead_letter_reason IS 'Reason why the job was dead-lettered';
COMMENT ON COLUMN zos_automation_runs.retry_count IS 'Number of times this job has been retried';
COMMENT ON COLUMN zos_automation_runs.max_retries IS 'Maximum allowed retries before dead-lettering';
COMMENT ON COLUMN zos_automation_runs.next_retry_at IS 'Earliest timestamp when this job may be retried';
COMMENT ON COLUMN zos_automation_runs.worker_id IS 'Identifier of the worker currently claiming this job';
COMMENT ON COLUMN zos_automations.last_heartbeat_at IS 'Timestamp of the last heartbeat from a worker monitoring this automation';
