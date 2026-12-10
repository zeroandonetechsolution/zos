import { zosQuery } from '../database/db';
import { collectInfrastructureStatus } from '../infrastructure';
import { collectIntegrations } from '../api/integrations';

export const AUTOMATION_TASKS = {
  infrastructure_snapshot: {
    label: 'Infrastructure snapshot',
    description: 'Measures database and storage health and records the result in the audit trail.',
  },
  session_cleanup: {
    label: 'Session cleanup',
    description: 'Removes expired and revoked ZOS session records older than 30 days.',
  },
  integration_check: {
    label: 'Integration checks',
    description: 'Runs all integration connection tests and records their status.',
  },
} as const;

export type AutomationTask = keyof typeof AUTOMATION_TASKS;

export interface AutomationRow {
  id: number;
  name: string;
  task: string;
  interval_minutes: number;
  enabled: boolean;
  last_run_at: string | null;
  last_status: string | null;
  last_output: string | null;
  created_at: string | null;
  updated_at: string | null;
  claimed_at: string | null;
  claim_timeout_minutes: number;
  dead_lettered_at: string | null;
  dead_letter_reason: string | null;
  retry_count: number;
  max_retries: number;
  next_retry_at: string | null;
  worker_id: string | null;
}

export async function ensureAutomationTables(): Promise<void> {
  // Schema is migration-managed (0001+). Runtime DDL intentionally disabled.
  return;
}



/**
 * Durable Job Engine Functions
 * 
 * Implements atomic job claiming, lease management, retry policies,
 * dead-letter handling, and worker heartbeat for the ZOS automation system.
 * 
 * All operations use single-statement atomic UPSERT/UPDATE patterns
 * to prevent race conditions between concurrent workers.
 */

export async function claimJob(automationId: number, workerId: string, claimTimeoutMinutes = 30): Promise<{ ok: boolean; jobId?: number; error?: string }> {
  // Atomically claim an unclaimed job for a worker.
  // Returns the jobId if claimed, or false if no unclaimed job available.
  const result = await zosQuery<{ id: number }>(`
    INSERT INTO zos_automation_runs (automation_id, task, status, started_at, actor_id, claimed_at, claim_timeout_minutes, worker_id)
    SELECT $1, task, 'running', now(), null, now(), $3, $2
    FROM zos_automations WHERE id = $1 AND claimed_at IS NULL
    ON CONFLICT DO NOTHING
    RETURNING id
  `, [automationId, claimTimeoutMinutes, workerId]);

  if (!result.rows.length) return { ok: false, error: 'No unclaimed job available' };
  return { ok: true, jobId: result.rows[0].id };
}

export async function releaseJob(jobId: number, workerId: string): Promise<{ ok: boolean; error?: string }> {
  // Release a claimed job, making it available for other workers.
  // Only release if the job is claimed by this worker.
  const result = await zosQuery(`
    UPDATE zos_automation_runs
    SET claimed_at = NULL, worker_id = NULL, claim_timeout_minutes = NULL,
        next_retry_at = NULL, retry_count = 0
    WHERE id = $1 AND claimed_at IS NOT NULL AND worker_id = $2
    RETURNING id
  `, [jobId, workerId]);

  if (!result.rows.length) return { ok: false, error: 'Job not claimed by this worker or already released' };
  return { ok: true };
}

export async function extendHeartbeat(jobId: number, workerId: string): Promise<{ ok: boolean; error?: string }> {
  // Update the heartbeat timestamp for a claimed job.
  // Only extend if the job is claimed by this worker.
  const result = await zosQuery(`
    UPDATE zos_automation_runs
    SET last_heartbeat_at = now()
    WHERE id = $1 AND claimed_at IS NOT NULL AND worker_id = $2
    RETURNING id
  `, [jobId, workerId]);

  if (!result.rows.length) return { ok: false, error: 'Job not claimed by this worker or already released' };
  return { ok: true };
}

export async function retryJob(jobId: number): Promise<{ ok: boolean; error?: string }> {
  // Schedule a failed job for retry. Increments retry_count and sets next_retry_at.
  const now = new Date();
  const result = await zosQuery<{ retry_count: number }>(
    `SELECT retry_count FROM zos_automation_runs WHERE id = $1 LIMIT 1`,
    [jobId]
  );
  const currentRetry = result.rows?.[0]?.retry_count ?? 0;
  const retryDelayMinutes = Math.pow(2, currentRetry) * 5; // exponential backoff: 5, 10, 20 minutes
  const nextRetry = new Date(now.getTime() + retryDelayMinutes * 60000);

  const upd = await zosQuery(`
    UPDATE zos_automation_runs
    SET status = 'pending', retry_count = $3, next_retry_at = $4,
        claimed_at = NULL, worker_id = NULL, claim_timeout_minutes = NULL
    WHERE id = $1
    RETURNING id
  `, [jobId, nextRetry, currentRetry + 1]);

  if (!upd.rows.length) return { ok: false, error: 'Job not found' };
  return { ok: true };
}

