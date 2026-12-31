import { NextRequest } from 'next/server';
import { jsonError, jsonOk } from '@/lib/zos/auth';
import { getClientIp } from '@/lib/security/rate-limit';
import { checkSharedRateLimit } from '@/lib/zos/rate-limit';
import {
  authenticateStoreCustomer,
  createStoreCustomerSession,
  isSameOriginStoreRequest,
  setStoreSessionCookie,
} from '@/lib/store/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  if (!isSameOriginStoreRequest(req)) {
    return jsonError('ORIGIN_NOT_ALLOWED', 'Request origin is not allowed.', 403);
  }

  const ip = getClientIp(req.headers);
  const limit = await checkSharedRateLimit(
    `store-login:${ip}`,
    10,
    15 * 60 * 1000,
    { failClosed: true },
  );
  if (!limit.allowed) {
    return jsonError('RATE_LIMITED', 'Too many login attempts. Please wait and try again.', 429);
  }

  const body = await req.json().catch(() => null) as {
    email?: string;
    password?: string;
  } | null;
  if (!body?.email || !body?.password) {
    return jsonError('VALIDATION_ERROR', 'Email and password are required.', 400);
  }

  const customer = await authenticateStoreCustomer(body.email, body.password);
  if (!customer) {
    return jsonError('INVALID_CREDENTIALS', 'Invalid email or password.', 401);
  }

  const session = await createStoreCustomerSession(customer.id, {
    ip,
    userAgent: req.headers.get('user-agent'),
  });
  const response = jsonOk({ customer });
  setStoreSessionCookie(response, session.token, session.expiresAt);
  return response;
}
