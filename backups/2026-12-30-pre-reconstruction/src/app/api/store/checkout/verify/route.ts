import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/zos/auth';
import {
  getStoreSessionFromRequest,
  isSameOriginStoreRequest,
} from '@/lib/store/auth';
import {
  findStoreOrderForCustomer,
  fulfillStoreOrder,
} from '@/lib/store/listings';
import {
  captureRazorpayPayment,
  fetchRazorpayPayment,
  getRazorpayConfig,
  verifyRazorpayPaymentSignature,
} from '@/lib/store/razorpay';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isSameOriginStoreRequest(req)) {
    return jsonError('ORIGIN_NOT_ALLOWED', 'Request origin is not allowed.', 403);
  }

  const session = await getStoreSessionFromRequest(req);
  if (!session) {
    return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  }

  const body = await req.json().catch(() => null) as {
    internalOrderId?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  } | null;
  const internalOrderId = String(body?.internalOrderId ?? '').trim();
  const paymentId = String(body?.razorpay_payment_id ?? '').trim();
  const signature = String(body?.razorpay_signature ?? '').trim();
  if (!internalOrderId || !paymentId || !signature) {
    return jsonError('VALIDATION_ERROR', 'Payment verification fields are required.', 400);
  }
  if (!/^[0-9a-f-]{36}$/i.test(internalOrderId)) {
    return jsonError('VALIDATION_ERROR', 'Invalid order reference.', 400);
  }

  const order = await findStoreOrderForCustomer(internalOrderId, session.customer.id);
  if (!order) return jsonError('NOT_FOUND', 'Order not found.', 404);

  if (order.status === 'paid') {
    const result = await fulfillStoreOrder(order.id, order.razorpay_payment_id);
    return jsonOk({
      status: 'paid',
      alreadyPaid: true,
      entitlementId: result?.entitlementId ?? null,
      libraryUrl: '/store/library',
    });
  }

  const config = getRazorpayConfig();
  if (!config.configured) {
    return jsonError('PAYMENT_NOT_CONFIGURED', 'Razorpay checkout is not configured.', 503);
  }
  if (!order.razorpay_order_id) {
    return jsonError('INVALID_ORDER', 'Payment order is incomplete.', 409);
  }

  const validSignature = verifyRazorpayPaymentSignature(
    order.razorpay_order_id,
    paymentId,
    signature,
    config.keySecret,
  );
  if (!validSignature) {
    return jsonError('SIGNATURE_INVALID', 'Payment signature verification failed.', 400);
  }

  try {
    const payment = await fetchRazorpayPayment(paymentId);
    if (payment.order_id !== order.razorpay_order_id) {
      return jsonError('PAYMENT_MISMATCH', 'Payment does not match this order.', 400);
    }
    if (payment.amount !== order.amount_minor || payment.currency !== order.currency) {
      return jsonError('PAYMENT_MISMATCH', 'Payment amount or currency does not match this order.', 400);
    }

    let captured = payment.status === 'captured';
    if (payment.status === 'authorized') {
      captured = await captureRazorpayPayment(payment.id, payment.amount, payment.currency);
    }
    if (!captured) {
      return jsonError(
        'PAYMENT_NOT_CAPTURED',
        'Payment has not been captured yet. Please wait a moment or contact support.',
        402,
      );
    }

    const result = await fulfillStoreOrder(order.id, payment.id);
    if (!result) return jsonError('NOT_FOUND', 'Order not found.', 404);
    return jsonOk({
      status: 'paid',
      alreadyPaid: result.alreadyPaid,
      entitlementId: result.entitlementId,
      libraryUrl: '/store/library',
    });
  } catch (err) {
    console.error('[STORE_VERIFY_ERROR]', err instanceof Error ? err.message : 'unknown');
    return jsonError(
      'PAYMENT_VERIFICATION_FAILED',
      'Unable to verify the payment right now. Please try again or contact support.',
      502,
    );
  }
}
