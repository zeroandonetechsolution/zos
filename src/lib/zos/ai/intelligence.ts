import { zosQuery } from '../database/db';
import siteContent from '@/content/site-content.json';

export interface IntelligenceSnapshot {
  generatedAt: string;
  content: {
    collection: string;
    total: number;
    published: number;
    draft: number;
    review: number;
    approved: number;
    lastUpdated: string | null;
  }[];
  enquiries: {
    total: number;
    byStatus: Array<{ status: string; count: number }>;
    byType: Array<{ type: string; count: number }>;
  };
  audit: {
    last14Days: Array<{ day: string; count: number }>;
    total: number;
    topActions: Array<{ action: string; count: number }>;
  };
  users: {
    total: number;
    byRole: Array<{ role: string; count: number }>;
    active: number;
    mfaEnabled: number;
  };
}

type ContentKey = 'pages' | 'products' | 'technologies' | 'research' | 'articles' | 'news' | 'careers';
const COLLECTIONS: ContentKey[] = ['pages', 'products', 'technologies', 'research', 'articles', 'news', 'careers'];

function staticContentInventory() {
  const data = siteContent as Record<string, unknown>;
  return COLLECTIONS.map((collection) => {
    const rows = Array.isArray(data[collection]) ? (data[collection] as Array<Record<string, unknown>>) : [];
    const published = rows.filter((r) => String(r.workflow_status ?? 'published') === 'published').length;
    const draft = rows.filter((r) => String(r.workflow_status ?? '') === 'draft').length;
    const review = rows.filter((r) => String(r.workflow_status ?? '') === 'review').length;
    const approved = rows.filter((r) => String(r.workflow_status ?? '') === 'approved').length;
    const lastUpdated = rows.reduce<string | null>((latest, r) => {
      const value = typeof r.updated_at === 'string' ? r.updated_at : null;
      if (!value) return latest;
      if (!latest) return value;
      return new Date(value).getTime() > new Date(latest).getTime() ? value : latest;
    }, null);
    return { collection, total: rows.length, published, draft, review, approved, lastUpdated };
  });
}

export async function collectIntelligence(): Promise<IntelligenceSnapshot> {
  const content = staticContentInventory();

  const enquiryTotals = await zosQuery<{ total: number }>(`SELECT COUNT(*)::int AS total FROM enquiries`).catch(() => null);
  const enquiryByStatus = await zosQuery<Record<string, unknown>>(
    `SELECT status::text AS status, COUNT(*)::int AS count FROM enquiries GROUP BY status ORDER BY count DESC`,
  ).catch(() => null);
  const enquiryByType = await zosQuery<Record<string, unknown>>(
    `SELECT enquiry_type::text AS type, COUNT(*)::int AS count FROM enquiries GROUP BY enquiry_type ORDER BY count DESC`,
  ).catch(() => null);

  const auditDays = await zosQuery<Record<string, unknown>>(
    `SELECT to_char(date_trunc('day', created_at), 'YYYY-MM-DD') AS day, COUNT(*)::int AS count
     FROM zos_audit_log WHERE created_at >= now() - interval '14 days'
     GROUP BY 1 ORDER BY 1 ASC`,
  ).catch(() => null);
  const auditTotal = await zosQuery<{ total: number }>(`SELECT COUNT(*)::int AS total FROM zos_audit_log`).catch(() => null);
  const topActions = await zosQuery<Record<string, unknown>>(
    `SELECT action, COUNT(*)::int AS count FROM zos_audit_log GROUP BY action ORDER BY count DESC LIMIT 8`,
  ).catch(() => null);

  const usersByRole = await zosQuery<Record<string, unknown>>(
    `SELECT role::text AS role, COUNT(*)::int AS count FROM users GROUP BY role ORDER BY count DESC`,
  ).catch(() => null);
  const userTotals = await zosQuery<Record<string, unknown>>(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE account_status='active')::int AS active,
            COUNT(*) FILTER (WHERE COALESCE(mfa_enabled,false))::int AS mfa_enabled
     FROM users`,
  ).catch(() => null);

  return {
    generatedAt: new Date().toISOString(),
    content,
    enquiries: {
      total: Number(enquiryTotals?.rows[0]?.total ?? 0),
      byStatus: (enquiryByStatus?.rows ?? []).map((r) => ({ status: String(r.status ?? ''), count: Number(r.count ?? 0) })),
      byType: (enquiryByType?.rows ?? []).map((r) => ({ type: String(r.type ?? ''), count: Number(r.count ?? 0) })),
    },
    audit: {
      last14Days: (auditDays?.rows ?? []).map((r) => ({ day: String(r.day ?? ''), count: Number(r.count ?? 0) })),
      total: Number(auditTotal?.rows[0]?.total ?? 0),
      topActions: (topActions?.rows ?? []).map((r) => ({ action: String(r.action ?? ''), count: Number(r.count ?? 0) })),
    },
    users: {
      total: Number(userTotals?.rows[0]?.total ?? 0),
      active: Number(userTotals?.rows[0]?.active ?? 0),
      mfaEnabled: Number(userTotals?.rows[0]?.mfa_enabled ?? 0),
      byRole: (usersByRole?.rows ?? []).map((r) => ({ role: String(r.role ?? ''), count: Number(r.count ?? 0) })),
    },
  };
}
