import { zosQuery } from './db';
import { checkStorage } from './infrastructure';

export interface IntegrationCheck {
  key: string;
  name: string;
  category: string;
  configured: boolean;
  status: 'healthy' | 'degraded' | 'unavailable' | 'not_configured';
  detail: string;
  latencyMs?: number;
}

export async function collectIntegrations(): Promise<{ checkedAt: string; items: IntegrationCheck[] }> {
  const items: IntegrationCheck[] = [];

  const dbStart = Date.now();
  try {
    await zosQuery('SELECT 1');
    const latency = Date.now() - dbStart;
    items.push({
      key: 'postgres',
      name: 'PostgreSQL data layer',
      category: 'Data',
      configured: true,
      status: latency < 250 ? 'healthy' : 'degraded',
      detail: `Native ZOS content, identity and audit tables reached in ${latency}ms.`,
      latencyMs: latency,
    });
  } catch {
    items.push({ key: 'postgres', name: 'PostgreSQL data layer', category: 'Data', configured: true, status: 'unavailable', detail: 'Database query failed.', latencyMs: Date.now() - dbStart });
  }

  const storage = await checkStorage();
  items.push({
    key: 'object-storage',
    name: 'Object storage (S3/MinIO)',
    category: 'Media',
    configured: storage.status !== 'not_configured',
    status: storage.status,
    detail: storage.detail,
    latencyMs: storage.latencyMs,
  });

  const analyticsId = (await zosQuery<{ analytics_umami_id: string | null }>(
    `SELECT analytics_umami_id FROM site_settings WHERE key='default' LIMIT 1`,
  ).catch(() => ({ rows: [] as Array<{ analytics_umami_id: string | null }> }))).rows[0]?.analytics_umami_id
    ?? process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
    ?? null;
  items.push({
    key: 'analytics',
    name: 'Umami analytics',
    category: 'Observability',
    configured: Boolean(analyticsId),
    status: analyticsId ? 'healthy' : 'not_configured',
    detail: analyticsId ? 'Analytics website identifier is configured for the public site.' : 'No analytics website identifier configured.',
  });

  const smtpConfigured = Boolean(process.env.SMTP_HOST || process.env.EMAIL_SERVER);
  items.push({
    key: 'email',
    name: 'Transactional email',
    category: 'Communication',
    configured: smtpConfigured,
    status: smtpConfigured ? 'healthy' : 'not_configured',
    detail: smtpConfigured ? 'Mail transport configuration detected.' : 'No mail transport configured. Enquiries are stored in ZOS.',
  });

  try {
    const counts = await zosQuery<{ pages: number; products: number; news: number }>(
      `SELECT (SELECT COUNT(*)::int FROM pages) AS pages,
              (SELECT COUNT(*)::int FROM products) AS products,
              (SELECT COUNT(*)::int FROM news) AS news`,
    );
    const row = counts.rows[0];
    items.push({
      key: 'public-content',
      name: 'Public content delivery',
      category: 'Website',
      configured: true,
      status: (row?.pages ?? 0) > 0 ? 'healthy' : 'degraded',
      detail: `${row?.pages ?? 0} pages, ${row?.products ?? 0} products and ${row?.news ?? 0} news items available to the public site from ZOS.`,
    });
  } catch {
    items.push({ key: 'public-content', name: 'Public content delivery', category: 'Website', configured: true, status: 'unavailable', detail: 'Could not read public content tables.' });
  }

  try {
    const sessions = await zosQuery<{ active: number }>(
      `SELECT COUNT(*)::int AS active FROM zos_sessions WHERE revoked_at IS NULL AND expires_at > now()`,
    );
    items.push({
      key: 'sessions',
      name: 'Identity sessions',
      category: 'Security',
      configured: true,
      status: 'healthy',
      detail: `${sessions.rows[0]?.active ?? 0} active native ZOS session(s).`,
    });
  } catch {
    items.push({ key: 'sessions', name: 'Identity sessions', category: 'Security', configured: true, status: 'unavailable', detail: 'Session store could not be queried.' });
  }

  return { checkedAt: new Date().toISOString(), items };
}
