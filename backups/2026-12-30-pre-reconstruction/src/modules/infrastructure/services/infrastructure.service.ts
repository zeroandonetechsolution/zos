import os from 'node:os';
import { zosQuery } from '../../../lib/zos/db';

export interface CheckResult {
  name: string;
  status: 'healthy' | 'degraded' | 'unavailable' | 'not_configured';
  detail: string;
  latencyMs?: number;
}

export interface InfrastructureSnapshot {
  checkedAt: string;
  checks: CheckResult[];
  database: {
    version: string | null;
    sizePretty: string | null;
    tableCount: number | null;
    activeConnections: number | null;
  };
  runtime: {
    node: string;
    platform: string;
    environment: string;
    uptimeSeconds: number;
    memoryMb: number;
    hostname: string;
  };
  storage: {
    driver: string;
    endpointHost: string | null;
    bucket: string | null;
  };
}

function safeHost(endpoint: string | null): string | null {
  if (!endpoint) return null;
  try {
    return new URL(endpoint).host;
  } catch {
    return null;
  }
}

export async function checkStorage(): Promise<CheckResult & { bucket: string | null; endpoint: string | null }> {
  const driver = (process.env.STORAGE_DRIVER ?? 'local').toLowerCase();
  const endpoint = process.env.S3_ENDPOINT?.trim() || null;
  const bucket = process.env.S3_BUCKET?.trim() || null;
  if (driver !== 's3' || !endpoint) {
    return { name: 'Object storage', status: 'not_configured', detail: `Driver: ${driver}. Object storage health probe not configured.`, bucket, endpoint };
  }
  const url = `${endpoint.replace(/\/$/, '')}/minio/health/live`;
  const start = Date.now();
  try {
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(2500) });
    const latencyMs = Date.now() - start;
    return {
      name: 'Object storage',
      status: res.ok ? 'healthy' : 'degraded',
      detail: `MinIO health endpoint responded ${res.status} in ${latencyMs}ms.`,
      latencyMs,
      bucket,
      endpoint,
    };
  } catch {
    return {
      name: 'Object storage',
      status: 'unavailable',
      detail: `Could not reach the configured storage endpoint within 2.5s.`,
      bucket,
      endpoint,
    };
  }
}

export async function collectInfrastructureStatus(): Promise<InfrastructureSnapshot> {
  const checks: CheckResult[] = [];
  const dbStart = Date.now();
  let database: InfrastructureSnapshot['database'] = {
    version: null,
    sizePretty: null,
    tableCount: null,
    activeConnections: null,
  };

  try {
    const version = await zosQuery<{ version: string }>('SELECT version() AS version');
    const dbLatency = Date.now() - dbStart;
    const meta = await zosQuery<{ size: string; tables: number; connections: number }>(
      `SELECT pg_size_pretty(pg_database_size(current_database())) AS size,
              (SELECT COUNT(*)::int FROM information_schema.tables WHERE table_schema='public') AS tables,
              (SELECT COUNT(*)::int FROM pg_stat_activity WHERE datname=current_database()) AS connections`,
    );
    const row = meta.rows[0];
    database = {
      version: version.rows[0]?.version ? String(version.rows[0].version).split(' ').slice(0, 2).join(' ') : null,
      sizePretty: row?.size ? String(row.size) : null,
      tableCount: row?.tables != null ? Number(row.tables) : null,
      activeConnections: row?.connections != null ? Number(row.connections) : null,
    };
    checks.push({
      name: 'PostgreSQL',
      status: dbLatency < 250 ? 'healthy' : 'degraded',
      detail: `Query round-trip ${dbLatency}ms. Database ${database.sizePretty ?? 'size unknown'}, ${database.tableCount ?? '?'} public tables, ${database.activeConnections ?? '?'} connections.`,
      latencyMs: dbLatency,
    });
  } catch {
    checks.push({ name: 'PostgreSQL', status: 'unavailable', detail: 'Database health query failed.', latencyMs: Date.now() - dbStart });
  }

  const storageCheck = await checkStorage();
  checks.push({ name: storageCheck.name, status: storageCheck.status, detail: storageCheck.detail, latencyMs: storageCheck.latencyMs });

  const mem = process.memoryUsage();
  const snapshot: InfrastructureSnapshot = {
    checkedAt: new Date().toISOString(),
    checks,
    database,
    runtime: {
      node: process.version,
      platform: `${os.type()} ${os.release()}`,
      environment: process.env.NODE_ENV ?? 'development',
      uptimeSeconds: Math.round(process.uptime()),
      memoryMb: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
      hostname: os.hostname(),
    },
    storage: {
      driver: (process.env.STORAGE_DRIVER ?? 'local').toLowerCase(),
      endpointHost: safeHost(storageCheck.endpoint),
      bucket: storageCheck.bucket,
    },
  };

  return snapshot;
}
