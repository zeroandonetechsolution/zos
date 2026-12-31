import { NextRequest } from 'next/server';
import { jsonOk, requireZosPermission } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const s = await requireZosPermission(req, 'audit.read');
  if (s instanceof Response) return s;

  const url = new URL(req.url);
  const q = (url.searchParams.get('q') || '').trim().slice(0, 120);
  const action = (url.searchParams.get('action') || '').trim().slice(0, 80);
  const actor = (url.searchParams.get('actor') || '').trim().slice(0, 160);
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || 100), 1), 500);

  const where: string[] = [];
  const params: unknown[] = [];
  if (q) {
    params.push(`%${q}%`);
    where.push(`(summary ILIKE $${params.length} OR action ILIKE $${params.length} OR resource_type ILIKE $${params.length})`);
  }
  if (action) {
    params.push(`${action}%`);
    where.push(`action ILIKE $${params.length}`);
  }
  if (actor) {
    params.push(`%${actor}%`);
    where.push(`(actor_email ILIKE $${params.length} OR actor_role ILIKE $${params.length})`);
  }
  params.push(limit);

  const r = await zosQuery<Record<string, unknown>>(
    `SELECT id, created_at, actor_email, actor_role, action, resource_type, resource_id, summary, request_id, ip, metadata
     FROM zos_audit_log ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY created_at DESC LIMIT $${params.length}`,
    params,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }));
  return jsonOk({ items: r.rows });
}
