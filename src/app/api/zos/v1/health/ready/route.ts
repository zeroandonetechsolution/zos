import { NextRequest } from 'next/server';
import { ok, err } from '@/lib/zos/api';
import { zosQuery } from '@/lib/zos/db';
import { validateZosConfigForRuntime } from '@/lib/zos/config';

export async function GET(_req: NextRequest) {
  const config = validateZosConfigForRuntime();
  if (!config.ok) return err('CONFIG_INVALID', 'Runtime configuration invalid.', 503, { issues: config.errors });

  try {
    await zosQuery('SELECT 1 as ok');
    return ok({ ready: true, checks: { database: 'ok', config: 'ok' } });
  } catch {
    return err('NOT_READY', 'Database not ready.', 503, { checks: { database: 'error', config: 'ok' } });
  }
}
