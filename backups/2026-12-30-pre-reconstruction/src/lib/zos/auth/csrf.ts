import crypto from 'node:crypto';

export const ZOS_CSRF_COOKIE = 'zos_csrf';
export const ZOS_CSRF_HEADER = 'x-zos-csrf';

export function createZosCsrfToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function isZosSafeMethod(method: string): boolean {
  return ['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase());
}

export function validateZosCsrf(request: Request): boolean {
  if (isZosSafeMethod(request.method)) return true;

  const origin = request.headers.get('origin');
  if (origin) {
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    if (!host) return false;
    try {
      if (new URL(origin).host !== host) return false;
    } catch {
      return false;
    }
  }

  const header = request.headers.get(ZOS_CSRF_HEADER);
  if (!header) return false;
  const cookie = request.headers.get('cookie') ?? '';
  const match = cookie.match(new RegExp(`(?:^|; )${ZOS_CSRF_COOKIE}=([^;]+)`));
  const cookieValue = match ? decodeURIComponent(match[1]) : null;
  if (!cookieValue || header.length !== cookieValue.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(header), Buffer.from(cookieValue));
  } catch {
    return false;
  }
}
