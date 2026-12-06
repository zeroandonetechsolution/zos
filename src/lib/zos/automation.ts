import { zosQuery } from './db';
import { collectInfrastructureStatus } from './infrastructure';
import { collectIntegrations } from './integrations';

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
}

let readyPromise: Promise<void> | null = null;
export function ensureAutomationTables(): Promise<void> {
  if (!readyPromise) {
    readyPromise = zosQuery(`
    CREATE TABLE IF NOT EXISTS zos_automations (
      id bigserial PRIMARY KEY,
      name text NOT NULL,
      task text NOT NULL,
      interval_minutes integer NOT NULL DEFAULT 60,
      enabled boolean NOT NULL DEFAULT true,
      last_run_at timestamptz,
      last_status text,
      last_output text,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS zos_automation_runs (
      id bigserial PRIMARY KEY,
      automation_id bigint,
      task text NOT NULL,
      status text NOT NULL,
      output text,
      started_at timestamptz NOT NULL DEFAULT now(),
      finished_at timestamptz,
      actor_id integer
    );
    CREATE INDEX IF NOT EXISTS zos_automation_runs_automation_idx ON zos_automation_runs(automation_id, started_at DESC);
  `).then(() => undefined).catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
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
