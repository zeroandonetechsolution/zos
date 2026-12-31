import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { getSettings, getSettingsDefaults, updateSettings } from '@/lib/zos/settings';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'settings.read');
  if (session instanceof Response) return session;

  const settings = await getSettings();
  return jsonOk({ settings, defaults: getSettingsDefaults(), publicSettings: null });
}

export async function PATCH(req: NextRequest) {
  const session = await requireZosPermission(req, 'settings.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);

  try {
    const settings = await updateSettings(body, Number(session.user.id));
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: 'settings.update',
      resourceType: 'settings',
      summary: 'Updated system settings',
      ip: getClientIp(req.headers),
      metadata: { keys: Object.keys(body) },
    });
    return jsonOk({ settings });
  } catch (err) {
    return jsonError('VALIDATION_ERROR', err instanceof Error ? err.message : 'Unable to update settings.', 400);
  }
}
