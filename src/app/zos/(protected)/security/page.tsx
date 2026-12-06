import { headers } from 'next/headers';
import { getControlRoomSession } from '@/lib/control-room/auth';
import { requirePermission } from '@/lib/control-room/guards';
import { zosQuery } from '@/lib/zos/db';
import { SecurityConsole } from '@/components/control-room/SecurityConsole';

export const dynamic = 'force-dynamic';

function iso(value: unknown): string | null {
  if (value == null) return null;
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export default async function ZosSecurityPage() {
  const session = await getControlRoomSession(await headers());
  requirePermission(session, 'security.read');

  const users = (await zosQuery<Record<string, unknown>>(
    `SELECT id, full_name, email, role, account_status, department, COALESCE(mfa_enabled,false) AS mfa_enabled,
            last_login_at, COALESCE(login_attempts,0) AS login_attempts, lock_until
     FROM users ORDER BY id ASC LIMIT 200`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }))).rows;

  const sessions = (await zosQuery<Record<string, unknown>>(
    `SELECT s.id, s.user_id, u.email, u.full_name, u.role, s.created_at, s.last_seen_at, s.expires_at,
            (s.revoked_at IS NOT NULL) AS revoked, s.mfa_verified, s.ip, s.user_agent
     FROM zos_sessions s JOIN users u ON u.id=s.user_id
     ORDER BY s.last_seen_at DESC NULLS LAST LIMIT 200`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }))).rows;

  const audits = (await zosQuery<Record<string, unknown>>(
    `SELECT id, created_at, actor_email, actor_role, action, resource_type, summary, ip
     FROM zos_audit_log ORDER BY created_at DESC LIMIT 200`,
  ).catch(() => ({ rows: [] as Array<Record<string, unknown>> }))).rows;

  return (
    <SecurityConsole
      users={users.map((u) => ({
        id: Number(u.id),
        full_name: String(u.full_name ?? ''),
        email: String(u.email ?? ''),
        role: String(u.role ?? ''),
        account_status: String(u.account_status ?? 'active'),
        department: u.department == null ? null : String(u.department),
        mfa_enabled: Boolean(u.mfa_enabled),
        last_login_at: iso(u.last_login_at),
        login_attempts: Number(u.login_attempts ?? 0),
        lock_until: iso(u.lock_until),
      }))}
      sessions={sessions.map((s) => ({
        id: String(s.id),
        user_id: Number(s.user_id),
        email: String(s.email ?? ''),
        full_name: String(s.full_name ?? ''),
        role: String(s.role ?? ''),
        created_at: iso(s.created_at),
        last_seen_at: iso(s.last_seen_at),
        expires_at: iso(s.expires_at),
        revoked: Boolean(s.revoked),
        mfa_verified: Boolean(s.mfa_verified),
        ip: s.ip == null ? null : String(s.ip),
        user_agent: s.user_agent == null ? null : String(s.user_agent),
      }))}
      audits={audits.map((a) => ({
        id: String(a.id),
        created_at: iso(a.created_at),
        actor_email: a.actor_email == null ? null : String(a.actor_email),
        actor_role: a.actor_role == null ? null : String(a.actor_role),
        action: String(a.action ?? ''),
        resource_type: a.resource_type == null ? null : String(a.resource_type),
        summary: a.summary == null ? null : String(a.summary),
        ip: a.ip == null ? null : String(a.ip),
      }))}
      currentSessionId={session?.sessionId ?? ''}
      canManage={session?.permissions.includes('security.manage') ?? false}
    />
  );
}
