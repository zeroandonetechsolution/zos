import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { getProductDetail, updateProductRecord, upsertProductMeta } from '@/lib/zos/products';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireZosPermission(req, 'products.read');
  if (session instanceof Response) return session;
  const { id: raw } = await ctx.params;
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Invalid product id.', 400);
  const detail = await getProductDetail(id);
  if (!detail) return jsonError('NOT_FOUND', 'Product not found.', 404);
  return jsonOk(detail);
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const session = await requireZosPermission(req, 'products.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  const { id: raw } = await ctx.params;
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) return jsonError('VALIDATION_ERROR', 'Invalid product id.', 400);
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);
  try {
    const metaFields = ['category','owner_user_id','manager_user_id','lifecycle_stage','internal_notes'];
    const hasMeta = metaFields.some((k) => k in body);
    const item = await updateProductRecord(id, body, Number(session.user.id));
    const meta = hasMeta ? await upsertProductMeta(id, body, Number(session.user.id)) : null;
    if (!item && !meta) return jsonError('VALIDATION_ERROR', 'No valid product fields to update.', 400);
    await zosAudit({ actor: { id: session.user.id, email: session.user.email, role: session.role }, action: 'products.product.update', resourceType: 'product', resourceId: String(id), summary: `Updated product #${id}`, ip: getClientIp(req.headers), metadata: { fields: Object.keys(body) } });
    return jsonOk({ item, meta });
  } catch (e) {
    return jsonError('UPDATE_FAILED', e instanceof Error ? e.message : 'Unable to update product.', 400);
  }
}
