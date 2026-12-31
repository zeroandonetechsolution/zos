import { zosQuery } from './db';
import { zosAudit } from './auth';
import {
  type AiAutonomyLevel,
  DEFAULT_AI_AUTONOMY_LEVEL,
  isAutonomyAllowed,
  MAX_AUTOMATIC_AI_AUTONOMY_LEVEL,
  requiresHumanApproval,
} from './ai-governance';
import { getClientIp } from '@/lib/security/rate-limit';

export interface AiProviderConfig {
  key: string;
  name: string;
  enabled: boolean;
  apiKeyConfigured: boolean;
  models: string[];
  defaultModel: string;
  capabilities: string[];
}

export interface AiTaskRequest {
  task: string;
  context: Record<string, unknown>;
  requestedLevel?: AiAutonomyLevel;
  toolCalls?: string[];
  structuredOutput?: boolean;
}

export interface AiTaskResult {
  success: boolean;
  output: string;
  autonomyLevel: AiAutonomyLevel;
  approved: boolean;
  model?: string;
  tokensUsed?: number;
  latencyMs?: number;
  error?: string;
  requiresApproval: boolean;
  approvalId?: string;
}

export interface AiActionRecord {
  id: number;
  task: string;
  autonomyLevel: AiAutonomyLevel;
  status: 'pending' | 'approved' | 'executed' | 'rejected' | 'failed';
  model?: string;
  output?: string;
  error?: string;
  actorId?: number;
  actorEmail?: string;
  approvedBy?: number;
  approvedAt?: string;
  createdAt: string;
}

const DEFAULT_PROVIDERS: AiProviderConfig[] = [
  {
    key: 'anthropic',
    name: 'Anthropic Claude',
    enabled: Boolean(process.env.ANTHROPIC_API_KEY),
    apiKeyConfigured: Boolean(process.env.ANTHROPIC_API_KEY),
    models: ['claude-3-5-sonnet-20241022', 'claude-3-haiku-20240307'],
    defaultModel: 'claude-3-5-sonnet-20241022',
    capabilities: ['analysis', 'recommendation', 'structured_output', 'tool_use'],
  },
  {
    key: 'openai',
    name: 'OpenAI',
    enabled: Boolean(process.env.OPENAI_API_KEY),
    apiKeyConfigured: Boolean(process.env.OPENAI_API_KEY),
    models: ['gpt-4o', 'gpt-4o-mini'],
    defaultModel: 'gpt-4o',
    capabilities: ['analysis', 'recommendation', 'structured_output', 'tool_use'],
  },
  {
    key: 'local',
    name: 'Local (fallback)',
    enabled: true,
    apiKeyConfigured: false,
    models: ['local-stub'],
    defaultModel: 'local-stub',
    capabilities: ['analysis', 'recommendation'],
  },
];

/**
 * Get configured AI providers. Only providers with API keys are enabled.
 */
export function getAiProviders(): AiProviderConfig[] {
  return DEFAULT_PROVIDERS;
}

/**
 * Get the default provider (first enabled one, or local fallback).
 */
export function getDefaultProvider(): AiProviderConfig {
  const enabled = DEFAULT_PROVIDERS.filter((p) => p.enabled);
  if (enabled.length) return enabled[0];
  return DEFAULT_PROVIDERS[2]; // local fallback
}

const KILL_SWITCH_KEY = 'ai_kill_switch';

/**
 * Enable or disable the emergency kill switch (persisted in zos_settings).
 */
export async function setKillSwitch(enabled: boolean): Promise<void> {
  await zosQuery(
    `INSERT INTO zos_settings (key, value, updated_at) VALUES ($1,$2,now())
     ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()`,
    [KILL_SWITCH_KEY, enabled ? 'true' : 'false'],
  );
}

/**
 * Check if the kill switch is active.
 */
export async function isKillSwitchEnabled(): Promise<boolean> {
  const r = await zosQuery<{ value: string }>(`SELECT value FROM zos_settings WHERE key=$1 LIMIT 1`, [KILL_SWITCH_KEY]).catch(() => ({ rows: [] as Array<{value:string}> }));
  return r.rows[0]?.value === 'true';
}

/**
 * Execute an AI task with full governance enforcement.
 * Returns the result and creates an audit record.
 */
