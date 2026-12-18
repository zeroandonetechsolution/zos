import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import type { NextResponse } from 'next/server';
import { zosQuery } from '@/lib/zos/db';
import { hashPassword, randomToken, sha256, verifyPasswordHash } from '@/lib/zos/password';

export const STORE_SESSION_COOKIE = 'store_session';
const SESSION_TTL_DAYS = 7;
const PASSWORD_MIN_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface StoreCustomer {
  id: number;
  email: string;
  fullName: string;
}

export interface StoreSession {
  customer: StoreCustomer;
  sessionId: string;
}

export class StoreAuthError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = 'StoreAuthError';
    this.code = code;
    this.status = status;
  }
}

export function normalizeStoreEmail(email: unknown): string {
  return String(email ?? '').trim().toLowerCase();
}

function cleanDisplayName(value: unknown): string {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function validateStoreRegistration(input: {
  fullName?: unknown;
  email?: unknown;
  password?: unknown;
}) {
  const fullName = cleanDisplayName(input.fullName);
  const email = normalizeStoreEmail(input.email);
  const password = String(input.password ?? '');

  if (fullName.length < 2 || fullName.length > 120) {
    throw new StoreAuthError('VALIDATION_ERROR', 'Please enter your full name.', 400);
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    throw new StoreAuthError('VALIDATION_ERROR', 'Please enter a valid email address.', 400);
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new StoreAuthError(
      'VALIDATION_ERROR',
      `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`,
      400,
    );
  }
  if (password.length > 200) {
    throw new StoreAuthError('VALIDATION_ERROR', 'Password is too long.', 400);
  }

  return { fullName, email, password };
}

export async function registerStoreCustomer(input: {
  fullName?: unknown;
  email?: unknown;
  password?: unknown;
}): Promise<StoreCustomer> {
  const { fullName, email, password } = validateStoreRegistration(input);
  const { hash, salt } = await hashPassword(password, 600000);
  try {
    const result = await zosQuery<{ id: number; email: string; full_name: string }>(
      `INSERT INTO store_customers (email, full_name, password_hash, password_salt, account_status, created_at, updated_at)
       VALUES ($1,$2,$3,$4,'active',now(),now())
       RETURNING id, email, full_name`,
      [email, fullName, hash, salt],
    );
    const row = result.rows[0];
    return { id: Number(row.id), email: row.email, fullName: row.full_name };
  } catch (err) {
    if (
      err &&
      typeof err === 'object' &&
      (err as { code?: string }).code === '23505'
    ) {
      throw new StoreAuthError(
        'EMAIL_IN_USE',
        'An account with this email already exists. Please sign in instead.',
        409,
      );
    }
    throw err;
  }
}

export async function authenticateStoreCustomer(
  emailInput: unknown,
  passwordInput: unknown,
): Promise<StoreCustomer | null> {
  const email = normalizeStoreEmail(emailInput);
  const password = String(passwordInput ?? '');
  if (!email || !password || email.length > 254) return null;

  const result = await zosQuery<{
    id: number;
    email: string;
    full_name: string;
    password_hash: string;
    password_salt: string;
    account_status: string;
  }>(
    `SELECT id, email, full_name, password_hash, password_salt, account_status
     FROM store_customers WHERE lower(email)=lower($1) LIMIT 1`,
    [email],
  );
  const row = result.rows[0];
  if (!row || row.account_status !== 'active') return null;

  const valid = await verifyPasswordHash(password, row.password_hash, row.password_salt);
  if (!valid) return null;

  await zosQuery(
    `UPDATE store_customers SET last_login_at=now(), updated_at=now() WHERE id=$1`,
    [row.id],
  ).catch(() => {});

  return { id: Number(row.id), email: row.email, fullName: row.full_name };
}

export async function createStoreCustomerSession(
  customerId: number,
  meta?: { ip?: string | null; userAgent?: string | null },
): Promise<{ token: string; expiresAt: Date; sessionId: string }> {
  const token = randomToken(32);
  const tokenHash = sha256(token);
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);
  await zosQuery(
    `INSERT INTO store_customer_sessions
       (id, customer_id, token_hash, expires_at, ip, user_agent, created_at, last_seen_at)
     VALUES ($1,$2,$3,$4,$5,$6,now(),now())`,
    [
      sessionId,
      customerId,
      tokenHash,
      expiresAt.toISOString(),
      meta?.ip ? meta.ip.slice(0, 64) : null,
      meta?.userAgent ? meta.userAgent.slice(0, 300) : null,
    ],
  );
  return { token, expiresAt, sessionId };
}

function parseSessionTokenFromCookieHeader(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(
    new RegExp(`(?:^|; )${STORE_SESSION_COOKIE}=([^;]+)`),
  );
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

async function sessionFromToken(token: string | null): Promise<StoreSession | null> {
  if (!token) return null;
  try {
    const result = await zosQuery<{
      id: string;
      customer_id: number;
      expires_at: string | Date;
      revoked_at: string | Date | null;
      email: string;
      full_name: string;
      account_status: string;
    }>(
      `SELECT s.id, s.customer_id, s.expires_at, s.revoked_at,
              c.email, c.full_name, c.account_status
       FROM store_customer_sessions s
       JOIN store_customers c ON c.id = s.customer_id
       WHERE s.token_hash=$1
       LIMIT 1`,
      [sha256(token)],
    );
    const row = result.rows[0];
    if (!row) return null;
    if (row.revoked_at) return null;
    if (row.account_status !== 'active') return null;
    if (new Date(row.expires_at).getTime() <= Date.now()) return null;

    zosQuery(
      `UPDATE store_customer_sessions SET last_seen_at=now()
       WHERE token_hash=$1 AND revoked_at IS NULL`,
      [sha256(token)],
    ).catch(() => {});

    return {
      customer: {
        id: Number(row.customer_id),
        email: row.email,
        fullName: row.full_name,
      },
      sessionId: row.id,
    };
  } catch {
    return null;
  }
}

export async function getStoreSession(): Promise<StoreSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(STORE_SESSION_COOKIE)?.value ?? null;
    return sessionFromToken(token);
  } catch {
    return null;
  }
}

export async function getStoreSessionFromRequest(
  request: Request,
): Promise<StoreSession | null> {
  const token = parseSessionTokenFromCookieHeader(request.headers.get('cookie'));
  return sessionFromToken(token);
}

export async function revokeStoreSession(token: string | null) {
  if (!token) return;
  await zosQuery(
    `UPDATE store_customer_sessions
     SET revoked_at=now()
     WHERE token_hash=$1 AND revoked_at IS NULL`,
    [sha256(token)],
  ).catch(() => {});
}

export function getStoreSessionTokenFromRequest(request: Request): string | null {
  return parseSessionTokenFromCookieHeader(request.headers.get('cookie'));
}

export function setStoreSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: Date,
) {
  response.cookies.set(STORE_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export function clearStoreSessionCookie(response: NextResponse) {
  response.cookies.set(STORE_SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export function getSafeStoreRedirect(next: string | null | undefined): string {
  if (!next) return '/store/library';
  if (!next.startsWith('/store')) return '/store/library';
  if (next.startsWith('//') || next.includes('://')) return '/store/library';
  if (/[\r\n]/.test(next)) return '/store/library';
  if (next.startsWith('/store/login') || next.startsWith('/store/register')) {
    return '/store/library';
  }
  return next;
}

export function isSameOriginStoreRequest(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