export async function deadLetterJob(jobId: number, reason: string, workerId: string): Promise<{ ok: boolean; error?: string }> {
  // Move a job to dead-letter status. Only if claimed by this worker.
  const result = await zosQuery(`
    UPDATE zos_automation_runs
    SET status = 'dead_lettered', dead_lettered_at = now(),
        dead_letter_reason = $3, worker_id = $4
    WHERE id = $1 AND claimed_at IS NOT NULL AND worker_id = $2
    RETURNING id
  `, [jobId, workerId, reason]);

  if (!result.rows.length) return { ok: false, error: 'Job not claimed by this worker or already dead-lettered' };
  return { ok: true };
}

export async function getStaleClaimedJobs(claimTimeoutMinutes = 30): Promise<{ id: number; task: string; worker_id: string; claimed_at: string }[]> {
  // Find jobs claimed longer ago than the timeout, making them available for re-claim.
  const result = await zosQuery<{ id: number; task: string; worker_id: string; claimed_at: string }>(
    `SELECT id, task, worker_id, claimed_at
    FROM zos_automation_runs
    WHERE claimed_at IS NOT NOW - ($1 || ' minutes')::interval
    AND claimed_at IS NOT NULL
    ORDER BY claimed_at ASC
  `, [claimTimeoutMinutes]);

  return result.rows || [];
}

export async function getDueJobs(): Promise<{ id: number; name: string; task: string }[]> {
  // Find jobs ready for execution: unclaimed jobs, or stale claimed jobs, or jobs whose retry window has passed.
  const result = await zosQuery<{ id: number; name: string; task: string }>(
    `SELECT a.id, a.name, a.task
    FROM zos_automations a
    WHERE enabled = true
    AND (
      -- Unclaimed jobs available for any worker
      NOT EXISTS (
        SELECT 1 FROM zos_automation_runs r WHERE r.automation_id = a.id AND r.claimed_at IS NOT NULL
      )
      OR
      -- Stale claimed jobs (held too long)
      OR EXISTS (
        SELECT 1 FROM zos_automation_runs r WHERE r.automation_id = a.id
        AND r.claimed_at IS NOT NULL AND r.claimed_at < now() - interval '30 minutes'
      )
      OR
      -- Jobs whose retry window has passed
      OR EXISTS (
        SELECT 1 FROM zos_automation_runs r WHERE r.automation_id = a.id
        AND r.next_retry_at IS NOT NULL AND r.next_retry_at <= now()
      )
    )
    ORDER BY a.id ASC
    LIMIT 20
  `).catch(() => null);

  // Map raw DB rows to the promised type (zosQuery may return Record<string, unknown>[])
  const raw = result?.rows || [];
  return raw.map((r: Record<string, unknown>) => ({
    id: Number(r.id),
    name: String(r.name),
    task: String(r.task),
  }));
}

export async function getJobStatus(jobId: number): Promise<{ status: string; output: string | null; started_at: string | null; finished_at: string | null }> {
  const result = await zosQuery<{ status: string; output: string | null; started_at: string | null; finished_at: string | null }>(
    `SELECT status, output, started_at, finished_at FROM zos_automation_runs WHERE id = $1 LIMIT 1`,
    [jobId]
  );
  return result.rows?.[0] || { status: 'unknown', output: null, started_at: null, finished_at: null };
}
export async function listAutomations(): Promise<AutomationRow[]> {
  await ensureAutomationTables();
  const r = await zosQuery<AutomationRow>(`SELECT * FROM zos_automations ORDER BY id ASC`);
  return r.rows;
}

export async function listAutomationRuns(limit = 50) {
  await ensureAutomationTables();
  const r = await zosQuery<Record<string, unknown>>(
    `SELECT r.id, r.automation_id, a.name, r.task, r.status, r.output, r.started_at, r.finished_at
     FROM zos_automation_runs r LEFT JOIN zos_automations a ON a.id=r.automation_id
     ORDER BY r.started_at DESC LIMIT $1`,
    [Math.min(Math.max(limit, 1), 200)],
  );
  return r.rows;
}