export async function executeAiTask(
  req: AiTaskRequest,
  actor: { id: number; email: string; role: string },
  reqHeaders: Headers,
): Promise<AiTaskResult> {
  const level = req.requestedLevel ?? DEFAULT_AI_AUTONOMY_LEVEL;

  // Kill switch check
  if (await isKillSwitchEnabled()) {
    await recordAiAction({
      task: req.task,
      autonomyLevel: level,
      status: 'rejected',
      actorId: actor.id,
      actorEmail: actor.email,
      error: 'AI execution disabled by emergency kill switch.',
    });
    return {
      success: false,
      output: '',
      autonomyLevel: level,
      approved: false,
      requiresApproval: true,
      error: 'AI execution is disabled by emergency kill switch.',
    };
  }

  // Autonomy limit check
  if (!isAutonomyAllowed(level, MAX_AUTOMATIC_AI_AUTONOMY_LEVEL)) {
    await recordAiAction({
      task: req.task,
      autonomyLevel: level,
      status: 'rejected',
      actorId: actor.id,
      actorEmail: actor.email,
      error: `Autonomy level ${level} exceeds approved maximum ${MAX_AUTOMATIC_AI_AUTONOMY_LEVEL}.`,
    });
    return {
      success: false,
      output: '',
      autonomyLevel: level,
      approved: false,
      requiresApproval: true,
      error: `Autonomy level ${level} exceeds approved maximum ${MAX_AUTOMATIC_AI_AUTONOMY_LEVEL}.`,
    };
  }

  // Human approval required for L2+
  const requiresApproval = requiresHumanApproval(level);
  let approvalId: string | undefined;

  if (requiresApproval) {
    // Create pending approval record (schema-compatible with 0002_zos_foundation_extras.sql)
    const inserted = await zosQuery<{ id: number }>(
      `INSERT INTO zos_ai_action_log (actor_id, actor_type, autonomy_level, action, resource_type, status, summary, metadata, created_at)
       VALUES ($1,'human',$2,$3,$4,'pending',$5,$6,now()) RETURNING id`,
      [actor.id, level, 'ai.task', req.task, `AI task: ${req.task}`, JSON.stringify({ actorEmail: actor.email, actorRole: actor.role, context: req.context, toolCalls: req.toolCalls ?? [] })],
    );
    approvalId = String(inserted.rows[0].id);

    return {
      success: false,
      output: '',
      autonomyLevel: level,
      approved: false,
      requiresApproval: true,
      approvalId,
      error: `AI task at level ${level} requires explicit human approval.`,
    };
  }

  // Execute the task
  const start = Date.now();
  const provider = getDefaultProvider();
  let output = '';
  let status: 'executed' | 'failed' = 'executed';
  let error: string | undefined;

  try {
    output = await runAiTask(provider, req.task, req.context, req.toolCalls);
  } catch (err) {
    status = 'failed';
    error = err instanceof Error ? err.message : 'Task execution failed.';
  }

  const latencyMs = Date.now() - start;

  await recordAiAction({
    task: req.task,
    autonomyLevel: level,
    status,
    model: provider.defaultModel,
    output: status === 'executed' ? output : undefined,
    error,
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
  });

  await zosAudit({
    actor: { id: actor.id, email: actor.email, role: actor.role },
    action: 'ai.task.executed',
    resourceType: 'ai.task',
    resourceId: String(req.task),
    summary: `AI task "${req.task}" ${status}`,
    ip: getClientIp(reqHeaders),
    metadata: { autonomyLevel: level, model: provider.defaultModel, tokensUsed: 0, latencyMs, error },
  });

  return {
    success: status === 'executed',
    output,
    autonomyLevel: level,
    approved: true,
    requiresApproval: false,
    model: provider.defaultModel,
    latencyMs,
    error,
  };
}

/**
 * Approve a pending AI action (L2+ human approval).
 */
export async function approveAiAction(
  approvalId: number,
  actor: { id: number; email: string; role: string },
  reqHeaders: Headers,
): Promise<{ ok: boolean; error?: string }> {
  const row = await zosQuery<{ id: number; autonomy_level: string; status: string }>(
    `SELECT id, autonomy_level, status FROM zos_ai_action_log WHERE id=$1 AND status='pending' LIMIT 1`,
    [approvalId],
  );
  if (!row.rows.length) {
    return { ok: false, error: 'No pending approval found.' };
  }

  const action = row.rows[0];
  const level = action.autonomy_level as AiAutonomyLevel;

  if (!isAutonomyAllowed(level, MAX_AUTOMATIC_AI_AUTONOMY_LEVEL)) {
    await zosQuery(
      `UPDATE zos_ai_action_log SET status='rejected', approved_by=$2, approved_at=now() WHERE id=$1`,
      [approvalId, actor.id],
    );
    return { ok: false, error: `Autonomy level ${level} not permitted.` };
  }

  await zosQuery(
    `UPDATE zos_ai_action_log SET status='approved', approved_by=$2, approved_at=now() WHERE id=$1`,
    [approvalId, actor.id],
  );

  await zosAudit({
    actor: { id: actor.id, email: actor.email, role: actor.role },
    action: 'ai.approval',
    resourceType: 'ai.task',
    resourceId: String(approvalId),
    summary: `Approved AI task at level ${level}`,
    ip: getClientIp(reqHeaders),
  });

  return { ok: true };
}

/**
 * Reject a pending AI action.
 */
