import { NextRequest } from 'next/server';
import { getZosSession, jsonError, jsonOk, zosAudit } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { decryptSecret, verifyTotp } from '@/lib/zos/mfa';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getZosSession(req);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const body = await req.json().catch(() => null) as { code?: unknown } | null;
  const code = String(body?.code ?? '').trim();
  if (!/^\d{6}$/.test(code)) return jsonError('VALIDATION_ERROR', 'Enter your current 6-digit code to disable MFA.', 400);

  const row = (await zosQuery<{ mfa_enabled: boolean; mfa_secret_encrypted: string | null }>(
    `SELECT COALESCE(mfa_enabled,false) AS mfa_enabled, mfa_secret_encrypted FROM users WHERE id=$1 LIMIT 1`,
    [session.user.id],
  )).rows[0];
  if (!row?.mfa_enabled || !row.mfa_secret_encrypted) return jsonError('MFA_NOT_ENABLED', 'MFA is not enabled.', 400);

  let valid = false;
  try {
    valid = verifyTotp(decryptSecret(row.mfa_secret_encrypted), code);
  } catch {
    valid = false;
  }
  if (!valid) return jsonError('INVALID_CODE', 'The verification code is invalid or has expired.', 401);

  await zosQuery(`UPDATE users SET mfa_enabled=false, mfa_secret_encrypted=NULL, updated_at=now() WHERE id=$1`, [session.user.id]);
  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'auth.mfa.disabled', resourceType: 'user', resourceId: String(session.user.id),
    summary: 'Disabled TOTP MFA', ip: getClientIp(req.headers),
  });
  return jsonOk({ mfaEnabled: false });
}
