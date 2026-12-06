import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { AUTOMATION_TASKS, listAutomationRuns, listAutomations, runDueAutomations } from '@/lib/zos/automation';
import { AutomationConsole } from '@/components/control-room/AutomationConsole';

export const dynamic = 'force-dynamic';

function iso(value: unknown): string | null {
  if (value == null) return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export default async function ZosAutomationPage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'automation.read');

  // Opportunistic scheduler: execute due jobs when an authorised operator views the module.
  await runDueAutomations(session ? Number(session.user.id) : undefined).catch(() => {});

  const [items, runs] = await Promise.all([
    listAutomations().catch(() => []),
    listAutomationRuns(50).catch(() => []),
  ]);

  return (
    <AutomationConsole
      initial={items.map((i) => ({
        id: Number(i.id),
        name: String(i.name),
        task: String(i.task),
        interval_minutes: Number(i.interval_minutes),
        enabled: Boolean(i.enabled),
        last_run_at: iso(i.last_run_at),
        last_status: i.last_status == null ? null : String(i.last_status),
        last_output: i.last_output == null ? null : String(i.last_output),
      }))}
      runs={runs.map((r) => ({
        id: String(r.id),
        task: String(r.task ?? ''),
        status: String(r.status ?? ''),
        output: r.output == null ? null : String(r.output),
        started_at: iso(r.started_at),
        finished_at: iso(r.finished_at),
        name: r.name == null ? null : String(r.name),
      }))}
      tasks={AUTOMATION_TASKS as unknown as Record<string, { label: string; description: string }>}
      canManage={session?.permissions.includes('automation.manage') ?? false}
    />
  );
}
