import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { hashPassword } from '@/lib/zos/password';
import { getNumericSetting } from '@/lib/zos/settings';
import { getClientIp } from '@/lib/security/rate-limit';
import { CONTROL_ROOM_ROLES } from '@/lib/control-room/rbac';

type Ctx = { params: Promise<{ id: string }> };
const ACCOUNT_STATUSES = ['active', 'suspended', 'locked'] as const;

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const session = await requireZosPermission(req, 'security.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const { id: rawId } = await ctx.params;
  const id = parseId(rawId);
  if (id == null) return jsonError('NOT_FOUND', 'User not found.', 404);

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);

  const existing = (await zosQuery<Record<string, unknown>>(`SELECT id, role, account_status FROM users WHERE id=$1 LIMIT 1`, [id])).rows[0];
  if (!existing) return jsonError('NOT_FOUND', 'User not found.', 404);

  const sets: string[] = [];
  const params: unknown[] = [];

  if ('full_name' in body) {
    const fullName = String(body.full_name ?? '').trim();
    if (fullName.length < 2) return jsonError('VALIDATION_ERROR', 'Full name is required.', 400);
    params.push(fullName); sets.push(`full_name=$${params.length}`);
  }
  if ('department' in body) {
    params.push(body.department == null || body.department === '' ? null : String(body.department).slice(0, 120));
    sets.push(`department=$${params.length}`);
  }
  if ('role' in body) {
    const role = String(body.role ?? '');
    if (!(CONTROL_ROOM_ROLES as readonly string[]).includes(role)) return jsonError('VALIDATION_ERROR', 'Unknown role.', 400);
    if (id === session.user.id && role !== session.role) return jsonError('CONFLICT', 'You cannot change your own role.', 409);
    params.push(role); sets.push(`role=$${params.length}`);
  }
  if ('account_status' in body) {
    const status = String(body.account_status ?? '');
    if (!(ACCOUNT_STATUSES as readonly string[]).includes(status)) return jsonError('VALIDATION_ERROR', 'Unknown account status.', 400);
    if (id === session.user.id && status !== 'active') return jsonError('CONFLICT', 'You cannot deactivate your own account.', 409);
    params.push(status); sets.push(`account_status=$${params.length}`);
  }
  if ('mfa_enabled' in body) {
    params.push(body.mfa_enabled === true || body.mfa_enabled === 'true');
    sets.push(`mfa_enabled=$${params.length}`);
  }
  if (body.unlock === true) {
    params.push(0); sets.push(`login_attempts=$${params.length}`);
    sets.push('lock_until=NULL');
  }
  const willResetMfa = 'mfa_enabled' in body && (body.mfa_enabled === false || body.mfa_enabled === 'false');
  if (willResetMfa) {
    sets.push('mfa_secret_encrypted=NULL');
  }
  const willChangePassword = 'password' in body && body.password != null && body.password !== '';
  if (willChangePassword) {
    const password = String(body.password);
    const minLength = await getNumericSetting('password_min_length', 12);
    if (password.length < minLength) return jsonError('VALIDATION_ERROR', `Password must be at least ${minLength} characters.`, 400);
    const { hash, salt } = await hashPassword(password);
    params.push(hash); sets.push(`hash=$${params.length}`);
    params.push(salt); sets.push(`salt=$${params.length}`);
    sets.push('login_attempts=0', 'lock_until=NULL');
  }

  if (!sets.length) return jsonError('VALIDATION_ERROR', 'No editable fields supplied.', 400);

  // Guard against removing the final active super administrator.
  const nextRole = 'role' in body ? String(body.role) : String(existing.role);
  const nextStatus = 'account_status' in body ? String(body.account_status) : String(existing.account_status);
  if (String(existing.role) === 'super_admin' && (nextRole !== 'super_admin' || nextStatus !== 'active')) {
    const remaining = await zosQuery<{ c: number }>(
      `SELECT COUNT(*)::int AS c FROM users WHERE role='super_admin' AND account_status='active' AND id<>$1`,
      [id],
    );
    if ((remaining.rows[0]?.c ?? 0) < 1) {
      return jsonError('CONFLICT', 'At least one active super administrator must remain.', 409);
    }
  }

  params.push(id);
  try {
    const r = await zosQuery<Record<string, unknown>>(
      `UPDATE users SET ${sets.join(', ')}, updated_at=now() WHERE id=$${params.length}
       RETURNING id, full_name, email, role, account_status, department, mfa_enabled, last_login_at, login_attempts, lock_until, updated_at`,
      params,
    );
    if (willResetMfa) {
      await zosQuery(`UPDATE zos_mfa_recovery_codes SET revoked_at=now() WHERE user_id=$1 AND used_at IS NULL AND revoked_at IS NULL`, [id]).catch(() => {});
    }
    if (willChangePassword || willResetMfa || ('role' in body) || ('account_status' in body && nextStatus !== 'active')) {
      await zosQuery(`UPDATE zos_sessions SET revoked_at=now(), revoked_reason='admin_security_change' WHERE user_id=$1 AND revoked_at IS NULL`, [id]).catch(() => {});
    }
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: 'user.update',
      resourceType: 'user',
      resourceId: String(id),
      summary: `Updated user account #${id}`,
      ip: getClientIp(req.headers),
      metadata: { fields: Object.keys(body).filter(k => k !== 'password'), role: nextRole, status: nextStatus, mfaReset: willResetMfa, sessionsRevoked: willChangePassword || willResetMfa || ('role' in body) || ('account_status' in body && nextStatus !== 'active') },
    });
    return jsonOk({ item: r.rows[0] });
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message.includes('duplicate key')) return jsonError('CONFLICT', 'A user with that email already exists.', 409);
    return jsonError('UPDATE_FAILED', 'Unable to update user.', 500);
  }
}
