import { zosQuery } from '../../../lib/zos/db';

export const RELEASE_STATUSES = ['planned', 'in_progress', 'released', 'retired'] as const;
export const MILESTONE_STATUSES = ['planned', 'in_progress', 'done', 'blocked'] as const;

export const PRODUCT_STAGES = ['discovery','design','development','beta','release','maintenance','archived'] as const;
export const INCIDENT_STATUSES = ['open','investigating','mitigated','resolved','closed'] as const;
export const INCIDENT_SEVERITIES = ['low','medium','high','critical'] as const;

export async function ensureProductTables() {
  // Schema is migration-managed (0001+). Runtime DDL intentionally disabled.
  return;
}

const HEALTH_FIELDS = ['tagline', 'introduction', 'problem_statement', 'vision', 'architecture_summary', 'documentation_summary', 'seo_title', 'seo_description'] as const;

export async function listProducts(opts?: { q?: string; status?: string; workflow?: string; page?: number; limit?: number }) {
  await ensureProductTables();
  const q = (opts?.q ?? '').trim();
  const status = (opts?.status ?? '').trim();
  const workflow = (opts?.workflow ?? '').trim();
  const page = Math.max(1, opts?.page ?? 1);
  const limit = Math.min(100, Math.max(1, opts?.limit ?? 100));
  const offset = (page - 1) * limit;
  const where: string[] = [];
  const vals: unknown[] = [];
  if (q) { vals.push(`%${q.toLowerCase()}%`); where.push(`(LOWER(p.name) LIKE $${vals.length} OR LOWER(p.slug) LIKE $${vals.length} OR LOWER(COALESCE(p.tagline,'')) LIKE $${vals.length} OR LOWER(COALESCE(m.category,'')) LIKE $${vals.length})`); }
  if (status) { vals.push(status); where.push(`p.development_status::text = $${vals.length}`); }
  if (workflow) { vals.push(workflow); where.push(`p.workflow_status::text = $${vals.length}`); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const count = await zosQuery<{ c:number }>(`SELECT COUNT(*)::int AS c FROM products p LEFT JOIN zos_product_meta m ON m.product_id=p.id ${whereSql}`, vals).catch(()=>({rows:[{c:0}]}));
  vals.push(limit); vals.push(offset);
  const products = await zosQuery<Record<string, unknown>>(
    `SELECT p.id, p.name, p.slug, p.tagline, p.category, p.development_status, p.workflow_status, p.featured, p.updated_at,
            ${HEALTH_FIELDS.map((f) => `p.${f}`).join(', ')},
            m.category AS meta_category, m.owner_user_id, ou.full_name AS owner_name, m.manager_user_id, mu.full_name AS manager_name, m.lifecycle_stage
     FROM products p
     LEFT JOIN zos_product_meta m ON m.product_id = p.id
     LEFT JOIN users ou ON ou.id = m.owner_user_id
     LEFT JOIN users mu ON mu.id = m.manager_user_id
     ${whereSql} ORDER BY p.name ASC LIMIT $${vals.length - 1} OFFSET $${vals.length}`,
    vals,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }));
  return { items: products.rows, total: Number(count.rows[0]?.c ?? 0), page, limit };
}

