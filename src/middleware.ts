import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

const RATE_LIMIT_LOGIN_MAX = Number(process.env.RATE_LIMIT_LOGIN_MAX ?? 5);
const RATE_LIMIT_API_MAX = Number(process.env.RATE_LIMIT_API_MAX ?? 120);
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const ip = getClientIp(request.headers);

  // Rate-limit Payload CMS login endpoint
  if (pathname === '/api/cms/users/login' && request.method === 'POST') {
    const rl = checkRateLimit(`login:${ip}`, RATE_LIMIT_LOGIN_MAX, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { errors: [{ message: 'Too many login attempts. Please wait 15 minutes.' }] },
        {
          status: 429,
          headers: {
            'Retry-After': String(rl.retryAfterSeconds),
            'X-RateLimit-Remaining': '0',
          },
        },
      );
    }
  }

  // Rate-limit public API
  if (pathname.startsWith('/api/v1/')) {
    const rl = checkRateLimit(`api:${ip}`, RATE_LIMIT_API_MAX, RATE_LIMIT_WINDOW_MS);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'API rate limit exceeded.' },
        {
          status: 429,
          headers: {
            'Retry-After': String(rl.retryAfterSeconds),
            'X-RateLimit-Remaining': '0',
          },
        },
      );
    }
  }

  // Block /admin path (redirect to CMS studio in page component)
  // Allow through — the page.tsx handles the redirect server-side

  const response = NextResponse.next();

  // Additional security headers for CMS routes
  if (pathname.startsWith('/cms-studio')) {
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  }

  return response;
}

export const config = {
  matcher: [
    '/api/cms/users/login',
    '/api/v1/:path*',
    '/admin',
    '/cms-studio/:path*',
  ],
};
