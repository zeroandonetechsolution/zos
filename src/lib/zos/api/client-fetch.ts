'use client';

const CSRF_COOKIE = 'zos_csrf';
const CSRF_HEADER = 'x-zos-csrf';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

async function ensureCsrfToken(): Promise<string | null> {
  const existing = readCookie(CSRF_COOKIE);
  if (existing) return existing;
  try {
    const res = await fetch('/api/zos/v1/csrf', { credentials: 'include' });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.data?.csrfToken ?? readCookie(CSRF_COOKIE);
  } catch {
    return null;
  }
}

/**
 * Fetch wrapper for ZOS mutations. Attaches the double-submit CSRF token so
 * proprietary ZOS write endpoints can reject cross-site requests.
 */
export async function zosMutate(input: string, init: RequestInit = {}): Promise<Response> {
  const token = await ensureCsrfToken();
  const headers = new Headers(init.headers);
  if (token) headers.set(CSRF_HEADER, token);
  const isFormData = typeof FormData !== 'undefined' && init.body instanceof FormData;
  if (init.body && !isFormData && !headers.has('content-type')) headers.set('content-type', 'application/json');
  return fetch(input, { ...init, headers, credentials: 'include' });
}
