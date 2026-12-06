import { NextRequest } from 'next/server';
import { jsonOk, requireZosPermission } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = await requireZosPermission(req, 'security.read');
  if (s instanceof Response) return s;
  const r = await zosQuery<Record<string, unknown>>(
    `SELECT s.id, s.user_id, u.email, u.full_name, u.role, s.created_at, s.last_seen_at, s.expires_at,
            (s.revoked_at IS NOT NULL) AS revoked, s.mfa_verified, s.ip, s.user_agent
     FROM zos_sessions s JOIN users u ON u.id=s.user_id
     ORDER BY s.last_seen_at DESC NULLS LAST LIMIT 200`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }));
  return jsonOk({ items: r.rows, currentSessionId: s.sessionId });
}
