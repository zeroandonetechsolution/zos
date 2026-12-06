import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { getSettings, getSettingsDefaults, type SettingKey } from '@/lib/zos/settings';
import { zosQuery } from '@/lib/zos/db';
import { SettingsConsole } from '@/components/control-room/SettingsConsole';

export const dynamic = 'force-dynamic';

export default async function ZosSettingsPage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'settings.read');

  const [settings, publicSettings] = await Promise.all([
    getSettings().catch(() => getSettingsDefaults()),
    zosQuery<Record<string, unknown>>(
      `SELECT company_name, legal_name, public_site_url, contact_email, updated_at FROM site_settings WHERE key='default' LIMIT 1`,
    ).catch(() => ({ rows: [] as Array<Record<string, unknown>> })),
  ]);

  const row = publicSettings.rows[0] ?? null;

  return (
    <SettingsConsole
      initial={settings as Record<SettingKey, string>}
      defaults={getSettingsDefaults()}
      publicSettings={row ? {
        company_name: row.company_name == null ? null : String(row.company_name),
        legal_name: row.legal_name == null ? null : String(row.legal_name),
        public_site_url: row.public_site_url == null ? null : String(row.public_site_url),
        contact_email: row.contact_email == null ? null : String(row.contact_email),
        updated_at: row.updated_at == null ? null : new Date(String(row.updated_at)).toISOString(),
      } : null}
      canManage={session?.permissions.includes('settings.manage') ?? false}
    />
  );
}
