import { zosQuery } from '../../../lib/zos/db';

export const DOCUMENT_STATUSES = ['draft', 'review', 'approved', 'archived'] as const;
export const ANNOUNCEMENT_STATUSES = ['draft', 'review', 'published', 'archived'] as const;
export const DEPARTMENT_STATUSES = ['active', 'archived'] as const;
export const ASSIGNMENT_STATUSES = ['active', 'archived'] as const;

export async function ensureCompanyTables() {
  // Schema is migration-managed (0001+). Runtime DDL intentionally disabled.
  return;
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

// ---- Departments ----
export async function listDepartments(opts?: { q?: string; status?: string; page?: number; limit?: number }) {
  await ensureCompanyTables();
  const q = (opts?.q ?? '').trim();
  const status = (opts?.status ?? '').trim();
  const page = Math.max(1, opts?.page ?? 1);
  const limit = Math.min(100, Math.max(1, opts?.limit ?? 50));
  const offset = (page - 1) * limit;
  const where: string[] = [];
  const vals: unknown[] = [];
  if (q) { vals.push(`%${q.toLowerCase()}%`); where.push(`(LOWER(d.name) LIKE $${vals.length} OR LOWER(COALESCE(d.code,'')) LIKE $${vals.length} OR LOWER(COALESCE(d.description,'')) LIKE $${vals.length})`); }
  if (status) { vals.push(status); where.push(`d.status = $${vals.length}`); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const count = await zosQuery<{ c: number }>(`SELECT COUNT(*)::int AS c FROM zos_departments d ${whereSql}`, vals);
  vals.push(limit); vals.push(offset);
  const r = await zosQuery<Record<string, unknown>>(`
    SELECT d.id, d.name, d.code, d.description, d.parent_id, p.name AS parent_name,
           d.lead_user_id, u.full_name AS lead_name, u.email AS lead_email,
           d.status, d.created_at, d.updated_at
    FROM zos_departments d
    LEFT JOIN zos_departments p ON p.id = d.parent_id
    LEFT JOIN users u ON u.id = d.lead_user_id
    ${whereSql}
    ORDER BY (d.status='active') DESC, d.name ASC
    LIMIT $${vals.length - 1} OFFSET $${vals.length}`, vals);
  return { items: r.rows, total: Number(count.rows[0]?.c ?? 0), page, limit };
}

export async function createDepartment(input: { name: string; code?: string|null; description?: string|null; parent_id?: number|null; lead_user_id?: number|null; status?: string; actorId: number }) {
  await ensureCompanyTables();
  const name = input.name.trim();
  const dup = await zosQuery<{ id: number }>(`SELECT id FROM zos_departments WHERE LOWER(name)=LOWER($1) LIMIT 1`, [name]);
  if (dup.rows[0]) throw new Error('Department name already exists.');
  const r = await zosQuery<Record<string, unknown>>(`
    INSERT INTO zos_departments (name, code, description, parent_id, lead_user_id, status, created_by, updated_by)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$7) RETURNING *`,
    [name, input.code?.trim() || null, input.description?.trim() || null, input.parent_id ?? null, input.lead_user_id ?? null, (input.status||'active').trim(), input.actorId]);
  return r.rows[0];
}

export async function updateDepartment(id: number, patch: Record<string, unknown>, actorId: number) {
  await ensureCompanyTables();
  if (typeof patch.name === 'string' && patch.name.trim()) {
    const dup = await zosQuery<{ id:number }>(`SELECT id FROM zos_departments WHERE LOWER(name)=LOWER($1) AND id <> $2 LIMIT 1`, [patch.name.trim(), id]);
    if (dup.rows[0]) throw new Error('Department name already exists.');
  }
  const allowed = ['name','code','description','parent_id','lead_user_id','status'] as const;
  const sets: string[] = []; const vals: unknown[] = [];
  for (const k of allowed) {
    if (!(k in patch)) continue;
    let v = patch[k];
    if (typeof v === 'string') v = v.trim() || null;
    if ((k === 'parent_id' || k === 'lead_user_id') && (v === '' || v === 0)) v = null;
    sets.push(`${k} = $${vals.length + 1}`); vals.push(v);
  }
  if (!sets.length) return null;
  sets.push(`updated_by = $${vals.length + 1}`); vals.push(actorId);
  sets.push(`updated_at = now()`);
  vals.push(id);
  const r = await zosQuery<Record<string, unknown>>(`UPDATE zos_departments SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals);
  return r.rows[0] ?? null;
}

export async function archiveDepartment(id: number, actorId: number) {
  await ensureCompanyTables();
  const r = await zosQuery<Record<string, unknown>>(`UPDATE zos_departments SET status='archived', updated_by=$2, updated_at=now() WHERE id=$1 RETURNING *`, [id, actorId]);
  return r.rows[0] ?? null;
}

// ---- Org assignments ----
export async function listAssignments(opts?: { q?: string; status?: string; departmentId?: number; userId?: number; page?: number; limit?: number }) {
  await ensureCompanyTables();
  const q = (opts?.q ?? '').trim();
  const status = (opts?.status ?? '').trim();
  const page = Math.max(1, opts?.page ?? 1);
  const limit = Math.min(100, Math.max(1, opts?.limit ?? 50));
  const offset = (page - 1) * limit;
  const where: string[] = [];
  const vals: unknown[] = [];
  if (q) { vals.push(`%${q.toLowerCase()}%`); where.push(`(LOWER(u.full_name) LIKE $${vals.length} OR LOWER(u.email) LIKE $${vals.length} OR LOWER(COALESCE(a.title,'')) LIKE $${vals.length} OR LOWER(COALESCE(d.name,'')) LIKE $${vals.length})`); }
  if (status) { vals.push(status); where.push(`a.status = $${vals.length}`); }
  if (opts?.departmentId) { vals.push(opts.departmentId); where.push(`a.department_id = $${vals.length}`); }
  if (opts?.userId) { vals.push(opts.userId); where.push(`a.user_id = $${vals.length}`); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const count = await zosQuery<{ c: number }>(`SELECT COUNT(*)::int AS c FROM zos_org_assignments a JOIN users u ON u.id=a.user_id LEFT JOIN zos_departments d ON d.id=a.department_id ${whereSql}`, vals);
  vals.push(limit); vals.push(offset);
  const r = await zosQuery<Record<string, unknown>>(`
    SELECT a.id, a.user_id, u.full_name AS user_name, u.email AS user_email, u.role AS user_role,
           a.department_id, d.name AS department_name, a.title, a.role_scope, a.is_primary, a.status, a.notes,
           a.created_at, a.updated_at
    FROM zos_org_assignments a
    JOIN users u ON u.id = a.user_id
    LEFT JOIN zos_departments d ON d.id = a.department_id
    ${whereSql}
    ORDER BY (a.status='active') DESC, u.full_name ASC, a.is_primary DESC, a.created_at DESC
    LIMIT $${vals.length - 1} OFFSET $${vals.length}`, vals);
  return { items: r.rows, total: Number(count.rows[0]?.c ?? 0), page, limit };
}

export async function createAssignment(input: { user_id:number; department_id?:number|null; title?:string|null; role_scope?:string|null; is_primary?:boolean; status?:string; notes?:string|null; actorId:number }) {
  await ensureCompanyTables();
  if (input.is_primary) {
    await zosQuery(`UPDATE zos_org_assignments SET is_primary=false, updated_at=now() WHERE user_id=$1 AND is_primary=true`, [input.user_id]);
  }
  const r = await zosQuery<Record<string, unknown>>(`
    INSERT INTO zos_org_assignments (user_id, department_id, title, role_scope, is_primary, status, notes, created_by, updated_by)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$8) RETURNING *`,
    [input.user_id, input.department_id ?? null, input.title?.trim() || null, input.role_scope?.trim() || null, Boolean(input.is_primary), (input.status||'active').trim(), input.notes?.trim() || null, input.actorId]);
  return r.rows[0];
}

export async function updateAssignment(id: number, patch: Record<string, unknown>, actorId: number) {
  await ensureCompanyTables();
  const allowed = ['user_id','department_id','title','role_scope','is_primary','status','notes'] as const;
  const sets: string[] = []; const vals: unknown[] = [];
  for (const k of allowed) {
    if (!(k in patch)) continue;
    let v = patch[k];
    if (typeof v === 'string') v = (v as string).trim() || null;
    if ((k === 'department_id' || k === 'user_id') && (v === '' || v === 0)) v = null;
    sets.push(`${k} = $${vals.length + 1}`); vals.push(v);
  }
  if (!sets.length) return null;
  sets.push(`updated_by = $${vals.length + 1}`); vals.push(actorId);
  sets.push(`updated_at = now()`);
  vals.push(id);
  const r = await zosQuery<Record<string, unknown>>(`UPDATE zos_org_assignments SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals);
  if (patch.is_primary === true && r.rows[0]) {
    await zosQuery(`UPDATE zos_org_assignments SET is_primary=false, updated_at=now() WHERE user_id=$1 AND id <> $2 AND is_primary=true`, [r.rows[0].user_id, id]);
  }
  return r.rows[0] ?? null;
}

export async function deleteAssignment(id: number) {
  await ensureCompanyTables();
  const r = await zosQuery<{ id: number }>(`DELETE FROM zos_org_assignments WHERE id=$1 RETURNING id`, [id]);
  return (r.rowCount ?? 0) > 0;
}

export async function listCompanyDirectory(opts?: { q?: string; role?: string; status?: string; departmentId?: number; page?: number; limit?: number }) {
  await ensureCompanyTables();
  const q = (opts?.q ?? '').trim();
  const role = (opts?.role ?? '').trim();
  const status = (opts?.status ?? '').trim();
  const page = Math.max(1, opts?.page ?? 1);
  const limit = Math.min(100, Math.max(1, opts?.limit ?? 50));
  const offset = (page - 1) * limit;
  const where: string[] = [];
  const vals: unknown[] = [];
  if (q) { vals.push(`%${q.toLowerCase()}%`); where.push(`(LOWER(u.full_name) LIKE $${vals.length} OR LOWER(u.email) LIKE $${vals.length} OR LOWER(COALESCE(d.name,'')) LIKE $${vals.length} OR LOWER(COALESCE(a.title,'')) LIKE $${vals.length})`); }
  if (role) { vals.push(role); where.push(`u.role = $${vals.length}`); }
  if (status) { vals.push(status); where.push(`u.account_status = $${vals.length}`); }
  if (opts?.departmentId) { vals.push(opts.departmentId); where.push(`a.department_id = $${vals.length}`); }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const count = await zosQuery<{ c: number }>(`
    SELECT COUNT(*)::int AS c FROM users u
    LEFT JOIN zos_org_assignments a ON a.user_id = u.id AND a.status='active' AND a.is_primary=true
    LEFT JOIN zos_departments d ON d.id = a.department_id ${whereSql}`, vals);
  vals.push(limit); vals.push(offset);
  const r = await zosQuery<Record<string, unknown>>(`
    SELECT u.id, u.full_name, u.email, u.role, u.account_status, u.department AS profile_department,
           u.mfa_enabled, u.last_login_at, u.created_at,
           d.name AS assigned_department, a.title AS assignment_title, a.is_primary
    FROM users u
    LEFT JOIN zos_org_assignments a ON a.user_id = u.id AND a.status='active' AND a.is_primary=true
    LEFT JOIN zos_departments d ON d.id = a.department_id
    ${whereSql}
    ORDER BY u.full_name ASC, u.id ASC
    LIMIT $${vals.length - 1} OFFSET $${vals.length}`, vals);
  return { items: r.rows, total: Number(count.rows[0]?.c ?? 0), page, limit };
}
