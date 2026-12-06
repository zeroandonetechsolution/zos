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
    const r = await zosQuery<Record<string, unknown>>(
      `SELECT 'pages' AS collection, workflow_status::text AS status, COUNT(*)::int AS count FROM pages GROUP BY status
       UNION ALL SELECT 'products', workflow_status::text, COUNT(*)::int FROM products GROUP BY 2
       UNION ALL SELECT 'technologies', workflow_status::text, COUNT(*)::int FROM technologies GROUP BY 2
       UNION ALL SELECT 'research', workflow_status::text, COUNT(*)::int FROM research GROUP BY 2
       UNION ALL SELECT 'articles', workflow_status::text, COUNT(*)::int FROM articles GROUP BY 2
       UNION ALL SELECT 'news', workflow_status::text, COUNT(*)::int FROM news GROUP BY 2
       UNION ALL SELECT 'careers', workflow_status::text, COUNT(*)::int FROM careers GROUP BY 2
       ORDER BY collection, status`,
    );
    csv = toCsv(['collection', 'workflow_status', 'count'], r.rows.map((row) => [row.collection, row.status, row.count]));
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
