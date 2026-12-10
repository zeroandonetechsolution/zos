import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { createDepartment, listDepartments, updateDepartment, archiveDepartment, DEPARTMENT_STATUSES } from '@/lib/zos/company';

export const dynamic = 'force-dynamic';

function status(v: unknown) {
  const s = String(v ?? 'active');
  if (!(DEPARTMENT_STATUSES as readonly string[]).includes(s)) throw new Error('Invalid department status.');
  return s;
}

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.read');
  if (session instanceof Response) return session;
  const url = new URL(req.url);
  const q = url.searchParams.get('q') ?? undefined;
  const status = url.searchParams.get('status') ?? undefined;
  const page = Number(url.searchParams.get('page') ?? '1');
  const limit = Number(url.searchParams.get('limit') ?? '100');
  const data = await listDepartments({ q, status, page, limit }).catch(() => ({ items: [], total: 0, page: 1, limit: 100 }));
  return jsonOk(data);
}

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);
  const name = String(body.name ?? '').trim();
  if (!name) return jsonError('VALIDATION_ERROR', 'Department name is required.', 400);
  if (name.length > 120) return jsonError('VALIDATION_ERROR', 'Department name is too long.', 400);
  const parentId = body.parent_id == null || body.parent_id === '' ? null : Number(body.parent_id);
  const leadUserId = body.lead_user_id == null || body.lead_user_id === '' ? null : Number(body.lead_user_id);
  if (parentId !== null && (!Number.isInteger(parentId) || parentId < 1)) return jsonError('VALIDATION_ERROR', 'Invalid parent department.', 400);
  if (leadUserId !== null && (!Number.isInteger(leadUserId) || leadUserId < 1)) return jsonError('VALIDATION_ERROR', 'Invalid lead user.', 400);
  try {
    const item = await createDepartment({
      name,
      code: body.code == null ? null : String(body.code),
      description: body.description == null ? null : String(body.description),
      parent_id: parentId,
      lead_user_id: leadUserId,
      status: status(body.status),
      actorId: Number(session.user.id),
    });
    await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.department.create', resourceType: 'department', resourceId: String((item as Record<string, unknown>).id ?? ''), summary: `Created department: ${name}`, ip: getClientIp(req.headers) });
    return jsonOk({ item }, 201);
  } catch (e) {
    return jsonError('VALIDATION_ERROR', e instanceof Error ? e.message : 'Unable to create department.', 400);
  }
}

export async function PATCH(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!body || !Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Valid department id is required.', 400);
  try {
    if (body.status) status(body.status);
    if (body.parent_id !== undefined) {
      const pid = body.parent_id == null || body.parent_id === '' ? null : Number(body.parent_id);
      if (pid === id) return jsonError('VALIDATION_ERROR', 'Department cannot be its own parent.', 400);
      if (pid !== null && (!Number.isInteger(pid) || pid < 1)) return jsonError('VALIDATION_ERROR', 'Invalid parent department.', 400);
      body.parent_id = pid;
    }
    if (body.lead_user_id !== undefined) {
      const lid = body.lead_user_id == null || body.lead_user_id === '' ? null : Number(body.lead_user_id);
      if (lid !== null && (!Number.isInteger(lid) || lid < 1)) return jsonError('VALIDATION_ERROR', 'Invalid lead user.', 400);
      body.lead_user_id = lid;
    }
    const item = await updateDepartment(id, body, Number(session.user.id));
    if (!item) return jsonError('NOT_FOUND', 'Department not found.', 404);
    await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.department.update', resourceType: 'department', resourceId: String(id), summary: `Updated department #${id}`, ip: getClientIp(req.headers), metadata: { fields: Object.keys(body).filter(k=>k!=='id') } });
    return jsonOk({ item });
  } catch (e) {
    return jsonError('VALIDATION_ERROR', e instanceof Error ? e.message : 'Unable to update department.', 400);
  }
}

export async function DELETE(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Valid id required.', 400);
  const item = await archiveDepartment(id, Number(session.user.id));
  if (!item) return jsonError('NOT_FOUND', 'Department not found.', 404);
  await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.department.archive', resourceType: 'department', resourceId: String(id), summary: `Archived department #${id}`, ip: getClientIp(req.headers) });
  return jsonOk({ item });
}