export async function collectProductOperations(opts?: { q?: string; status?: string; workflow?: string; page?: number; limit?: number }) {
  await ensureProductTables();
  const productsRes = await listProducts(opts);

  const releases = await zosQuery<Record<string, unknown>>(
    `SELECT r.*, p.name AS product_name FROM zos_product_releases r JOIN products p ON p.id=r.product_id ORDER BY r.release_date DESC NULLS LAST, r.id DESC LIMIT 300`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }));
  const milestones = await zosQuery<Record<string, unknown>>(
    `SELECT m.*, p.name AS product_name FROM zos_product_milestones m JOIN products p ON p.id=m.product_id ORDER BY m.due_date ASC NULLS LAST, m.id DESC LIMIT 300`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }));

  return {
    total: productsRes.total,
    page: productsRes.page,
    limit: productsRes.limit,
    products: productsRes.items.map((p) => {
      const missing = HEALTH_FIELDS.filter((f) => p[f] == null || String(p[f]).trim() === '');
      return {
        id: Number(p.id),
        name: String(p.name ?? ''),
        slug: String(p.slug ?? ''),
        tagline: p.tagline == null ? null : String(p.tagline),
        category: p.meta_category == null ? (p.category == null ? null : String(p.category)) : String(p.meta_category),
        owner_user_id: p.owner_user_id == null ? null : Number(p.owner_user_id),
        owner_name: p.owner_name == null ? null : String(p.owner_name),
        manager_user_id: p.manager_user_id == null ? null : Number(p.manager_user_id),
        manager_name: p.manager_name == null ? null : String(p.manager_name),
        lifecycle_stage: p.lifecycle_stage == null ? 'development' : String(p.lifecycle_stage),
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

export async function getProductDetail(productId: number) {
  await ensureProductTables();
  const p = await zosQuery<Record<string, unknown>>(`
    SELECT p.id,p.name,p.slug,p.tagline,p.category,p.development_status,p.workflow_status,p.featured,p.updated_at,p.created_at,
           p.introduction,p.problem_statement,p.vision,p.architecture_summary,p.documentation_summary,p.seo_title,p.seo_description,
           m.category AS meta_category,m.owner_user_id,ou.full_name AS owner_name,m.manager_user_id,mu.full_name AS manager_name,m.lifecycle_stage,m.internal_notes
    FROM products p
    LEFT JOIN zos_product_meta m ON m.product_id=p.id
    LEFT JOIN users ou ON ou.id=m.owner_user_id
    LEFT JOIN users mu ON mu.id=m.manager_user_id
    WHERE p.id=$1 LIMIT 1`, [productId]).catch(()=>({rows:[] as Array<Record<string, unknown>>}));
  const row = p.rows[0];
  if (!row) return null;
  const [releases, milestones, incidents, activity] = await Promise.all([
    zosQuery<Record<string, unknown>>(`SELECT * FROM zos_product_releases WHERE product_id=$1 ORDER BY release_date DESC NULLS LAST, id DESC`, [productId]).catch(()=>({rows:[] as Array<Record<string, unknown>>})),
    zosQuery<Record<string, unknown>>(`SELECT * FROM zos_product_milestones WHERE product_id=$1 ORDER BY due_date ASC NULLS LAST, id DESC`, [productId]).catch(()=>({rows:[] as Array<Record<string, unknown>>})),
    zosQuery<Record<string, unknown>>(`SELECT i.*, u.full_name AS owner_name FROM zos_product_incidents i LEFT JOIN users u ON u.id=i.owner_user_id WHERE i.product_id=$1 ORDER BY i.created_at DESC LIMIT 50`, [productId]).catch(()=>({rows:[] as Array<Record<string, unknown>>})),
    zosQuery<Record<string, unknown>>(`SELECT id, action, actor_email, actor_role, summary, created_at FROM zos_audit_log WHERE resource_type IN ('product','product_release','product_milestone','product_incident') AND (resource_id=$1 OR metadata->>'product_id'=$1) ORDER BY created_at DESC LIMIT 30`, [String(productId)]).catch(()=>({rows:[] as Array<Record<string, unknown>>})),
  ]);
  return { product: row, releases: releases.rows, milestones: milestones.rows, incidents: incidents.rows, activity: activity.rows };
}

export async function upsertProductMeta(productId:number, input:Record<string,unknown>, actorId:number) {
  await ensureProductTables();
  const category = input.category == null ? null : String(input.category).trim() || null;
  const owner = input.owner_user_id == null || input.owner_user_id === '' ? null : Number(input.owner_user_id);
  const manager = input.manager_user_id == null || input.manager_user_id === '' ? null : Number(input.manager_user_id);
  const lifecycle = String(input.lifecycle_stage ?? 'development');
  if (!(PRODUCT_STAGES as readonly string[]).includes(lifecycle)) throw new Error('Invalid lifecycle stage.');
  if (owner !== null && (!Number.isInteger(owner) || owner < 1)) throw new Error('Invalid owner.');
  if (manager !== null && (!Number.isInteger(manager) || manager < 1)) throw new Error('Invalid manager.');
  const r = await zosQuery<Record<string, unknown>>(`
    INSERT INTO zos_product_meta (product_id, category, owner_user_id, manager_user_id, lifecycle_stage, internal_notes, updated_by, created_at, updated_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7,now(),now())
    ON CONFLICT (product_id) DO UPDATE SET
      category=EXCLUDED.category, owner_user_id=EXCLUDED.owner_user_id, manager_user_id=EXCLUDED.manager_user_id,
      lifecycle_stage=EXCLUDED.lifecycle_stage, internal_notes=EXCLUDED.internal_notes, updated_by=EXCLUDED.updated_by, updated_at=now()
    RETURNING *`, [productId, category, owner, manager, lifecycle, input.internal_notes == null ? null : String(input.internal_notes), actorId]);
  return r.rows[0];
}

function slugify(input: string): string {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'product';
}

export async function createProduct(input: Record<string, unknown>, actorId?: number) {
  await ensureProductTables();
  const name = String(input.name ?? '').trim();
  if (!name) throw new Error('Product name is required.');
  if (name.length > 160) throw new Error('Product name is too long.');
  const slug = slugify(String(input.slug ?? name));
  const category = input.category == null ? null : String(input.category).trim() || null;
  const development_status = String(input.development_status ?? 'in-development').trim() || 'in-development';
  const workflow_status = String(input.workflow_status ?? 'draft').trim() || 'draft';
  const tagline = input.tagline == null ? null : String(input.tagline).trim() || null;
  const r = await zosQuery<Record<string, unknown>>(
    `INSERT INTO products (name, slug, tagline, category, development_status, workflow_status, featured, author_id, updated_at, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,now(),now())
     RETURNING id, name, slug, tagline, category, development_status, workflow_status, featured, updated_at, created_at`,
    [name, slug, tagline, category, development_status, workflow_status, Boolean(input.featured), actorId ?? null],
  );
  return r.rows[0];
}

export async function updateProductRecord(productId:number, input:Record<string,unknown>, _actorId:number) {
  await ensureProductTables();
  const allowed = ['name','slug','tagline','category','development_status','workflow_status','featured','introduction','problem_statement','vision','architecture_summary','documentation_summary','release_info','seo_title','seo_description'] as const;
  const sets:string[]=[]; const vals:unknown[]=[];
  for (const k of allowed) {
    if (!(k in input)) continue;
    let v = input[k];
    if (typeof v === 'string') v = v.trim();
    if (k === 'slug' && typeof v === 'string') v = slugify(v);
    if (k === 'featured') v = Boolean(v);
    sets.push(`${k}=$${vals.length+1}`); vals.push(v === '' ? null : v);
  }
  if (!sets.length) return null;
  sets.push(`updated_at=now()`);
  vals.push(productId);
  const r = await zosQuery<Record<string, unknown>>(`UPDATE products SET ${sets.join(', ')} WHERE id=$${vals.length} RETURNING id,name,slug,development_status,workflow_status,updated_at`, vals);
  return r.rows[0] ?? null;
}

export async function createProductIncident(input:Record<string,unknown>, actorId:number) {
  await ensureProductTables();
  const productId = Number(input.product_id);
  const title = String(input.title ?? '').trim();
  if (!Number.isInteger(productId) || productId < 1) throw new Error('product_id is required.');
  if (!title) throw new Error('Incident title is required.');
  const severity = String(input.severity ?? 'medium');
  const status = String(input.status ?? 'open');
  if (!(INCIDENT_SEVERITIES as readonly string[]).includes(severity)) throw new Error('Invalid incident severity.');
  if (!(INCIDENT_STATUSES as readonly string[]).includes(status)) throw new Error('Invalid incident status.');
  const owner = input.owner_user_id == null || input.owner_user_id === '' ? null : Number(input.owner_user_id);
  const r = await zosQuery<Record<string, unknown>>(`
    INSERT INTO zos_product_incidents (product_id,title,severity,status,summary,owner_user_id,created_by,updated_by,created_at,updated_at)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$7,now(),now()) RETURNING *`,
    [productId, title, severity, status, input.summary == null ? null : String(input.summary), owner, actorId]);
  return r.rows[0];
}

export async function updateProductIncident(id:number, input:Record<string,unknown>, actorId:number) {
  await ensureProductTables();
  const allowed = ['title','severity','status','summary','owner_user_id','resolved_at'] as const;
  const sets:string[]=[]; const vals:unknown[]=[];
  for (const k of allowed) {
    if (!(k in input)) continue;
    let v = input[k];
    if (k==='severity' && !(INCIDENT_SEVERITIES as readonly string[]).includes(String(v))) throw new Error('Invalid incident severity.');
    if (k==='status' && !(INCIDENT_STATUSES as readonly string[]).includes(String(v))) throw new Error('Invalid incident status.');
    if (k==='owner_user_id' && (v==='' || v===null)) v=null;
    sets.push(`${k}=$${vals.length+1}`); vals.push(v);
  }
  if (!sets.length) return null;
  if (String(input.status) === 'resolved' || String(input.status) === 'closed') { sets.push(`resolved_at=COALESCE(resolved_at, now())`); }
  sets.push(`updated_by=$${vals.length+1}`); vals.push(actorId);
  vals.push(id);
  const r = await zosQuery<Record<string, unknown>>(`UPDATE zos_product_incidents SET ${sets.join(', ')}, updated_at=now() WHERE id=$${vals.length} RETURNING *`, vals);
  return r.rows[0] ?? null;
}

export async function deleteProductIncident(id:number) {
  await ensureProductTables();
  const r = await zosQuery(`DELETE FROM zos_product_incidents WHERE id=$1 RETURNING id`, [id]);
  return r.rows.length > 0;
}

