import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { collectIntegrations } from '@/lib/zos/integrations';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'integrations.read');
  if (session instanceof Response) return session;
  const data = await collectIntegrations();
  return jsonOk(data);
}

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'integrations.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const data = await collectIntegrations();
  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'integration.check.run',
    resourceType: 'integration',
    summary: `Ran connection tests across ${data.items.length} integrations`,
    ip: getClientIp(req.headers),
    metadata: { statuses: Object.fromEntries(data.items.map((i) => [i.key, i.status])) },
  });
  return jsonOk(data);
}
