import { zosQuery } from './db';

export const RELEASE_STATUSES = ['planned', 'in_progress', 'released', 'retired'] as const;
export const MILESTONE_STATUSES = ['planned', 'in_progress', 'done', 'blocked'] as const;

let ready = false;
export async function ensureProductTables() {
  if (ready) return;
  await zosQuery(`
    CREATE TABLE IF NOT EXISTS zos_product_releases (
      id bigserial PRIMARY KEY,
      product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      version text NOT NULL,
      name text,
      status text NOT NULL DEFAULT 'planned',
      release_date date,
      notes text,
      created_by integer REFERENCES users(id) ON DELETE SET NULL,
      updated_by integer REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS zos_product_releases_product_idx ON zos_product_releases(product_id, release_date DESC);
    CREATE TABLE IF NOT EXISTS zos_product_milestones (
      id bigserial PRIMARY KEY,
      product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      title text NOT NULL,
      status text NOT NULL DEFAULT 'planned',
      due_date date,
      notes text,
      created_by integer REFERENCES users(id) ON DELETE SET NULL,
      updated_by integer REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS zos_product_milestones_product_idx ON zos_product_milestones(product_id, due_date ASC);
  `);
  ready = true;
}

const HEALTH_FIELDS = ['tagline', 'introduction', 'problem_statement', 'vision', 'architecture_summary', 'documentation_summary', 'seo_title', 'seo_description'] as const;

export async function collectProductOperations() {
  await ensureProductTables();
  const products = await zosQuery<Record<string, unknown>>(
    `SELECT id, name, slug, development_status, workflow_status, featured, updated_at,
            ${HEALTH_FIELDS.map((f) => `${f}`).join(', ')}
     FROM products ORDER BY name ASC LIMIT 200`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }));

  const releases = await zosQuery<Record<string, unknown>>(
    `SELECT r.*, p.name AS product_name FROM zos_product_releases r JOIN products p ON p.id=r.product_id ORDER BY r.release_date DESC NULLS LAST, r.id DESC LIMIT 300`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }));
  const milestones = await zosQuery<Record<string, unknown>>(
    `SELECT m.*, p.name AS product_name FROM zos_product_milestones m JOIN products p ON p.id=m.product_id ORDER BY m.due_date ASC NULLS LAST, m.id DESC LIMIT 300`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }));

  return {
    products: products.rows.map((p) => {
      const missing = HEALTH_FIELDS.filter((f) => p[f] == null || String(p[f]).trim() === '');
      return {
        id: Number(p.id),
        name: String(p.name ?? ''),
        slug: String(p.slug ?? ''),
        development_status: String(p.development_status ?? ''),
        workflow_status: String(p.workflow_status ?? ''),
        featured: Boolean(p.featured),
        updated_at: p.updated_at == null ? null : new Date(String(p.updated_at)).toISOString(),
        health: {
          score: Math.round(((HEALTH_FIELDS.length - missing.length) / HEALTH_FIELDS.length) * 100),
          missing: missing.map(String),
        },
      };
    }),
    releases: releases.rows.map((r): Record<string, unknown> => ({
      ...r,
      id: Number(r.id),
      product_id: Number(r.product_id),
      release_date: r.release_date == null ? null : String(r.release_date).slice(0, 10),
      updated_at: r.updated_at == null ? null : new Date(String(r.updated_at)).toISOString(),
    })),
    milestones: milestones.rows.map((m): Record<string, unknown> => ({
      ...m,
      id: Number(m.id),
      product_id: Number(m.product_id),
      due_date: m.due_date == null ? null : String(m.due_date).slice(0, 10),
      updated_at: m.updated_at == null ? null : new Date(String(m.updated_at)).toISOString(),
    })),
  };
}

function assertStatus(status: string, allowed: readonly string[], label: string) {
  if (!allowed.includes(status)) throw new Error(`Invalid ${label} status.`);
}

export async function createProductRelease(input: Record<string, unknown>, actorId?: number) {
  await ensureProductTables();
  const version = String(input.version ?? '').trim();
  if (!version) throw new Error('Release version is required.');
  const status = String(input.status ?? 'planned');
  assertStatus(status, RELEASE_STATUSES, 'release');
  const r = await zosQuery<Record<string, unknown>>(
    `INSERT INTO zos_product_releases (product_id,version,name,status,release_date,notes,created_by,updated_by,updated_at,created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$7,now(),now()) RETURNING *`,
    [Number(input.product_id), version, input.name ?? null, status, input.release_date || null, input.notes ?? null, actorId ?? null],
  );
  return r.rows[0];
}

export async function updateProductRelease(id: number, input: Record<string, unknown>, actorId?: number) {
  await ensureProductTables();
  const allowed = ['version', 'name', 'status', 'release_date', 'notes'];
  const sets: string[] = [];
  const params: unknown[] = [];
  for (const column of allowed) {
    if (!(column in input)) continue;
    if (column === 'status') assertStatus(String(input.status), RELEASE_STATUSES, 'release');
    params.push(input[column] === '' ? null : input[column]);
    sets.push(`${column}=$${params.length}`);
  }
  if (!sets.length) return null;
  params.push(actorId ?? null); sets.push(`updated_by=$${params.length}`);
  params.push(id);
  const r = await zosQuery<Record<string, unknown>>(
    `UPDATE zos_product_releases SET ${sets.join(', ')}, updated_at=now() WHERE id=$${params.length} RETURNING *`,
    params,
  );
  return r.rows[0] ?? null;
}

export async function createProductMilestone(input: Record<string, unknown>, actorId?: number) {
  await ensureProductTables();
  const title = String(input.title ?? '').trim();
  if (!title) throw new Error('Milestone title is required.');
  const status = String(input.status ?? 'planned');
  assertStatus(status, MILESTONE_STATUSES, 'milestone');
  const r = await zosQuery<Record<string, unknown>>(
    `INSERT INTO zos_product_milestones (product_id,title,status,due_date,notes,created_by,updated_by,updated_at,created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$6,now(),now()) RETURNING *`,
    [Number(input.product_id), title, status, input.due_date || null, input.notes ?? null, actorId ?? null],
  );
  return r.rows[0];
}

export async function updateProductMilestone(id: number, input: Record<string, unknown>, actorId?: number) {
  await ensureProductTables();
  const allowed = ['title', 'status', 'due_date', 'notes'];
  const sets: string[] = [];
  const params: unknown[] = [];
  for (const column of allowed) {
    if (!(column in input)) continue;
    if (column === 'status') assertStatus(String(input.status), MILESTONE_STATUSES, 'milestone');
    params.push(input[column] === '' ? null : input[column]);
    sets.push(`${column}=$${params.length}`);
  }
  if (!sets.length) return null;
  params.push(actorId ?? null); sets.push(`updated_by=$${params.length}`);
  params.push(id);
  const r = await zosQuery<Record<string, unknown>>(
    `UPDATE zos_product_milestones SET ${sets.join(', ')}, updated_at=now() WHERE id=$${params.length} RETURNING *`,
    params,
  );
  return r.rows[0] ?? null;
}

export async function deleteProductOperation(entity: 'release' | 'milestone', id: number) {
  await ensureProductTables();
  const table = entity === 'release' ? 'zos_product_releases' : 'zos_product_milestones';
  const r = await zosQuery(`DELETE FROM ${table} WHERE id=$1 RETURNING id`, [id]);
  return r.rows.length > 0;
}
