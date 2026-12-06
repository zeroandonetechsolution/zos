import { zosQuery } from './db';

export const DOCUMENT_STATUSES = ['draft', 'review', 'approved', 'archived'] as const;
export const ANNOUNCEMENT_STATUSES = ['draft', 'review', 'published', 'archived'] as const;

let ready = false;
export async function ensureCompanyTables() {
  if (ready) return;
  await zosQuery(`
    CREATE TABLE IF NOT EXISTS zos_company_documents (
      id bigserial PRIMARY KEY,
      title text NOT NULL,
      category text,
      classification text NOT NULL DEFAULT 'internal',
      owner_department text,
      summary text,
      body_markdown text,
      status text NOT NULL DEFAULT 'draft',
      effective_date date,
      created_by integer REFERENCES users(id) ON DELETE SET NULL,
      updated_by integer REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS zos_company_docs_status_idx ON zos_company_documents(status, updated_at DESC);
    CREATE TABLE IF NOT EXISTS zos_company_announcements (
      id bigserial PRIMARY KEY,
      title text NOT NULL,
      body_markdown text,
      audience text NOT NULL DEFAULT 'all',
      status text NOT NULL DEFAULT 'draft',
      publish_at timestamptz,
      created_by integer REFERENCES users(id) ON DELETE SET NULL,
      updated_by integer REFERENCES users(id) ON DELETE SET NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS zos_company_ann_status_idx ON zos_company_announcements(status, publish_at DESC);
  `);
  ready = true;
}

export async function listCompanyDocuments() {
  await ensureCompanyTables();
  const r = await zosQuery<Record<string, unknown>>(
    `SELECT d.*, u.full_name AS created_by_name
     FROM zos_company_documents d LEFT JOIN users u ON u.id=d.created_by
     ORDER BY d.updated_at DESC LIMIT 300`,
  );
  return r.rows;
}

export async function createCompanyDocument(input: Record<string, unknown>, actorId?: number) {
  await ensureCompanyTables();
  const r = await zosQuery<Record<string, unknown>>(
    `INSERT INTO zos_company_documents (title,category,classification,owner_department,summary,body_markdown,status,effective_date,created_by,updated_by,updated_at,created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$9,now(),now()) RETURNING *`,
    [
      input.title,
      input.category ?? null,
      input.classification ?? 'internal',
      input.owner_department ?? null,
      input.summary ?? null,
      input.body_markdown ?? null,
      input.status ?? 'draft',
      input.effective_date ?? null,
      actorId ?? null,
    ],
  );
  return r.rows[0];
}

export async function updateCompanyDocument(id: number, input: Record<string, unknown>, actorId?: number) {
  await ensureCompanyTables();
  const allowed = ['title', 'category', 'classification', 'owner_department', 'summary', 'body_markdown', 'status', 'effective_date'];
  const sets: string[] = [];
  const params: unknown[] = [];
  for (const column of allowed) {
    if (!(column in input)) continue;
    params.push(input[column] === '' ? null : input[column]);
    sets.push(`${column}=$${params.length}`);
  }
  if (!sets.length) return null;
  params.push(actorId ?? null); sets.push(`updated_by=$${params.length}`);
  params.push(id);
  const r = await zosQuery<Record<string, unknown>>(
    `UPDATE zos_company_documents SET ${sets.join(', ')}, updated_at=now() WHERE id=$${params.length} RETURNING *`,
    params,
  );
  return r.rows[0] ?? null;
}

export async function deleteCompanyDocument(id: number) {
  await ensureCompanyTables();
  const r = await zosQuery(`DELETE FROM zos_company_documents WHERE id=$1 RETURNING id`, [id]);
  return r.rows.length > 0;
}

export async function listCompanyAnnouncements() {
  await ensureCompanyTables();
  const r = await zosQuery<Record<string, unknown>>(
    `SELECT a.*, u.full_name AS created_by_name
     FROM zos_company_announcements a LEFT JOIN users u ON u.id=a.created_by
     ORDER BY COALESCE(a.publish_at, a.updated_at) DESC LIMIT 300`,
  );
  return r.rows;
}

export async function createCompanyAnnouncement(input: Record<string, unknown>, actorId?: number) {
  await ensureCompanyTables();
  const r = await zosQuery<Record<string, unknown>>(
    `INSERT INTO zos_company_announcements (title,body_markdown,audience,status,publish_at,created_by,updated_by,updated_at,created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$6,now(),now()) RETURNING *`,
    [
      input.title,
      input.body_markdown ?? null,
      input.audience ?? 'all',
      input.status ?? 'draft',
      input.publish_at ?? null,
      actorId ?? null,
    ],
  );
  return r.rows[0];
}

export async function updateCompanyAnnouncement(id: number, input: Record<string, unknown>, actorId?: number) {
  await ensureCompanyTables();
  const allowed = ['title', 'body_markdown', 'audience', 'status', 'publish_at'];
  const sets: string[] = [];
  const params: unknown[] = [];
  for (const column of allowed) {
    if (!(column in input)) continue;
    params.push(input[column] === '' ? null : input[column]);
    sets.push(`${column}=$${params.length}`);
  }
  if (!sets.length) return null;
  params.push(actorId ?? null); sets.push(`updated_by=$${params.length}`);
  params.push(id);
  const r = await zosQuery<Record<string, unknown>>(
    `UPDATE zos_company_announcements SET ${sets.join(', ')}, updated_at=now() WHERE id=$${params.length} RETURNING *`,
    params,
  );
  return r.rows[0] ?? null;
}

export async function deleteCompanyAnnouncement(id: number) {
  await ensureCompanyTables();
  const r = await zosQuery(`DELETE FROM zos_company_announcements WHERE id=$1 RETURNING id`, [id]);
  return r.rows.length > 0;
}

/** Publish announcements whose scheduled publish time has passed. */
export async function publishDueAnnouncements() {
  await ensureCompanyTables();
  const r = await zosQuery(
    `UPDATE zos_company_announcements SET status='published', updated_at=now()
     WHERE status='review' AND publish_at IS NOT NULL AND publish_at <= now() RETURNING id`,
  ).catch(() => null);
  return r?.rows.length ?? 0;
}
