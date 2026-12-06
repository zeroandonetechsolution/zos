import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { runAutomation } from '@/lib/zos/automation';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireZosPermission(req, 'automation.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const { id: rawId } = await ctx.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1) return jsonError('NOT_FOUND', 'Automation not found.', 404);

  const result = await runAutomation(id, session.user.id);
  if (!result.ok) return jsonError('RUN_FAILED', result.error || 'Automation run failed.', 400);

  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'automation.run', resourceType: 'automation', resourceId: String(id),
    summary: `Ran automation #${id}: ${result.status}`, ip: getClientIp(req.headers),
    metadata: { status: result.status, output: result.output?.slice(0, 500) },
  });
  return jsonOk({ status: result.status, output: result.output });
}
