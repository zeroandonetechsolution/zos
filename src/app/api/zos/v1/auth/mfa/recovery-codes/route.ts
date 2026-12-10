import { NextRequest } from 'next/server';
import { getZosSession, jsonError, jsonOk, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { replaceRecoveryCodes, countRemainingRecoveryCodes } from '@/lib/zos/mfa-recovery';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await getZosSession(req);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (session.requiresMfa) return jsonError('MFA_REQUIRED', 'MFA verification required.', 403);
  const remaining = await countRemainingRecoveryCodes(session.user.id);
  return jsonOk({ remaining });
}

export async function POST(req: NextRequest) {
  const session = await getZosSession(req);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  if (session.requiresMfa) return jsonError('MFA_REQUIRED', 'MFA verification required.', 403);
  const codes = await replaceRecoveryCodes(session.user.id);
  await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'auth.mfa.recovery_codes.regenerated', resourceType: 'user', resourceId: String(session.user.id), summary: 'Regenerated MFA recovery codes', ip: getClientIp(req.headers) });
  return jsonOk({ recoveryCodes: codes });
}
