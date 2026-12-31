import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosSession } from '@/lib/zos/auth';
import { createZosCsrfToken, ZOS_CSRF_COOKIE } from '@/lib/zos/csrf';

export async function GET(req: NextRequest) {
  const session = await requireZosSession(req);
  if (session instanceof Response) return session;
  const token = createZosCsrfToken();
  const res = jsonOk({ csrfToken: token });
  res.cookies.set(ZOS_CSRF_COOKIE, token, {
    httpOnly: false,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
  return res;
}

export async function POST() {
  return jsonError('METHOD_NOT_ALLOWED', 'Use GET to obtain a CSRF token.', 405);
}
