import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { zosQuery } from './db';
import { randomToken, sha256, verifyPasswordHash } from './password';
import { getNumericSetting } from './settings';
import { type ControlRoomPermission, getControlRoomPermissions, isPrivilegedRole, normalizeControlRoomRole, type ControlRoomRole } from '@/lib/control-room/rbac';

export const ZOS_SESSION_COOKIE = 'zos_session';
const SESSION_TTL_HOURS = 12;

export interface ZosUser {
  id: number;
  email: string;
  full_name: string;
  role: string;
  account_status: string;
  mfa_enabled: boolean;
  hash: string | null;
  salt: string | null;
  login_attempts: number;
  lock_until: Date | null;
}

export interface ZosSessionRecord {
  id: string;
  user_id: number;
  expires_at: Date;
  revoked_at: Date | null;
  mfa_verified: boolean;
  ip: string | null;
  user_agent: string | null;
}

export interface ZosSession {
  user: { id: number; email: string; fullName: string; role: ControlRoomRole; accountStatus: string; mfaEnabled: boolean };
  role: ControlRoomRole;
  permissions: ControlRoomPermission[];
  requiresMfa: boolean;
  sessionId: string;
}

export async function ensureZosTables() {
  await zosQuery(`
    CREATE TABLE IF NOT EXISTS zos_sessions (
      id text PRIMARY KEY,
      user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash text NOT NULL UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now(),
      last_seen_at timestamptz NOT NULL DEFAULT now(),
      expires_at timestamptz NOT NULL,
      revoked_at timestamptz,
      ip text,
      user_agent text,
      mfa_verified boolean NOT NULL DEFAULT false
    );
    CREATE INDEX IF NOT EXISTS zos_sessions_user_idx ON zos_sessions(user_id);
    CREATE INDEX IF NOT EXISTS zos_sessions_expires_idx ON zos_sessions(expires_at);
  `);
  await zosQuery(`
    CREATE TABLE IF NOT EXISTS zos_audit_log (
      id bigserial PRIMARY KEY,
      created_at timestamptz NOT NULL DEFAULT now(),
      actor_id integer REFERENCES users(id) ON DELETE SET NULL,
      actor_email text,
      actor_role text,
      action text NOT NULL,
      resource_type text,
      resource_id text,
      summary text,
      request_id text,
      ip text,
      metadata jsonb
    );
    CREATE INDEX IF NOT EXISTS zos_audit_created_idx ON zos_audit_log(created_at DESC);
  `);
}

