import { NextRequest } from 'next/server';
import { authenticateUser, createSession, jsonError, jsonOk, zosAudit, ZOS_SESSION_COOKIE } from '@/lib/zos/auth';
import { isPrivilegedRole, normalizeControlRoomRole } from '@/lib/control-room/rbac';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers);
  const rl = checkRateLimit(`zos-login:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) return jsonError('RATE_LIMITED', 'Too many login attempts. Please wait and try again.', 429);

  const body = await req.json().catch(() => null) as { email?: string; password?: string } | null;
  const email = String(body?.email || '').trim().toLowerCase();
  const password = String(body?.password || '');
  if (!email || !password) return jsonError('VALIDATION_ERROR', 'Email and password are required.', 400);

  const result = await authenticateUser(email, password);
  if (!result.ok) {
    await zosAudit({ action: 'auth.login.failed', resourceType: 'user', resourceId: email, summary: result.reason, ip, metadata: { email } });
    return jsonError('INVALID_CREDENTIALS', result.reason, 401);
  }

  const role = normalizeControlRoomRole(result.user.role);
  if (!role) return jsonError('FORBIDDEN', 'No ZOS role assigned.', 403);

  // MFA: if enabled for privileged role, create session but mark mfa unverified and require verification flow.
  const mfaRequired = Boolean(result.user.mfa_enabled) && isPrivilegedRole(result.user.role);
  const { token, expiresAt } = await createSession(result.user.id, req, !mfaRequired);

  await zosAudit({ actor: { id: result.user.id, email: result.user.email, role }, action: 'auth.login.success', resourceType: 'user', resourceId: String(result.user.id), summary: 'ZOS login succeeded', ip, metadata: { mfaRequired } });

  const res = jsonOk({ user: { id: result.user.id, email: result.user.email, fullName: result.user.full_name, role }, mfaRequired });
  res.cookies.set(ZOS_SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: expiresAt });
  return res;
}
