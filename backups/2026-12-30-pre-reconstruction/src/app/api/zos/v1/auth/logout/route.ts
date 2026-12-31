import { NextRequest } from 'next/server';
import { getZosSession, jsonError, jsonOk, revokeSessionByToken, zosAudit, ZOS_SESSION_COOKIE } from '@/lib/zos/auth';
import { getClientIp } from '@/lib/security/rate-limit';
import { validateZosCsrf } from '@/lib/zos/csrf';

export async function POST(req: NextRequest) {
  const session = await getZosSession(req);
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const cookie = req.headers.get('cookie') || '';
  const match = cookie.match(new RegExp(`(?:^|; )${ZOS_SESSION_COOKIE}=([^;]+)`));
  const token = match?.[1] ? decodeURIComponent(match[1]) : undefined;
  if (token) await revokeSessionByToken(token, 'logout');
  await zosAudit({ actor: session ? { id: session.user.id, email: session.user.email, role: session.role } : null, action: 'auth.logout', resourceType: 'session', resourceId: session?.sessionId, summary: 'ZOS logout', ip: getClientIp(req.headers) });
  const res = jsonOk({ ok: true });
  res.cookies.set(ZOS_SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: new Date(0) });
  return res;
}
