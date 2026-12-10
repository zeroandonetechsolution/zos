import { NextRequest } from 'next/server';
import { getZosSession, jsonError, jsonOk } from '@/lib/zos/auth';

export async function GET(_req: NextRequest) {
  const session = await getZosSession(_req);
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  return jsonOk({ user: session.user, role: session.role, permissions: session.permissions, requiresMfa: session.requiresMfa, sessionId: session.sessionId });
}
