import crypto from 'node:crypto';

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  configured: boolean;
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

export interface RazorpayPayment {
  id: string;
  order_id: string | null;
  amount: number;
  currency: string;
  status: string;
}

export function getRazorpayConfig(): RazorpayConfig {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() ?? '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() ?? '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() ?? '';
  return {
    keyId,
    keySecret,
    webhookSecret,
    configured: Boolean(keyId && keySecret),
  };
}

function basicAuth(keyId: string, keySecret: string): string {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
}

export async function createRazorpayOrder(input: {
  amount: number;
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<RazorpayOrder> {
  const { keyId, keySecret, configured } = getRazorpayConfig();
  if (!configured) throw new Error('Razorpay credentials are not configured.');

  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: basicAuth(keyId, keySecret),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: input.amount,
      currency: input.currency,
      receipt: input.receipt,
      notes: input.notes,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await response.json().catch(() => null)) as
    | { id?: string; amount?: number; currency?: string; status?: string }
    | null;
  if (!response.ok || !json?.id) {
    throw new Error(`Razorpay order creation failed (${response.status}).`);
  }
  return {
    id: String(json.id),
    amount: Number(json.amount ?? input.amount),
    currency: String(json.currency ?? input.currency),
    status: String(json.status ?? 'created'),
  };
}

export async function fetchRazorpayPayment(paymentId: string): Promise<RazorpayPayment> {
  const { keyId, keySecret, configured } = getRazorpayConfig();
  if (!configured) throw new Error('Razorpay credentials are not configured.');

  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: { Authorization: basicAuth(keyId, keySecret) },
      signal: AbortSignal.timeout(15_000),
    },
  );
  const json = (await response.json().catch(() => null)) as
    | {
        id?: string;
        order_id?: string | null;
        amount?: number;
        currency?: string;
        status?: string;
      }
    | null;
  if (!response.ok || !json?.id) {
    throw new Error(`Razorpay payment lookup failed (${response.status}).`);
  }
  return {
    id: String(json.id),
    order_id: json.order_id ? String(json.order_id) : null,
    amount: Number(json.amount ?? 0),
    currency: String(json.currency ?? ''),
    status: String(json.status ?? ''),
  };
}

export async function captureRazorpayPayment(
  paymentId: string,
  amount: number,
  currency: string,
): Promise<boolean> {
  const { keyId, keySecret, configured } = getRazorpayConfig();
  if (!configured) return false;
  const response = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/capture`,
    {
      method: 'POST',
      headers: {
        Authorization: basicAuth(keyId, keySecret),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ amount, currency }),
      signal: AbortSignal.timeout(15_000),
    },
  );
  return response.ok;
}

function timingSafeHexEqual(expected: string, provided: string): boolean {
  const normalized = provided.trim().toLowerCase();
  if (!normalized || normalized.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(normalized));
  } catch {
    return false;
  }
}

export function verifyRazorpayPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string,
  keySecret: string,
): boolean {
  if (!razorpayOrderId || !razorpayPaymentId || !signature || !keySecret) return false;
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
  return timingSafeHexEqual(expected, signature);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string,
  webhookSecret: string,
): boolean {
  if (!rawBody || !signature || !webhookSecret) return false;
  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');
  return timingSafeHexEqual(expected, signature);
}