export async function createSession(userId: number, req: NextRequest, mfaVerified: boolean): Promise<{ token: string; expiresAt: Date }> {
  await ensureZosTables();
  const token = randomToken(32);
  const tokenHash = sha256(token);
  const ttlHours = await getNumericSetting('session_ttl_hours', SESSION_TTL_HOURS);
  const expiresAt = new Date(Date.now() + ttlHours * 3600 * 1000);
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
  const ua = req.headers.get('user-agent')?.slice(0, 300) || null;
  await zosQuery(
    `INSERT INTO zos_sessions (id, user_id, token_hash, expires_at, ip, user_agent, mfa_verified) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
    [crypto.randomUUID(), userId, tokenHash, expiresAt.toISOString(), ip, ua, mfaVerified],
  );
  return { token, expiresAt };
}

export async function revokeSessionByToken(token: string) {
  await ensureZosTables();
  await zosQuery(`UPDATE zos_sessions SET revoked_at=now() WHERE token_hash=$1 AND revoked_at IS NULL`, [sha256(token)]);
}

export async function getZosSession(): Promise<ZosSession | null> {
  try {
    await ensureZosTables();
    const cookieStore = await cookies();
    const token = cookieStore.get(ZOS_SESSION_COOKIE)?.value;
    if (!token) return null;
    const tokenHash = sha256(token);
    const res = await zosQuery<ZosSessionRecord & { email: string; full_name: string; role: string; account_status: string; mfa_enabled: boolean }>(
      `SELECT s.id, s.user_id, s.expires_at, s.revoked_at, s.mfa_verified, s.ip, s.user_agent,
              u.email, u.full_name, u.role, u.account_status, COALESCE(u.mfa_enabled,false) as mfa_enabled
       FROM zos_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 LIMIT 1`,
      [tokenHash],
    );
    const row = res.rows[0] as (ZosSessionRecord & { email: string; full_name: string; role: string; account_status: string; mfa_enabled: boolean }) | undefined;
    if (!row) return null;
    if (row.revoked_at) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) return null;
    if (row.account_status !== 'active') return null;
    const role = normalizeControlRoomRole(row.role);
    if (!role) return null;
    const permissions = getControlRoomPermissions(row.role);
    const mfaEnabled = Boolean(row.mfa_enabled);
    const requiresMfa = mfaEnabled && isPrivilegedRole(row.role) && !row.mfa_verified;
    // touch last_seen_at best-effort
    zosQuery(`UPDATE zos_sessions SET last_seen_at=now() WHERE token_hash=$1`, [tokenHash]).catch(() => {});
    return {
      user: { id: Number(row.user_id), email: row.email, fullName: row.full_name, role, accountStatus: row.account_status, mfaEnabled },
      role,
      permissions,
      requiresMfa,
      sessionId: row.id,
    };
  } catch {
    return null;
  }
}

export function sessionHasPermission(session: ZosSession | null, permission: ControlRoomPermission): boolean {
  if (!session) return false;
  if (session.requiresMfa) return false;
  return session.permissions.includes(permission);
}

export async function authenticateUser(email: string, password: string): Promise<{ ok: true; user: ZosUser } | { ok: false; reason: string } > {
  await ensureZosTables();
  const res = await zosQuery<ZosUser>(`SELECT id,email,full_name,role,account_status,COALESCE(mfa_enabled,false) as mfa_enabled,hash,salt,COALESCE(login_attempts,0) as login_attempts,lock_until FROM users WHERE lower(email)=lower($1) LIMIT 1`, [email]);
  const user = res.rows[0] as ZosUser | undefined;
  if (!user || !user.hash || !user.salt) return { ok: false, reason: 'Invalid credentials.' };
  if (user.lock_until && new Date(user.lock_until).getTime() > Date.now()) return { ok: false, reason: 'Account is temporarily locked. Try again later.' };
  if (user.account_status !== 'active') return { ok: false, reason: 'Account is not active.' };
  const valid = await verifyPasswordHash(password, user.hash, user.salt);
  if (!valid) {
    await zosQuery(`UPDATE users SET login_attempts=COALESCE(login_attempts,0)+1, lock_until = CASE WHEN COALESCE(login_attempts,0)+1 >= 10 THEN now() + interval '15 minutes' ELSE lock_until END WHERE id=$1`, [user.id]);
    return { ok: false, reason: 'Invalid credentials.' };
  }
  await zosQuery(`UPDATE users SET login_attempts=0, lock_until=NULL, last_login_at=now() WHERE id=$1`, [user.id]);
  return { ok: true, user };
}

export async function zosAudit(entry: { actor?: { id?: number; email?: string; role?: string } | null; action: string; resourceType?: string; resourceId?: string; summary?: string; requestId?: string; ip?: string | null; metadata?: Record<string, unknown> }) {
  try {
    await ensureZosTables();
    await zosQuery(
      `INSERT INTO zos_audit_log (actor_id, actor_email, actor_role, action, resource_type, resource_id, summary, request_id, ip, metadata) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [entry.actor?.id ?? null, entry.actor?.email ?? null, entry.actor?.role ?? null, entry.action, entry.resourceType ?? null, entry.resourceId ?? null, entry.summary ?? null, entry.requestId ?? null, entry.ip ?? null, entry.metadata ? JSON.stringify(entry.metadata) : null],
    );
  } catch { /* never break app on audit */ }
}

export function jsonOk<T>(data: T, status = 200) { return NextResponse.json({ data, error: null }, { status }); }
export function jsonError(code: string, message: string, status: number) { return NextResponse.json({ data: null, error: { code, message } }, { status }); }

export async function requireZosSession(_req?: NextRequest): Promise<ZosSession | NextResponse> {
  const session = await getZosSession();
  if (!session) return jsonError('UNAUTHORIZED', 'Authentication required.', 401);
  return session;
}

export async function requireZosPermission(req: NextRequest, permission: ControlRoomPermission): Promise<ZosSession | NextResponse> {
  const sessionOrRes = await requireZosSession(req);
  if (sessionOrRes instanceof NextResponse) return sessionOrRes;
  if (sessionOrRes.requiresMfa) return jsonError('MFA_REQUIRED', 'MFA verification required.', 403);
  if (!sessionOrRes.permissions.includes(permission)) {
    await zosAudit({ actor: { id: sessionOrRes.user.id, email: sessionOrRes.user.email, role: sessionOrRes.role }, action: 'access.denied', resourceType: 'api', resourceId: new URL(req.url).pathname, summary: `Denied ${permission}`, ip: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null, metadata: { permission } });
    return jsonError('FORBIDDEN', 'Permission denied.', 403);
  }
  return sessionOrRes;
}
