import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import {
  collectProductOperations,
  createProductMilestone,
  createProductRelease,
  deleteProductOperation,
  updateProductMilestone,
  updateProductRelease,
} from '@/lib/zos/products';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const session = await requireZosPermission(req, 'products.read');
  if (session instanceof Response) return session;
  const url = new URL(req.url);
  const data = await collectProductOperations({
    q: url.searchParams.get('q') ?? undefined,
    status: url.searchParams.get('status') ?? undefined,
    workflow: url.searchParams.get('workflow') ?? undefined,
    page: Number(url.searchParams.get('page') ?? '1'),
    limit: Number(url.searchParams.get('limit') ?? '100'),
  });
  return jsonOk(data);
}

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'products.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);
  const entity = String(body.entity ?? '');
  if (entity !== 'release' && entity !== 'milestone') return jsonError('VALIDATION_ERROR', 'Unknown product entity.', 400);
  if (!Number.isInteger(Number(body.product_id)) || Number(body.product_id) < 1) return jsonError('VALIDATION_ERROR', 'product_id is required.', 400);

  try {
    const item = entity === 'release'
      ? await createProductRelease(body, session.user.id)
      : await createProductMilestone(body, session.user.id);
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: `products.${entity}.create`, resourceType: `product_${entity}`, resourceId: String(item.id),
      summary: `Created product ${entity} for product #${body.product_id}`, ip: getClientIp(req.headers),
    });
    return jsonOk({ item }, 201);
  } catch (err) {
    return jsonError('CREATE_FAILED', err instanceof Error ? err.message : 'Unable to create record.', 400);
  }
}

export async function PATCH(req: NextRequest) {
  const session = await requireZosPermission(req, 'products.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  const entity = String(body?.entity ?? '');
  if (!Number.isInteger(id) || id < 1 || (entity !== 'release' && entity !== 'milestone')) {
    return jsonError('VALIDATION_ERROR', 'A valid entity and id are required.', 400);
  }
  try {
    const item = entity === 'release'
      ? await updateProductRelease(id, body ?? {}, session.user.id)
      : await updateProductMilestone(id, body ?? {}, session.user.id);
    if (!item) return jsonError('NOT_FOUND', 'Record not found.', 404);
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: `products.${entity}.update`, resourceType: `product_${entity}`, resourceId: String(id),
      summary: `Updated product ${entity} #${id}`, ip: getClientIp(req.headers),
    });
    return jsonOk({ item });
  } catch (err) {
    return jsonError('UPDATE_FAILED', err instanceof Error ? err.message : 'Unable to update record.', 400);
  }
}

export async function DELETE(req: NextRequest) {
  const session = await requireZosPermission(req, 'products.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const id = Number(body?.id);
  const entity = String(body?.entity ?? '');
  if (!Number.isInteger(id) || id < 1 || (entity !== 'release' && entity !== 'milestone')) {
    return jsonError('VALIDATION_ERROR', 'A valid entity and id are required.', 400);
  }
  const removed = await deleteProductOperation(entity, id);
  if (!removed) return jsonError('NOT_FOUND', 'Record not found.', 404);
  await zosAudit({
    actor: { id: session.user.id, email: session.user.email, role: session.role },
    action: `products.${entity}.delete`, resourceType: `product_${entity}`, resourceId: String(id),
    summary: `Deleted product ${entity} #${id}`, ip: getClientIp(req.headers),
  });
  return jsonOk({ deleted: true, id });
}
