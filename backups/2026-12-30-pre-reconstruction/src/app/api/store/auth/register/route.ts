import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/zos/auth';
import { getClientIp } from '@/lib/security/rate-limit';
import { checkSharedRateLimit } from '@/lib/zos/rate-limit';
import {
  createStoreCustomerSession,
  isSameOriginStoreRequest,
  registerStoreCustomer,
  setStoreSessionCookie,
  StoreAuthError,
} from '@/lib/store/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isSameOriginStoreRequest(req)) {
    return jsonError('ORIGIN_NOT_ALLOWED', 'Request origin is not allowed.', 403);
  }

  const ip = getClientIp(req.headers);
  const limit = await checkSharedRateLimit(
    `store-register:${ip}`,
    10,
    15 * 60 * 1000,
    { failClosed: false },
  );
  if (!limit.allowed) {
    return jsonError('RATE_LIMITED', 'Too many attempts. Please try again later.', 429);
  }

  const body = await req.json().catch(() => null) as {
    fullName?: string;
    email?: string;
    password?: string;
  } | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid request body.', 400);

  try {
    const customer = await registerStoreCustomer(body);
    const session = await createStoreCustomerSession(customer.id, {
      ip,
      userAgent: req.headers.get('user-agent'),
    });
    const response = jsonOk({ customer }, 201);
    setStoreSessionCookie(response, session.token, session.expiresAt);
    return response;
  } catch (err) {
    if (err instanceof StoreAuthError) {
      return jsonError(err.code, err.message, err.status);
    }
    console.error('[STORE_REGISTER_ERROR]', err instanceof Error ? err.message : 'unknown');
    return jsonError('REGISTRATION_FAILED', 'Unable to create your account. Please try again.', 500);
  }
}
