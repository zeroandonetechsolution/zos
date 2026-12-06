import { Pool, type QueryResultRow } from 'pg';

declare global {
  var __zosPool: Pool | undefined;
}

/**
 * Hosts that are unambiguously local development targets. Anything else is
 * treated as remote and refused unless the operator explicitly opts in with
 * ZOS_ALLOW_REMOTE_DB=1.
 *
 * This is a safety rail: several tasks in this project are only authorised
 * against the local development database, and `next build` loads
 * `.env.production` by default. Without this guard a build could silently read
 * or write a production database.
 */
const LOCAL_DB_HOSTS = new Set([
  'localhost',
  '127.0.0.1',
  '::1',
  '0.0.0.0',
  'postgres',
  'zeroone_postgres',
  'host.docker.internal',
]);

const DEFAULT_DATABASE_URL =
  'postgresql://zeroone:zeroone_dev_password@127.0.0.1:5432/zeroone_platform';

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URI || DEFAULT_DATABASE_URL;

  let hostname: string;
  try {
    hostname = new URL(url).hostname;
  } catch {
    throw new Error('ZOS database configuration is invalid: DATABASE_URI could not be parsed.');
  }

  if (!LOCAL_DB_HOSTS.has(hostname) && process.env.ZOS_ALLOW_REMOTE_DB !== '1') {
    throw new Error(
      `ZOS refused to connect to non-local database host "${hostname}". ` +
        'This project is only authorised to modify a verified local development database. ' +
        'Set ZOS_ALLOW_REMOTE_DB=1 deliberately when configuring a real deployment.',
    );
  }

  return url;
}

export function getZosPool(): Pool {
  if (!global.__zosPool) {
    global.__zosPool = new Pool({ connectionString: getDatabaseUrl(), max: 5 });
  }
  return global.__zosPool;
}

export async function zosQuery<T extends QueryResultRow = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
) {
  return getZosPool().query<T>(text, params);
}
