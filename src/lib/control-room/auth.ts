import { getZosSession } from '@/lib/zos/auth';
import { type ControlRoomPermission } from './rbac';

export interface ControlRoomUser {
  id: string | number;
  email: string;
  fullName?: string;
  role?: string;
  accountStatus?: string;
  mfaEnabled?: boolean;
}

export interface ControlRoomSession {
  user: ControlRoomUser;
  role: NonNullable<ReturnType<typeof import('./rbac').normalizeControlRoomRole>>;
  permissions: ControlRoomPermission[];
  requiresMfa: boolean;
  sessionId?: string;
}

export async function getControlRoomSession(_headers?: Headers): Promise<ControlRoomSession | null> {
  try {
    const zos = await getZosSession();
    if (!zos) return null;
    return {
      user: { id: zos.user.id, email: zos.user.email, fullName: zos.user.fullName, role: zos.role, accountStatus: zos.user.accountStatus, mfaEnabled: zos.user.mfaEnabled },
      role: zos.role,
      permissions: zos.permissions,
      requiresMfa: zos.requiresMfa,
      sessionId: zos.sessionId,
    };
  } catch {
    return null;
  }
}

export function sessionHasPermission(session: ControlRoomSession | null, permission: ControlRoomPermission): boolean {
  if (!session) return false;
  if (session.requiresMfa) return false;
  return session.permissions.includes(permission);
}

