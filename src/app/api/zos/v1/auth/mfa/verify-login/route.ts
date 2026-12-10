import { NextRequest } from 'next/server';
import { getZosSession, jsonError, jsonOk, zosAudit } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { checkSharedRateLimit } from '@/lib/zos/rate-limit';
import { decryptSecret, verifyTotp } from '@/lib/zos/mfa';
import { consumeRecoveryCode } from '@/lib/zos/mfa-recovery';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getZosSession(req);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const ip = getClientIp(req.headers);
  const rl = await checkSharedRateLimit(`zos-mfa-login:${session.user.id}:${ip}`, 10, 10 * 60 * 1000, { failClosed: true });
  if (!rl.allowed) return jsonError('RATE_LIMITED', 'Too many verification attempts. Try again later.', 429);

  const body = await req.json().catch(() => null) as { code?: unknown; recoveryCode?: unknown } | null;
  const code = String(body?.code ?? '').trim();
  const recoveryCode = String(body?.recoveryCode ?? '').trim();
  if (!code && !recoveryCode) return jsonError('VALIDATION_ERROR', 'A verification code or recovery code is required.', 400);
  if (code && !/^\d{6}$/.test(code)) return jsonError('VALIDATION_ERROR', 'A 6-digit verification code is required.', 400);

  const row = (await zosQuery<{ mfa_secret_encrypted: string | null }>(
    `SELECT mfa_secret_encrypted FROM users WHERE id=$1 LIMIT 1`,
    [session.user.id],
  )).rows[0];
  if (!row?.mfa_secret_encrypted) return jsonError('MFA_NOT_ENROLLED', 'MFA is not configured for this account.', 400);

  let valid = false;
  let usedRecovery = false;
  if (code) {
    try { valid = verifyTotp(decryptSecret(row.mfa_secret_encrypted), code); } catch { valid = false; }
  } else {
    usedRecovery = await consumeRecoveryCode(session.user.id, recoveryCode, ip);
    valid = usedRecovery;
  }
  if (!valid) {
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: 'auth.mfa.login_failed', resourceType: 'user', resourceId: String(session.user.id),
      summary: 'Invalid MFA login or recovery code', ip,
    });
    return jsonError('INVALID_CODE', 'The verification code is invalid or has expired.', 401);
  }

  await zosQuery(`UPDATE zos_sessions SET mfa_verified=true, last_mfa_at=now() WHERE id=$1`, [session.sessionId]);
  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'auth.mfa.login_verified', resourceType: 'user', resourceId: String(session.user.id),
    summary: usedRecovery ? 'MFA login verification succeeded with recovery code' : 'MFA login verification succeeded',
    ip,
    metadata: { recoveryCode: usedRecovery },
  });

  return jsonOk({ mfaVerified: true, usedRecoveryCode: usedRecovery });
}