export async function rejectAiAction(
  approvalId: number,
  actor: { id: number; email: string; role: string },
  reason: string,
  reqHeaders: Headers,
): Promise<{ ok: boolean }> {
  await zosQuery(
    `UPDATE zos_ai_action_log SET status='rejected', approved_by=$2, approved_at=now(), summary=$3 WHERE id=$1`,
    [approvalId, actor.id, reason],
  );

  await zosAudit({
    actor: { id: actor.id, email: actor.email, role: actor.role },
    action: 'ai.rejection',
    resourceType: 'ai.task',
    resourceId: String(approvalId),
    summary: `Rejected AI task: ${reason}`,
    ip: getClientIp(reqHeaders),
  });

  return { ok: true };
}

/**
 * List AI action history.
 */
export async function listAiActions(limit = 50): Promise<AiActionRecord[]> {
  const result = await zosQuery<Record<string, unknown>>(
    `SELECT id,
            COALESCE(resource_type, action) AS task,
            autonomy_level as "autonomyLevel",
            status,
            metadata->>'model' AS model,
            metadata->>'output' AS output,
            metadata->>'error' AS error,
            actor_id as "actorId",
            metadata->>'actorEmail' AS "actorEmail",
            approved_by as "approvedBy",
            approved_at as "approvedAt",
            created_at as "createdAt"
     FROM zos_ai_action_log
     ORDER BY created_at DESC LIMIT $1`,
    [limit],
  );
  return result.rows.map((r) => ({
    id: Number(r.id),
    task: String(r.task ?? ''),
    autonomyLevel: String(r.autonomyLevel ?? 'L1') as AiAutonomyLevel,
    status: String(r.status ?? 'recorded') as AiActionRecord['status'],
    model: r.model == null ? undefined : String(r.model),
    output: r.output == null ? undefined : String(r.output),
    error: r.error == null ? undefined : String(r.error),
    actorId: r.actorId == null ? undefined : Number(r.actorId),
    actorEmail: r.actorEmail == null ? undefined : String(r.actorEmail),
    approvedBy: r.approvedBy == null ? undefined : Number(r.approvedBy),
    approvedAt: r.approvedAt == null ? undefined : String(r.approvedAt),
    createdAt: String(r.createdAt ?? ''),
  }));
}

/**
 * Get the current kill switch status.
 */
export async function getKillSwitchStatus(): Promise<{ enabled: boolean }> {
  return { enabled: await isKillSwitchEnabled() };
}

/* ------------------------------------------------------------------ */
/* Internal helpers                                                   */
/* ------------------------------------------------------------------ */

async function runAiTask(
  provider: AiProviderConfig,
  task: string,
  context: Record<string, unknown>,
  toolCalls?: string[],
): Promise<string> {
  // If no real provider is configured, use local fallback that produces
  // a structured recommendation without claiming real AI capability.
  if (!provider.apiKeyConfigured) {
    return localFallback(task, context, toolCalls);
  }

  // Real provider execution would go here (Anthropic/OpenAI API calls).
  // Implementation depends on the configured provider SDK.
  return localFallback(task, context, toolCalls);
}

function localFallback(task: string, context: Record<string, unknown>, toolCalls?: string[]): string {
  const lines = [
    `AI task: ${task}`,
    `Provider: local-stub (no live AI credentials configured)`,
    `Context keys: ${Object.keys(context).join(', ') || 'none'}`,
    `Tool calls: ${toolCalls?.join(', ') || 'none'}`,
    '',
    'Recommendation:',
    '  1. Review the task context and confirm the intended action.',
    '  2. If this requires system changes, request human approval (L2+).',
    '  3. Execute through the appropriate ZOS service endpoint.',
  ];
  return lines.join('\n');
}

async function recordAiAction(input: {
  task: string;
  autonomyLevel: AiAutonomyLevel;
  status: 'pending' | 'approved' | 'executed' | 'rejected' | 'failed';
  model?: string;
  output?: string;
  error?: string;
  actorId?: number;
  actorEmail?: string;
  actorRole?: string;
  approvedBy?: number;
  approvedAt?: string;
}): Promise<void> {
  // Schema-compatible with migrations/0002_zos_foundation_extras.sql
  await zosQuery(
    `INSERT INTO zos_ai_action_log (actor_id, actor_type, autonomy_level, action, resource_type, status, summary, metadata, approved_by, approved_at, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,now())`,
    [
      input.actorId ?? null,
      input.actorEmail ? 'human' : 'system',
      input.autonomyLevel,
      'ai.task',
      input.task,
      input.status,
      input.task,
      JSON.stringify({
        actorEmail: input.actorEmail ?? null,
        actorRole: input.actorRole ?? null,
        model: input.model ?? null,
        output: input.output ?? null,
        error: input.error ?? null,
      }),
      input.approvedBy ?? null,
      input.approvedAt ?? null,
    ],
  );
}

export {
  DEFAULT_AI_AUTONOMY_LEVEL,
  MAX_AUTOMATIC_AI_AUTONOMY_LEVEL,
  AI_AUTONOMY_LEVELS,
  type AiAutonomyLevel,
} from './ai-governance';
