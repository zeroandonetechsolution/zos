import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { runDueAutomations } from '@/lib/zos/automation';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'automation.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const results = await runDueAutomations(session.user.id);
  if (results.length) {
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: 'automation.run_due', resourceType: 'automation',
      summary: `Executed ${results.length} due automation(s)`, ip: getClientIp(req.headers),
      metadata: { results },
    });
  }
  return jsonOk({ executed: results.length, results });
}
