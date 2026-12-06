import { NextRequest } from 'next/server';
import { getZosSession, jsonError, jsonOk, zosAudit } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';
import { decryptSecret, verifyTotp } from '@/lib/zos/mfa';

export const dynamic = 'force-dynamic';

/**
 * Completes the login MFA challenge for an already-authenticated but
 * unverified native session. The session cookie is only issued after the
 * password check, and this endpoint upgrades it once a valid TOTP is supplied.
 */
export async function POST(req: NextRequest) {
  const session = await getZosSession();
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  if (!session.requiresMfa) return jsonOk({ verified: true, alreadyVerified: true });

  const ip = getClientIp(req.headers);
  const rl = checkRateLimit(`zos-mfa-login:${session.user.id}:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) return jsonError('RATE_LIMITED', 'Too many verification attempts. Try again later.', 429);

  const body = await req.json().catch(() => null) as { code?: unknown } | null;
  const code = String(body?.code ?? '').trim();
  if (!/^\d{6}$/.test(code)) return jsonError('VALIDATION_ERROR', 'A 6-digit verification code is required.', 400);

  const row = (await zosQuery<{ mfa_secret_encrypted: string | null }>(
    `SELECT mfa_secret_encrypted FROM users WHERE id=$1 LIMIT 1`,
    [session.user.id],
  )).rows[0];
  if (!row?.mfa_secret_encrypted) return jsonError('MFA_NOT_ENROLLED', 'MFA is not configured for this account.', 400);

  let valid = false;
  try {
    valid = verifyTotp(decryptSecret(row.mfa_secret_encrypted), code);
  } catch {
    valid = false;
  }
  if (!valid) {
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: 'auth.mfa.login_failed', resourceType: 'user', resourceId: String(session.user.id),
      summary: 'Invalid TOTP code during sign-in', ip,
    });
    return jsonError('INVALID_CODE', 'The verification code is invalid or has expired.', 401);
  }

  await zosQuery(`UPDATE zos_sessions SET mfa_verified=true, last_seen_at=now() WHERE id=$1`, [session.sessionId]);
  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'auth.mfa.login_verified', resourceType: 'user', resourceId: String(session.user.id),
    summary: 'MFA challenge completed at sign-in', ip,
  });
  return jsonOk({ verified: true });
}
