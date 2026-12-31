import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

const RATE_LIMIT_API_MAX = Number(process.env.RATE_LIMIT_API_MAX ?? 120);
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);

function apiError(code: string, message: string, status: number, retryAfterSeconds?: number): NextResponse {
  const res = NextResponse.json({ data: null, error: { code, message } }, { status });
  if (retryAfterSeconds) {
    res.headers.set('Retry-After', String(retryAfterSeconds));
    res.headers.set('X-RateLimit-Remaining', '0');
  }
  return res;
}

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const ip = getClientIp(request.headers);


  // Rate-limit public API
  if (pathname.startsWith('/api/v1/')) {
    const rl = checkRateLimit(`api:${ip}`, RATE_LIMIT_API_MAX, RATE_LIMIT_WINDOW_MS);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: { code: 'RATE_LIMITED', message: 'API rate limit exceeded.' } },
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

  // Retired CMS/content APIs
  if (pathname.startsWith('/api/zos/v1/content') || pathname.startsWith('/api/media/file') || pathname.startsWith('/api/control/v1/')) {
    return new NextResponse(JSON.stringify({ data: null, error: { code: 'NOT_FOUND', message: 'Not found.' } }), { status: 404, headers: { 'Content-Type': 'application/json' } });
  }

  // ZOS API: require auth cookie presence (full authz in route handlers)
  if (pathname.startsWith('/api/zos/v1/')) {
    const rl = checkRateLimit(`control-api:${ip}`, RATE_LIMIT_API_MAX, RATE_LIMIT_WINDOW_MS);
    if (!rl.allowed) return apiError('RATE_LIMITED', 'Rate limit exceeded.', 429, rl.retryAfterSeconds);
    // allow unauthenticated endpoints required for login/infra checks
    if (pathname === '/api/zos/v1/auth/login' || pathname === '/api/zos/v1/health/ready') return NextResponse.next();
    const hasToken = request.cookies.has('zos_session');
    if (!hasToken) return apiError('UNAUTHORIZED', 'Authentication required.', 401);
  }

  // ZOS Studio pages: redirect unauthenticated users to login (server layout also enforces)
  if (pathname.startsWith('/zos') && !pathname.startsWith('/zos/login')) {
    if (pathname === '/zos/website' || pathname.startsWith('/zos/website/')) {
      return new NextResponse('Not Found', { status: 404 });
    }
    const hasToken = request.cookies.has('zos_session');
    if (!hasToken) {
      const url = request.nextUrl.clone();
      url.pathname = '/zos/login';
      const next = pathname.startsWith('/zos/') ? pathname : '/zos/dashboard';
      url.searchParams.set('next', next);
      return NextResponse.redirect(url);
    }
  }

  // Legacy Control Room pages: compatibility redirect to ZOS Studio
  if (pathname === '/control-room' || pathname.startsWith('/control-room/')) {
    const url = request.nextUrl.clone();
    if (pathname === '/control-room/login') {
      url.pathname = '/zos/login';
      return NextResponse.redirect(url);
    }
    const hasToken = request.cookies.has('zos_session');
    if (!hasToken) {
      url.pathname = '/zos/login';
      const next = pathname.replace('/control-room', '/zos');
      url.searchParams.set('next', next.startsWith('/zos/') ? next : '/zos/dashboard');
      return NextResponse.redirect(url);
    }
    url.pathname = pathname.replace('/control-room', '/zos');
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();


  if (pathname.startsWith('/zos') || pathname.startsWith('/control-room')) {
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  }

  return response;
}

export const config = {
  matcher: [
    '/api/v1/:path*',
    '/api/control/v1/:path*',
    '/api/zos/v1/:path*',
    '/control-room/:path*',
    '/zos/:path*',
    '/zos',
  ],
};
