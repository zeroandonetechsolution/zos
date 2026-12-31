import crypto from 'node:crypto';
import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/zos/auth';
import { getPublishedProductBySlug } from '@/lib/site-content';
import { checkSharedRateLimit } from '@/lib/zos/rate-limit';
import {
  getStoreSessionFromRequest,
  isSameOriginStoreRequest,
} from '@/lib/store/auth';
import {
  createPendingStoreOrder,
  findActiveEntitlement,
  getStoreListing,
} from '@/lib/store/listings';
import {
  createRazorpayOrder,
  getRazorpayConfig,
} from '@/lib/store/razorpay';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isSameOriginStoreRequest(req)) {
    return jsonError('ORIGIN_NOT_ALLOWED', 'Request origin is not allowed.', 403);
  }

  const session = await getStoreSessionFromRequest(req);
  if (!session) {
    return jsonError('UNAUTHORIZED', 'Please sign in to your ZOS account library to continue.', 401);
  }

  const limit = await checkSharedRateLimit(
    `store-checkout:${session.customer.id}`,
    20,
    10 * 60 * 1000,
    { failClosed: false },
  );
  if (!limit.allowed) {
    return jsonError('RATE_LIMITED', 'Too many checkout attempts. Please try again later.', 429);
  }

  const body = await req.json().catch(() => null) as { productSlug?: string } | null;
  const slug = String(body?.productSlug ?? '').trim();
  if (!slug || !/^[a-z0-9-]{1,100}$/.test(slug)) {
    return jsonError('VALIDATION_ERROR', 'A valid product is required.', 400);
  }

  const product = await getPublishedProductBySlug(slug);
  if (!product) {
    return jsonError('NOT_FOUND', 'Product not found.', 404);
  }

  const listing = await getStoreListing(slug);
  if (!listing.isActive) {
    return jsonError('STORE_UNAVAILABLE', 'This product is not currently available in the store.', 404);
  }

  if (!listing.individualPriceMinor || listing.individualPriceMinor <= 0) {
    return jsonError(
      'PRICE_NOT_SET',
      'Individual pricing has not been published yet. Please contact us for licensing.',
      409,
    );
  }

  const config = getRazorpayConfig();
  if (!config.configured) {
    return jsonError(
      'PAYMENT_NOT_CONFIGURED',
      'Razorpay checkout is not configured yet. Please contact us to arrange your pre-order.',
      503,
    );
  }

  const existing = await findActiveEntitlement(session.customer.id, slug, 'individual');
  if (existing) {
    return jsonError(
      'ALREADY_OWNED',
      'You already have an Individual license for this product in your library.',
      409,
    );
  }

  const isPreorder = !listing.downloadStorageKey;
  if (isPreorder && !listing.preorderEnabled) {
    return jsonError(
      'DOWNLOAD_NOT_READY',
      'The release file is not available yet and pre-orders are currently disabled for this product.',
      409,
    );
  }

  const internalOrderId = crypto.randomUUID();
  try {
    const razorpayOrder = await createRazorpayOrder({
      amount: listing.individualPriceMinor,
      currency: listing.currency,
      receipt: `zo_${internalOrderId.replace(/-/g, '').slice(0, 24)}`,
      notes: {
        internalOrderId,
        customerId: String(session.customer.id),
        productSlug: slug,
        tier: 'individual',
        preorder: isPreorder ? 'true' : 'false',
      },
    });

    await createPendingStoreOrder({
      id: internalOrderId,
      customerId: session.customer.id,
      productSlug: slug,
      productName: product.name,
      tier: 'individual',
      amountMinor: listing.individualPriceMinor,
      currency: listing.currency,
      isPreorder,
      razorpayOrderId: razorpayOrder.id,
      notes: {
        preorder: isPreorder,
        razorpayReceipt: `zo_${internalOrderId.replace(/-/g, '').slice(0, 24)}`,
      },
    });

    return jsonOk({
      internalOrderId,
      razorpayOrderId: razorpayOrder.id,
      keyId: config.keyId,
      amount: listing.individualPriceMinor,
      currency: listing.currency,
      productSlug: slug,
      productName: product.name,
      preorder: isPreorder,
      customer: {
        fullName: session.customer.fullName,
        email: session.customer.email,
      },
    });
  } catch (err) {
    console.error('[STORE_CHECKOUT_ERROR]', err instanceof Error ? err.message : 'unknown');
    return jsonError(
      'PAYMENT_PROVIDER_ERROR',
      'Unable to start payment right now. Please try again in a moment.',
      502,
    );
  }
}
