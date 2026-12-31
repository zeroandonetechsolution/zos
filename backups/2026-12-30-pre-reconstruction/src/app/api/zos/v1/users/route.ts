import { NextRequest } from 'next/server';
import { jsonError, jsonOk, requireZosPermission, zosAudit } from '@/lib/zos/auth';
import { zosQuery } from '@/lib/zos/db';
import { validateZosCsrf } from '@/lib/zos/csrf';
import { hashPassword } from '@/lib/zos/password';
import { getNumericSetting } from '@/lib/zos/settings';
import { getClientIp } from '@/lib/security/rate-limit';
import { CONTROL_ROOM_ROLES } from '@/lib/control-room/rbac';

export async function GET(req: NextRequest) {
  const s = await requireZosPermission(req, 'security.read');
  if (s instanceof Response) return s;
  const r = await zosQuery<Record<string, unknown>>(
    `SELECT id, full_name, email, role, account_status, department, mfa_enabled, last_login_at, login_attempts, lock_until, created_at FROM users ORDER BY id ASC LIMIT 200`,
  );
  return jsonOk({ items: r.rows });
}

export async function POST(req: NextRequest) {
  const session = await requireZosPermission(req, 'security.manage');
  if (session instanceof Response) return session;
  if (!validateZosCsrf(req)) return jsonError('CSRF_INVALID', 'Invalid or missing CSRF token.', 403);

  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('VALIDATION_ERROR', 'Invalid JSON body.', 400);

  const email = String(body.email ?? '').trim().toLowerCase();
  const fullName = String(body.full_name ?? '').trim();
  const password = String(body.password ?? '');
  const role = String(body.role ?? 'read_only_observer');
  const department = body.department ? String(body.department).trim().slice(0, 120) : null;

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return jsonError('VALIDATION_ERROR', 'A valid email address is required.', 400);
  if (fullName.length < 2) return jsonError('VALIDATION_ERROR', 'Full name is required.', 400);
  const minLength = await getNumericSetting('password_min_length', 12);
  if (password.length < minLength) return jsonError('VALIDATION_ERROR', `Password must be at least ${minLength} characters.`, 400);
  if (!(CONTROL_ROOM_ROLES as readonly string[]).includes(role)) return jsonError('VALIDATION_ERROR', 'Unknown role.', 400);

  try {
    const { hash, salt } = await hashPassword(password);
    const r = await zosQuery<Record<string, unknown>>(
      `INSERT INTO users (email, full_name, role, account_status, department, hash, salt, updated_at, created_at)
       VALUES ($1,$2,$3,'active',$4,$5,$6,now(),now())
       RETURNING id, full_name, email, role, account_status, department, mfa_enabled, created_at`,
      [email, fullName, role, department, hash, salt],
    );
    await zosAudit({
      actor: { id: session.user.id, email: session.user.email, role: session.role },
      action: 'user.create',
      resourceType: 'user',
      resourceId: String(r.rows[0]?.id ?? ''),
      summary: `Created user ${email} with role ${role}`,
      ip: getClientIp(req.headers),
      metadata: { role },
    });
    return jsonOk({ item: r.rows[0] }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (message.includes('duplicate key')) return jsonError('CONFLICT', 'A user with that email already exists.', 409);
    return jsonError('CREATE_FAILED', 'Unable to create user.', 500);
  }
}
