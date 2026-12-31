import { redirect } from 'next/navigation';
import type { ControlRoomSession } from '../../control-room/auth';
import { hasControlRoomPermission, type ControlRoomPermission } from './rbac';

export function requirePermission(session: ControlRoomSession | null, permission: ControlRoomPermission): void {
  if (!session) redirect('/control-room/login');
  if (!hasControlRoomPermission(session.role, permission)) redirect('/control-room/dashboard?denied=1');
}
