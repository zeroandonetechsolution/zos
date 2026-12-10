import { NextRequest } from 'next/server';
import { authenticateUser, createSession, jsonError, jsonOk, revokeSessionByToken, zosAudit, ZOS_SESSION_COOKIE } from '@/lib/zos/auth';
import { isPrivilegedRole, normalizeControlRoomRole } from '@/lib/control-room/rbac';
import { getClientIp } from '@/lib/security/rate-limit';
import { checkSharedRateLimit } from '@/lib/zos/rate-limit';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = await checkSharedRateLimit(`zos-login:${ip}`, 10, 15 * 60 * 1000, { failClosed: true });
  if (!rl.allowed) return jsonError('RATE_LIMITED', 'Too many login attempts. Please wait and try again.', 429);

  const body = await req.json().catch(() => null) as { username?: string; password?: string } | null;
  const username = String(body?.username || '').trim();
  const password = String(body?.password || '');
  if (!username || !password) return jsonError('VALIDATION_ERROR', 'Username and password are required.', 400);

  const result = await authenticateUser(username, password);
  if (!result.ok) {
    await zosAudit({ action: 'auth.login.failed', resourceType: 'user', resourceId: username, summary: result.reason, ip, metadata: { username } });
    return jsonError('INVALID_CREDENTIALS', result.reason, 401);
  }

  const role = normalizeControlRoomRole(result.user.role);
  if (!role) return jsonError('FORBIDDEN', 'No ZOS role assigned.', 403);

  // MFA: if enabled for privileged role, create session but mark mfa unverified and require verification flow.
  const mfaRequired = Boolean(result.user.mfa_enabled) && isPrivilegedRole(result.user.role);
  const existingToken = req.cookies.get(ZOS_SESSION_COOKIE)?.value;
  if (existingToken) {
    // prevent session fixation: revoke any existing token before issuing a new authenticated session
    await revokeSessionByToken(existingToken, 'login_replaced');
  }
  const { token, expiresAt } = await createSession(result.user.id, req, !mfaRequired);

  await zosAudit({ actor: { id: result.user.id, email: result.user.email, role }, action: 'auth.login.success', resourceType: 'user', resourceId: String(result.user.id), summary: 'ZOS login succeeded', ip, metadata: { mfaRequired } });

  const res = jsonOk({ user: { id: result.user.id, email: result.user.email, fullName: result.user.full_name, role }, mfaRequired });
  res.cookies.set(ZOS_SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: expiresAt });
  return res;
}
