import { NextRequest } from 'next/server';
import { jsonOk, requireZosPermission } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';

export async function GET(req: NextRequest) {
  const s = await requireZosPermission(req, 'infrastructure.read');
  if (s instanceof Response) return s;
  const checks: Record<string, unknown> = { timestamp: new Date().toISOString() };
  try { const r = await zosQuery<Record<string, unknown>>('SELECT 1 as ok'); checks.database = { ok: r.rows[0]?.ok === 1 }; } catch { checks.database = { ok: false, error: 'unavailable' }; }
  try { const r = await zosQuery<Record<string, unknown>>(`SELECT COUNT(*)::int as c FROM zos_sessions WHERE revoked_at IS NULL AND expires_at > now()`); checks.activeSessions = (r.rows[0])?.c ?? 0; } catch { checks.activeSessions = 'unavailable'; }
  try { const r = await zosQuery<Record<string, unknown>>(`SELECT COUNT(*)::int as c FROM users`); checks.users = (r.rows[0])?.c ?? 0; } catch { checks.users = 'unavailable'; }
  checks.app = { ok: true, name: 'ZOS Studio', runtime: 'nextjs' };
  return jsonOk(checks);
}
