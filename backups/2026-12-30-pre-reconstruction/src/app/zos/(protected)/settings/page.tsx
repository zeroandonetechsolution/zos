import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { getSettings, getSettingsDefaults, type SettingKey } from '@/lib/zos/settings';
import { SettingsConsole } from '@/components/control-room/SettingsConsole';

export const dynamic = 'force-dynamic';

export default async function ZosSettingsPage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'settings.read');

  const settings = await getSettings().catch(() => getSettingsDefaults());

  return (
    <SettingsConsole
      initial={settings as Record<SettingKey, string>}
      defaults={getSettingsDefaults()}
      publicSettings={null}
      canManage={session?.permissions.includes('settings.manage') ?? false}
    />
  );
}
