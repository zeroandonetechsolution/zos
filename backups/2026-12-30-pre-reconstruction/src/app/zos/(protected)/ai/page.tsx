import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { zosQuery } from '@/lib/zos/db';
import { AiConsole } from '@/components/control-room/AiConsole';

export const dynamic = 'force-dynamic';

function iso(value: unknown): string | null {
  if (value == null) return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export default async function ZosAiPage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'automation.read');

  const providers = (await zosQuery<{ key: string; name: string; enabled: boolean; api_key_configured: boolean }>(
    `SELECT key, name, enabled, api_key_configured FROM zos_ai_providers ORDER BY key`
  ).catch(() => ({ rows: [] }))).rows;

  const actions = (await zosQuery<{ id: number; task: string; autonomy_level: string; status: string; model: string | null; output: string | null; error: string | null; actor_email: string | null; approved_at: string | null; created_at: string }>(
    `SELECT id, task, autonomy_level, status, model, output, error, actor_email, approved_at, created_at FROM zos_ai_action_log ORDER BY created_at DESC LIMIT 100`
  ).catch(() => ({ rows: [] }))).rows;

  const killSwitch = (await zosQuery<{ value: string }>(
    `SELECT value FROM zos_settings WHERE key='ai_kill_switch' LIMIT 1`
  ).catch(() => ({ rows: [{ value: 'false' }] }))).rows[0];

  const canManage = session?.permissions.includes('security.manage') ?? false;

  return (
    <AiConsole
      providers={providers.map((p) => ({ key: p.key, name: p.name, enabled: Boolean(p.enabled), apiKeyConfigured: Boolean(p.api_key_configured) }))}
      initialActions={actions.map((a) => ({
        id: Number(a.id),
        task: String(a.task),
        autonomy_level: String(a.autonomy_level),
        status: String(a.status),
        model: a.model ?? null,
        output: a.output ?? null,
        error: a.error ?? null,
        actor_email: a.actor_email ?? null,
        approved_at: iso(a.approved_at),
        created_at: iso(a.created_at) ?? new Date().toISOString(),
      }))}
      killSwitchActive={killSwitch.value === 'true'}
      canManage={canManage}
    />
  );
}
