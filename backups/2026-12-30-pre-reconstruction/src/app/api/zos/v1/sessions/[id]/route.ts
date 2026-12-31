import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';

type Ctx = { params: Promise<{ id: string }> };

export async function DELETE(req: NextRequest, ctx: Ctx) {
  const session = await requireZosPermission(req, 'security.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{16,64}$/i.test(id)) return jsonError('NOT_FOUND', 'Session not found.', 404);

  const r = await zosQuery<{ id: string; user_id: number }>(
    `UPDATE zos_sessions SET revoked_at=now() WHERE id=$1 AND revoked_at IS NULL RETURNING id, user_id`,
    [id],
  ).catch(() => null);
  if (!r?.rows[0]) return jsonError('NOT_FOUND', 'Session not found or already revoked.', 404);

  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'auth.session.revoke',
    resourceType: 'zos_session',
    resourceId: id,
    summary: `Revoked session for user #${r.rows[0].user_id}`,
    ip: getClientIp(req.headers),
  });
  return jsonOk({ revoked: true, id });
}
