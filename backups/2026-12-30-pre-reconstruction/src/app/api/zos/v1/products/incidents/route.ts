import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { createProductIncident, deleteProductIncident, updateProductIncident } from '@/lib/zos/products';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'products.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);
  try {
    const item = await createProductIncident(body, Number(session.user.id));
    await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'products.incident.create', resourceType: 'product_incident', resourceId: String((item as Record<string, unknown>).id ?? ''), summary: `Created product incident for product #${body.product_id}`, ip: getClientIp(req.headers), metadata: { product_id: body.product_id } });
    return jsonOk({ item }, 201);
  } catch (e) {
    return jsonError('CREATE_FAILED', e instanceof Error ? e.message : 'Unable to create incident.', 400);
  }
}

export async function PATCH(req: NextRequest) {
  const session = await requireZosPermission(req, 'products.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!body || !Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Valid incident id is required.', 400);
  try {
    const item = await updateProductIncident(id, body, Number(session.user.id));
    if (!item) return jsonError('NOT_FOUND', 'Incident not found.', 404);
    await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'products.incident.update', resourceType: 'product_incident', resourceId: String(id), summary: `Updated product incident #${id}`, ip: getClientIp(req.headers) });
    return jsonOk({ item });
  } catch (e) {
    return jsonError('UPDATE_FAILED', e instanceof Error ? e.message : 'Unable to update incident.', 400);
  }
}

export async function DELETE(req: NextRequest) {
  const session = await requireZosPermission(req, 'products.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Valid incident id is required.', 400);
  const ok = await deleteProductIncident(id);
  if (!ok) return jsonError('NOT_FOUND', 'Incident not found.', 404);
  await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'products.incident.delete', resourceType: 'product_incident', resourceId: String(id), summary: `Deleted product incident #${id}`, ip: getClientIp(req.headers) });
  return jsonOk({ deleted: true, id });
}
