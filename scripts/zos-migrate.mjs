#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import pg from 'pg';

const { Pool } = pg;

const LOCAL_DB_HOSTS = new Set(['localhost','127.0.0.1','::1','0.0.0.0','postgres','zeroone_postgres','host.docker.internal']);
const DATABASE_URL = process.env.DATABASE_URI || 'postgresql://zeroone:zeroone_dev_password@127.0.0.1:5432/zeroone_platform';
let hostname;
try { hostname = new URL(DATABASE_URL).hostname; } catch { throw new Error('Invalid DATABASE_URI'); }
if (!LOCAL_DB_HOSTS.has(hostname) && process.env.ZOS_ALLOW_REMOTE_DB !== '1') {
  throw new Error(`Refusing to migrate non-local DB host "${hostname}". Set ZOS_ALLOW_REMOTE_DB=1 only with explicit authorization.`);
}

const migrationsDir = path.resolve(process.cwd(), 'migrations');
const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();
const pool = new Pool({ connectionString: DATABASE_URL, max: 2 });

async function ensureTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS zos_migrations (
      id bigserial PRIMARY KEY,
      filename text NOT NULL UNIQUE,
      checksum text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);
}

function sha256(s) { return crypto.createHash('sha256').update(s).digest('hex'); }

async function main() {
  const client = await pool.connect();
  try {
    await ensureTable(client);
    const applied = await client.query('SELECT filename, checksum FROM zos_migrations ORDER BY filename');
    const byName = new Map(applied.rows.map(r => [r.filename, r.checksum]));
    let count = 0;
    for (const file of files) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      const checksum = sha256(sql);
      const existing = byName.get(file);
      if (existing) {
        if (existing !== checksum) throw new Error(`Checksum mismatch for applied migration ${file}`);
        console.log(`skip ${file}`);
        continue;
      }
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO zos_migrations (filename, checksum) VALUES ($1,$2)', [file, checksum]);
        await client.query('COMMIT');
        console.log(`applied ${file}`);
        count++;
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      }
    }
    console.log(`done. applied=${count} total=${files.length}`);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => { console.error(e.message || e); process.exit(1); });
