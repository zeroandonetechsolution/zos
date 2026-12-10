import { NextRequest } from 'next/server';
import { getZosSession, jsonOk, revokeAllUserSessions, zosAudit, ZOS_SESSION_COOKIE, jsonError } from '@/lib/zos/auth';
import { getClientIp } from '@/lib/security/rate-limit';
import { validateZosCsrf } from '@/lib/zos/csrf';

export async function POST(req: NextRequest) {
  const session = await getZosSession(req);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  await revokeAllUserSessions(session.user.id, 'logout_all');
  await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'auth.logout_all', resourceType: 'user', resourceId: String(session.user.id), summary: 'Revoked all sessions for user', ip: getClientIp(req.headers) });
  const res = jsonOk({ ok: true });
  res.cookies.set(ZOS_SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: new Date(0) });
  return res;
}
