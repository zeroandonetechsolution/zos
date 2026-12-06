import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { getZosSession, jsonOk, revokeSessionByToken, zosAudit, ZOS_SESSION_COOKIE } from '@/lib/zos/auth';
import { getClientIp } from '@/lib/security/rate-limit';

export async function POST(req: NextRequest) {
  const session = await getZosSession();
  const store = await cookies();
  const token = store.get(ZOS_SESSION_COOKIE)?.value;
  if (token) await revokeSessionByToken(token);
  await zosAudit({ actor: session ? { id: session.user.id, email: session.user.email, role: session.role } : null, action: 'auth.logout', resourceType: 'session', resourceId: session?.sessionId, summary: 'ZOS logout', ip: getClientIp(req.headers) });
  const res = jsonOk({ ok: true });
  res.cookies.set(ZOS_SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: new Date(0) });
  return res;
}
