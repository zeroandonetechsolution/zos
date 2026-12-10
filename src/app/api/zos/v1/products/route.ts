import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import { collectProductOperations, createProduct } from '@/lib/zos/products';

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
  try {
    const item = await createProduct(body, Number(session.user.id));
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: 'products.product.create',
      resourceType: 'product',
      resourceId: String((item as Record<string, unknown>).id ?? ''),
      summary: `Created product ${String((item as Record<string, unknown>).name ?? '')}`,
      ip: getClientIp(req.headers),
    });
    return jsonOk({ item }, 201);
  } catch (e) {
    return jsonError('CREATE_FAILED', e instanceof Error ? e.message : 'Unable to create product.', 400);
  }
}
