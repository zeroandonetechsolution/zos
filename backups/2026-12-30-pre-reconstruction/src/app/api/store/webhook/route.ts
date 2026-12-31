import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/zos/auth';
import {
  findStoreOrderByRazorpayId,
  fulfillStoreOrder,
} from '@/lib/store/listings';
import {
  getRazorpayConfig,
  verifyRazorpayWebhookSignature,
} from '@/lib/store/razorpay';

export const dynamic = 'force-dynamic';

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string | null;
        amount?: number;
        currency?: string;
        status?: string;
      };
    };
    order?: {
      entity?: {
        id?: string;
        amount?: number;
        currency?: string;
      };
    };
  };
}

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') ?? '';
  const config = getRazorpayConfig();
  if (!config.webhookSecret) {
    return jsonError('WEBHOOK_NOT_CONFIGURED', 'Razorpay webhook is not configured.', 503);
  }
  if (!verifyRazorpayWebhookSignature(rawBody, signature, config.webhookSecret)) {
    return jsonError('SIGNATURE_INVALID', 'Invalid webhook signature.', 400);
  }

  let parsed: RazorpayWebhookPayload;
  try {
    parsed = JSON.parse(rawBody) as RazorpayWebhookPayload;
  } catch {
    return jsonError('VALIDATION_ERROR', 'Invalid webhook payload.', 400);
  }

  const event = String(parsed.event ?? '');
  if (event !== 'payment.captured' && event !== 'order.paid') {
    return jsonOk({ received: true, ignored: true });
  }

  const payment = parsed.payload?.payment?.entity;
  const orderEntity = parsed.payload?.order?.entity;
  const razorpayOrderId = orderEntity?.id || payment?.order_id;
  if (!razorpayOrderId) {
    return jsonError('VALIDATION_ERROR', 'Webhook payload is missing an order id.', 400);
  }

  const order = await findStoreOrderByRazorpayId(razorpayOrderId);
  if (!order) {
    return jsonOk({ received: true, ignored: true });
  }

  const notifiedAmount = payment?.amount ?? orderEntity?.amount;
  const notifiedCurrency = payment?.currency ?? orderEntity?.currency;
  if (
    (notifiedAmount != null && Number(notifiedAmount) !== order.amount_minor) ||
    (notifiedCurrency != null && String(notifiedCurrency) !== order.currency)
  ) {
    return jsonError('PAYMENT_MISMATCH', 'Webhook amount or currency does not match the order.', 400);
  }

  try {
    const result = await fulfillStoreOrder(order.id, payment?.id ?? null);
    if (!result) return jsonError('NOT_FOUND', 'Order not found.', 404);
    return jsonOk({
      received: true,
      processed: true,
      orderId: order.id,
      entitlementId: result.entitlementId,
    });
  } catch (err) {
    console.error('[STORE_WEBHOOK_ERROR]', err instanceof Error ? err.message : 'unknown');
    return jsonError('WEBHOOK_PROCESSING_FAILED', 'Unable to process webhook.', 500);
  }
}