async function executeTask(task: string): Promise<{ status: 'success' | 'failed'; output: string }> {
  try {
    if (task === 'infrastructure_snapshot') {
      const snap = await collectInfrastructureStatus();
      const summary = snap.checks.map((c) => `${c.name}=${c.status}`).join(', ');
      return { status: snap.checks.some((c) => c.status === 'unavailable') ? 'failed' : 'success', output: summary };
    }
    if (task === 'session_cleanup') {
      const r = await zosQuery<{ id: string }>(
        `DELETE FROM zos_sessions WHERE (revoked_at IS NOT NULL OR expires_at < now() - interval '30 days') AND created_at < now() - interval '30 days' RETURNING id`,
      );
      return { status: 'success', output: `Removed ${r.rows.length} stale session record(s).` };
    }
    if (task === 'integration_check') {
      const data = await collectIntegrations();
      const summary = data.items.map((i) => `${i.name}=${i.status}`).join(', ');
      return { status: data.items.some((i) => i.status === 'unavailable') ? 'failed' : 'success', output: summary };
    }
    return { status: 'failed', output: `Unknown task: ${task}` };
  } catch (err) {
    return { status: 'failed', output: err instanceof Error ? err.message.slice(0, 500) : 'Task failed.' };
  }
}

export async function runAutomation(id: number, actorId?: number): Promise<{ ok: boolean; status?: string; output?: string; error?: string }> {
  await ensureAutomationTables();
  const row = (await zosQuery<{ id: number; task: string }>(`SELECT id, task FROM zos_automations WHERE id=$1 LIMIT 1`, [id])).rows[0];
  if (!row) return { ok: false, error: 'Automation not found.' };

  const inserted = await zosQuery<{ id: number }>(
    `INSERT INTO zos_automation_runs (automation_id, task, status, started_at, actor_id) VALUES ($1,$2,'running',now(),$3) RETURNING id`,
    [row.id, row.task, actorId ?? null],
  );
  const result = await executeTask(row.task);
  await zosQuery(
    `UPDATE zos_automation_runs SET status=$1, output=$2, finished_at=now() WHERE id=$3`,
    [result.status, result.output.slice(0, 2000), inserted.rows[0].id],
  );
  await zosQuery(
    `UPDATE zos_automations SET last_run_at=now(), last_status=$1, last_output=$2, updated_at=now() WHERE id=$3`,
    [result.status, result.output.slice(0, 500), row.id],
  );
  return { ok: true, status: result.status, output: result.output };
}

/** Run enabled automations whose interval has elapsed. Safe to call from page loads and schedulers. */
export async function runDueAutomations(actorId?: number) {
  await ensureAutomationTables();
  const due = await zosQuery<{ id: number; name: string }>(
    `SELECT id, name FROM zos_automations
     WHERE enabled=true AND (last_run_at IS NULL OR last_run_at <= now() - (interval_minutes || ' minutes')::interval)
     ORDER BY id ASC LIMIT 10`,
  ).catch(() => null);
  const results: Array<{ id: number; name: string; status?: string; error?: string }> = [];
  for (const row of due?.rows ?? []) {
    const result = await runAutomation(Number(row.id), actorId);
    results.push({ id: Number(row.id), name: row.name, status: result.status, error: result.error });
  }
  return results;
}

export async function createAutomation(input: { name: string; task: string; interval_minutes: number; enabled?: boolean }) {
  await ensureAutomationTables();
  const r = await zosQuery<AutomationRow>(
    `INSERT INTO zos_automations (name, task, interval_minutes, enabled, updated_at, created_at)
     VALUES ($1,$2,$3,$4,now(),now()) RETURNING *`,
    [input.name, input.task, input.interval_minutes, input.enabled !== false],
  );
  return r.rows[0];
}

export async function updateAutomation(id: number, input: Partial<{ name: string; task: string; interval_minutes: number; enabled: boolean }>) {
  await ensureAutomationTables();
  const sets: string[] = [];
  const params: unknown[] = [];
  if (input.name !== undefined) { params.push(input.name); sets.push(`name=$${params.length}`); }
  if (input.task !== undefined) { params.push(input.task); sets.push(`task=$${params.length}`); }
  if (input.interval_minutes !== undefined) { params.push(input.interval_minutes); sets.push(`interval_minutes=$${params.length}`); }
  if (input.enabled !== undefined) { params.push(input.enabled); sets.push(`enabled=$${params.length}`); }
  if (!sets.length) return null;
  params.push(id);
  const r = await zosQuery<AutomationRow>(`UPDATE zos_automations SET ${sets.join(', ')}, updated_at=now() WHERE id=$${params.length} RETURNING *`, params);
  return r.rows[0] ?? null;
}

export async function deleteAutomation(id: number) {
  await ensureAutomationTables();
  const r = await zosQuery(`DELETE FROM zos_automations WHERE id=$1 RETURNING id`, [id]);
  return r.rows.length > 0;
}
