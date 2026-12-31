import { zosQuery } from '../database/db';
import { collectInfrastructureStatus } from '../infrastructure';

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
      key: 'database',
      name: 'PostgreSQL',
      category: 'database',
      configured: true,
      status: 'healthy',
      detail: 'Connected and responsive',
      latencyMs: latency,
    });
  } catch (err) {
    items.push({
      key: 'database',
      name: 'PostgreSQL',
      category: 'database',
      configured: true,
      status: 'unavailable',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }

  try {
    const snapshot = await collectInfrastructureStatus();
    for (const check of snapshot.checks) {
      items.push({
        key: check.name,
        name: check.name,
        category: 'infrastructure',
        configured: check.status === 'healthy',
        status: check.status,
        detail: check.detail,
        latencyMs: check.latencyMs,
      });
    }
  } catch (err) {
    items.push({
      key: 'infrastructure',
      name: 'Infrastructure',
      category: 'infrastructure',
      configured: false,
      status: 'unavailable',
      detail: err instanceof Error ? err.message : 'Unknown error',
    });
  }

  return {
    checkedAt: new Date().toISOString(),
    items,
  };
}
