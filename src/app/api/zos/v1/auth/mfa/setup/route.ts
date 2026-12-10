import { NextRequest } from 'next/server';
import { getZosSession, jsonError, jsonOk, zosAudit } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { encryptSecret, generateTotpSecret, otpauthUrl } from '@/lib/zos/mfa';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await getZosSession(req);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const current = await zosQuery<{ mfa_enabled: boolean }>(
    `SELECT COALESCE(mfa_enabled,false) AS mfa_enabled FROM users WHERE id=$1 LIMIT 1`,
    [session.user.id],
  );
  if (current.rows[0]?.mfa_enabled) {
    return jsonError('MFA_ALREADY_ENABLED', 'MFA is already enabled. Disable it first to re-enroll.', 409);
  }

  let secret: string;
  let encrypted: string;
  try {
    secret = generateTotpSecret();
    encrypted = encryptSecret(secret);
  } catch {
    return jsonError('MFA_NOT_CONFIGURED', 'MFA encryption is not configured on this server.', 500);
  }

  await zosQuery(`UPDATE users SET mfa_secret_encrypted=$1, mfa_enabled=false, updated_at=now() WHERE id=$2`, [encrypted, session.user.id]);
  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: 'auth.mfa.setup_started', resourceType: 'user', resourceId: String(session.user.id),
    summary: 'Started TOTP MFA enrollment', ip: getClientIp(req.headers),
  });

  return jsonOk({
    secret,
    otpauthUrl: otpauthUrl(session.user.email, secret),
    account: session.user.email,
    issuer: 'ZOS Studio',
  });
}
