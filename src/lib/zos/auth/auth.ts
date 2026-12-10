import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { zosQuery } from '../database/db';
import { randomToken, sha256, verifyPasswordHash } from './password';
import { getNumericSetting } from '../settings';
import { type ControlRoomPermission, getControlRoomPermissions, isPrivilegedRole, normalizeControlRoomRole, type ControlRoomRole } from '../governance/rbac';

export const ZOS_SESSION_COOKIE = 'zos_session';
const SESSION_IDLE_MINUTES = 60;
const SESSION_ABSOLUTE_HOURS = 24 * 7;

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
  absolute_expires_at: Date | null;
  last_seen_at: Date | null;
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
  // Schema is migration-managed (0001/0003). Runtime DDL intentionally disabled.
  return;
}

function sessionClientMeta(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
  const ua = req.headers.get('user-agent')?.slice(0, 300) || null;
  return { ip, ua };
}

export async function createSession(userId: number, req: NextRequest, mfaVerified: boolean): Promise<{ token: string; expiresAt: Date; sessionId: string }> {
  await ensureZosTables();
  const token = randomToken(32);
  const tokenHash = sha256(token);
  const idleMinutes = await getNumericSetting('session_idle_timeout_minutes', SESSION_IDLE_MINUTES);
  const absoluteHours = await getNumericSetting('session_absolute_timeout_hours', SESSION_ABSOLUTE_HOURS);
  const now = Date.now();
  const idleExpiresAt = new Date(now + idleMinutes * 60 * 1000);
  const absoluteExpiresAt = new Date(now + absoluteHours * 3600 * 1000);
  const expiresAt = idleExpiresAt < absoluteExpiresAt ? idleExpiresAt : absoluteExpiresAt;
  const { ip, ua } = sessionClientMeta(req);
  const sessionId = crypto.randomUUID();
  await zosQuery(
    `INSERT INTO zos_sessions (id, user_id, token_hash, expires_at, absolute_expires_at, ip, user_agent, mfa_verified, last_mfa_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [sessionId, userId, tokenHash, expiresAt.toISOString(), absoluteExpiresAt.toISOString(), ip, ua, mfaVerified, mfaVerified ? new Date().toISOString() : null],
  );
  return { token, expiresAt, sessionId };
}

export async function rotateSession(existingToken: string, req: NextRequest): Promise<{ token: string; expiresAt: Date; sessionId: string } | null> {
  await ensureZosTables();
  const tokenHash = sha256(existingToken);
  const existing = await zosQuery<ZosSessionRecord & { account_status: string }>(
    `SELECT s.id,s.user_id,s.expires_at,s.absolute_expires_at,s.last_seen_at,s.revoked_at,s.mfa_verified,s.ip,s.user_agent,u.account_status
     FROM zos_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 LIMIT 1`,
    [tokenHash],
  );
  const row = existing.rows[0] as (ZosSessionRecord & { account_status: string }) | undefined;
  if (!row || row.revoked_at || row.account_status !== 'active') return null;
  const now = Date.now();
  const abs = row.absolute_expires_at ? new Date(row.absolute_expires_at).getTime() : now;
  if (abs < now || new Date(row.expires_at).getTime() < now) return null;
  const next = await createSession(Number(row.user_id), req, Boolean(row.mfa_verified));
  await zosQuery(`UPDATE zos_sessions SET revoked_at=now(), revoked_reason='rotated', rotated_at=now() WHERE id=$1 AND revoked_at IS NULL`, [row.id]);
  return next;
}

export async function revokeSessionByToken(token: string, reason = 'logout') {
  await ensureZosTables();
  await zosQuery(`UPDATE zos_sessions SET revoked_at=now(), revoked_reason=$2 WHERE token_hash=$1 AND revoked_at IS NULL`, [sha256(token), reason]);
}

export async function revokeAllUserSessions(userId: number, reason = 'logout_all', exceptSessionId?: string) {
  await ensureZosTables();
  if (exceptSessionId) {
    await zosQuery(`UPDATE zos_sessions SET revoked_at=now(), revoked_reason=$2 WHERE user_id=$1 AND revoked_at IS NULL AND id <> $3`, [userId, reason, exceptSessionId]);
    return;
  }
  await zosQuery(`UPDATE zos_sessions SET revoked_at=now(), revoked_reason=$2 WHERE user_id=$1 AND revoked_at IS NULL`, [userId, reason]);
}

async function readSessionToken(req?: Request): Promise<string | null> {
  try {
    if (req) {
      const cookie = req.headers.get('cookie') || '';
      const match = cookie.match(new RegExp(`(?:^|; )${ZOS_SESSION_COOKIE}=([^;]+)`));
      if (match?.[1]) return decodeURIComponent(match[1]);
    }
  } catch {}
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ZOS_SESSION_COOKIE)?.value;
    if (token) return token;
  } catch {}
  try {
    const h = await (await import('next/headers')).headers();
    const cookie = h.get('cookie') || '';
    const match = cookie.match(new RegExp(`(?:^|; )${ZOS_SESSION_COOKIE}=([^;]+)`));
    if (match?.[1]) return decodeURIComponent(match[1]);
  } catch {}
  return null;
}

export async function getZosSession(req?: Request): Promise<ZosSession | null> {
  try {
    await ensureZosTables();
    const token = await readSessionToken(req);
    if (!token) return null;
    const tokenHash = sha256(token);
    const res = await zosQuery<ZosSessionRecord & { email: string; full_name: string; role: string; account_status: string; mfa_enabled: boolean }>(
      `SELECT s.id, s.user_id, s.expires_at, s.absolute_expires_at, s.last_seen_at, s.revoked_at, s.mfa_verified, s.ip, s.user_agent,
              u.email, u.full_name, u.role, u.account_status, COALESCE(u.mfa_enabled,false) as mfa_enabled
       FROM zos_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 LIMIT 1`,
      [tokenHash],
    );
    const row = res.rows[0] as (ZosSessionRecord & { email: string; full_name: string; role: string; account_status: string; mfa_enabled: boolean }) | undefined;
    if (!row) return null;
    if (row.revoked_at) return null;
    const now = Date.now();
    const idleMs = (await getNumericSetting('session_idle_timeout_minutes', SESSION_IDLE_MINUTES)) * 60 * 1000;
    const lastSeen = row.last_seen_at ? new Date(row.last_seen_at).getTime() : 0;
    if (lastSeen && now - lastSeen > idleMs) {
      await zosQuery(`UPDATE zos_sessions SET revoked_at=now(), revoked_reason='idle_timeout' WHERE id=$1 AND revoked_at IS NULL`, [row.id]).catch(() => {});
      return null;
    }
    if (new Date(row.expires_at).getTime() < now) return null;
    if (row.absolute_expires_at && new Date(row.absolute_expires_at).getTime() < now) {
      await zosQuery(`UPDATE zos_sessions SET revoked_at=now(), revoked_reason='absolute_timeout' WHERE id=$1 AND revoked_at IS NULL`, [row.id]).catch(() => {});
      return null;
    }
    if (row.account_status !== 'active') return null;
    const role = normalizeControlRoomRole(row.role);
    if (!role) return null;
    const permissions = getControlRoomPermissions(row.role);
    const mfaEnabled = Boolean(row.mfa_enabled);
    const requiresMfa = mfaEnabled && isPrivilegedRole(row.role) && !row.mfa_verified;
    const idleMinutes = await getNumericSetting('session_idle_timeout_minutes', SESSION_IDLE_MINUTES);
    const absolute = row.absolute_expires_at ? new Date(row.absolute_expires_at) : null;
    const rolling = new Date(now + idleMinutes * 60 * 1000);
    const nextExpiry = absolute && rolling > absolute ? absolute : rolling;
    // touch last_seen_at + rolling idle expiry (absolute max still enforced)
    zosQuery(`UPDATE zos_sessions SET last_seen_at=now(), expires_at=$2 WHERE token_hash=$1 AND revoked_at IS NULL`, [tokenHash, nextExpiry.toISOString()]).catch(() => {});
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

export async function authenticateUser(username: string, password: string): Promise<{ ok: true; user: ZosUser } | { ok: false; reason: string } > {
  await ensureZosTables();
  const res = await zosQuery<ZosUser>(`SELECT id,email,full_name,role,account_status,COALESCE(mfa_enabled,false) as mfa_enabled,hash,salt,COALESCE(login_attempts,0) as login_attempts,lock_until FROM users WHERE lower(username)=lower($1) LIMIT 1`, [username]);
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

export async function requireZosSession(req?: NextRequest): Promise<ZosSession | NextResponse> {
  const session = await getZosSession(req);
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
