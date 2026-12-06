import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { collectIntegrations } from '@/lib/zos/integrations';
import { IntegrationsConsole } from '@/components/control-room/IntegrationsConsole';

export const dynamic = 'force-dynamic';

export default async function ZosIntegrationsPage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'integrations.read');
  const data = await collectIntegrations().catch(() => ({ checkedAt: new Date().toISOString(), items: [] }));
  return <IntegrationsConsole initial={data.items} checkedAt={data.checkedAt} canManage={session?.permissions.includes('integrations.manage') ?? false} />;
}
