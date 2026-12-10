import { NextRequest } from 'next/server';
import { jsonError, requireZosPermission } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';

export const dynamic = 'force-dynamic';

function csvCell(value: unknown): string {
  if (value == null) return '';
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  return [headers.map(csvCell).join(','), ...rows.map((row) => row.map(csvCell).join(','))].join('\n');
}

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'dashboard.read');
  if (session instanceof Response) return session;

  const report = (new URL(req.url).searchParams.get('report') || 'content').toLowerCase();
  let csv = '';
  let filename = 'zos-report.csv';

  if (report === 'content') {
    const siteContent = (await import('@/content/site-content.json')).default as Record<string, unknown>;
    const collections = ['pages', 'products', 'technologies', 'research', 'articles', 'news', 'careers'] as const;
    const rows: unknown[][] = [];
    for (const collection of collections) {
      const items = Array.isArray(siteContent[collection]) ? (siteContent[collection] as Array<Record<string, unknown>>) : [];
      const counts = new Map<string, number>();
      for (const item of items) {
        const status = String(item.workflow_status ?? 'published');
        counts.set(status, (counts.get(status) ?? 0) + 1);
      }
      for (const [status, count] of [...counts.entries()].sort((a,b) => a[0].localeCompare(b[0]))) {
        rows.push([collection, status, count]);
      }
    }
    csv = toCsv(['collection', 'workflow_status', 'count'], rows);
    filename = 'zos-content-inventory.csv';
  } else if (report === 'enquiries') {
    const r = await zosQuery<Record<string, unknown>>(
      `SELECT id, created_at, enquiry_type::text AS type, status::text AS status, subject, organization FROM enquiries ORDER BY created_at DESC LIMIT 5000`,
    );
    csv = toCsv(['id', 'created_at', 'type', 'status', 'subject', 'organization'], r.rows.map((row) => [row.id, row.created_at, row.type, row.status, row.subject, row.organization]));
    filename = 'zos-enquiries.csv';
  } else if (report === 'audit') {
    const auditSession = await requireZosPermission(req, 'audit.read');
    if (auditSession instanceof Response) return auditSession;
    const r = await zosQuery<Record<string, unknown>>(
      `SELECT id, created_at, actor_email, actor_role, action, resource_type, resource_id, summary, ip FROM zos_audit_log ORDER BY created_at DESC LIMIT 5000`,
    );
    csv = toCsv(
      ['id', 'created_at', 'actor_email', 'actor_role', 'action', 'resource_type', 'resource_id', 'summary', 'ip'],
      r.rows.map((row) => [row.id, row.created_at, row.actor_email, row.actor_role, row.action, row.resource_type, row.resource_id, row.summary, row.ip]),
    );
    filename = 'zos-audit-trail.csv';
  } else {
    return jsonError('VALIDATION_ERROR', 'Unknown report type.', 400);
  }

  return new Response(csv, {
    status: 200,
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${filename}"`,
      'cache-control': 'no-store',
    },
  });
}
