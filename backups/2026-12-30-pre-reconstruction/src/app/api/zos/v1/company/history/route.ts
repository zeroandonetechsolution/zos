import { NextRequest } from 'next/server';
import { jsonOk, requireZosPermission } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.read');
  if (session instanceof Response) return session;
  const url = new URL(req.url);
  const type = (url.searchParams.get('type') || '').trim();
  const id = (url.searchParams.get('id') || '').trim();
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit') ?? '50')));
  const where: string[] = [`resource_type IN ('department','org_assignment','company_document','announcement')`];
  const vals: unknown[] = [];
  if (type) { vals.push(type); where.push(`resource_type = $${vals.length}`); }
  if (id) { vals.push(id); where.push(`resource_id = $${vals.length}`); }
  vals.push(limit);
  const r = await zosQuery<Record<string, unknown>>(
    `SELECT id, action, resource_type, resource_id, actor_email, actor_role, summary, created_at, metadata
     FROM zos_audit_log WHERE ${where.join(' AND ')} ORDER BY created_at DESC LIMIT $${vals.length}`,
    vals,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }));
  return jsonOk({ items: r.rows });
}
