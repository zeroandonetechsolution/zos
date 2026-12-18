import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { getClientIp } from '@/lib/security/rate-limit';
import {
  parseStoreListingPayload,
  upsertStoreListing,
} from '@/lib/store/listings';

export const dynamic = 'force-dynamic';

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ slug: string }> },
) {
  const session = await requireZosPermission(req, 'products.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) {
    return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);
  }

  const { slug } = await ctx.params;
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) {
    return jsonError('VALIDATION_ERROR', 'Invalid product slug.', 400);
  }

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);

  try {
    const input = parseStoreListingPayload(body);
    const listing = await upsertStoreListing(slug, input, Number(session.user.id));
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: 'store.listing.update',
      resourceType: 'store_listing',
      resourceId: slug,
      summary: `Updated store listing for ${slug}`,
      ip: getClientIp(req.headers),
      metadata: {
        individualPriceMinor: input.individualPriceMinor,
        currency: input.currency,
        preorderEnabled: input.preorderEnabled,
        isActive: input.isActive,
        downloadConfigured: Boolean(input.downloadStorageKey),
      },
    });
    return jsonOk({ listing });
  } catch (err) {
    return jsonError(
      'VALIDATION_ERROR',
      err instanceof Error ? err.message : 'Unable to update store listing.',
      400,
    );
  }
}
