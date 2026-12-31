import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { createAssignment, listAssignments, updateAssignment, deleteAssignment, ASSIGNMENT_STATUSES } from '@/lib/zos/company';

export const dynamic = 'force-dynamic';
function status(v: unknown) { const s = String(v ?? 'active'); if (!(ASSIGNMENT_STATUSES as readonly string[]).includes(s)) throw new Error('Invalid assignment status.'); return s; }

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.read');
  if (session instanceof Response) return session;
  const url = new URL(req.url);
  const q = url.searchParams.get('q') ?? undefined;
  const status = url.searchParams.get('status') ?? undefined;
  const departmentId = url.searchParams.get('department_id') ? Number(url.searchParams.get('department_id')) : undefined;
  const userId = url.searchParams.get('user_id') ? Number(url.searchParams.get('user_id')) : undefined;
  const page = Number(url.searchParams.get('page') ?? '1');
  const limit = Number(url.searchParams.get('limit') ?? '100');
  const data = await listAssignments({ q, status, departmentId, userId, page, limit }).catch(() => ({ items: [], total: 0, page: 1, limit: 100 }));
  return jsonOk(data);
}

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const userId = Number(body?.user_id);
  if (!body || !Number.isInteger(userId) || userId < 1) return jsonError('VALIDATION_ERROR', 'Valid user_id is required.', 400);
  const departmentId = body.department_id == null || body.department_id === '' ? null : Number(body.department_id);
  if (departmentId !== null && (!Number.isInteger(departmentId) || departmentId < 1)) return jsonError('VALIDATION_ERROR', 'Invalid department_id.', 400);
  try {
    const item = await createAssignment({
      user_id: userId,
      department_id: departmentId,
      title: body.title == null ? null : String(body.title),
      role_scope: body.role_scope == null ? null : String(body.role_scope),
      is_primary: Boolean(body.is_primary),
      status: status(body.status),
      notes: body.notes == null ? null : String(body.notes),
      actorId: Number(session.user.id),
    });
    await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.assignment.create', resourceType: 'org_assignment', resourceId: String((item as Record<string, unknown>).id ?? ''), summary: `Created assignment for user #${userId}`, ip: getClientIp(req.headers) });
    return jsonOk({ item }, 201);
  } catch (e) { return jsonError('VALIDATION_ERROR', e instanceof Error ? e.message : 'Unable to create assignment.', 400); }
}

export async function PATCH(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!body || !Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Valid id is required.', 400);
  try {
    if (body.status) status(body.status);
    if (body.user_id !== undefined) {
      const uid = Number(body.user_id); if (!Number.isInteger(uid) || uid < 1) return jsonError('VALIDATION_ERROR', 'Invalid user_id.', 400); body.user_id = uid;
    }
    if (body.department_id !== undefined) {
      const did = body.department_id == null || body.department_id === '' ? null : Number(body.department_id);
      if (did !== null && (!Number.isInteger(did) || did < 1)) return jsonError('VALIDATION_ERROR', 'Invalid department_id.', 400); body.department_id = did;
    }
    const item = await updateAssignment(id, body, Number(session.user.id));
    if (!item) return jsonError('NOT_FOUND', 'Assignment not found.', 404);
    await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.assignment.update', resourceType: 'org_assignment', resourceId: String(id), summary: `Updated assignment #${id}`, ip: getClientIp(req.headers), metadata: { fields: Object.keys(body).filter(k=>k!=='id') } });
    return jsonOk({ item });
  } catch (e) { return jsonError('VALIDATION_ERROR', e instanceof Error ? e.message : 'Unable to update assignment.', 400); }
}

export async function DELETE(req: NextRequest) {
  const session = await requireZosPermission(req, 'company.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Valid id required.', 400);
  const ok = await deleteAssignment(id);
  if (!ok) return jsonError('NOT_FOUND', 'Assignment not found.', 404);
  await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'company.assignment.delete', resourceType: 'org_assignment', resourceId: String(id), summary: `Deleted assignment #${id}`, ip: getClientIp(req.headers) });
  return jsonOk({ deleted: true });
}
