import { describe, expect, it } from 'vitest';
import { CONTROL_ROOM_ROLES, hasControlRoomPermission, normalizeControlRoomRole, canAccessControlRoom } from '@/lib/control-room/rbac';

describe('control room RBAC (CMS eliminated)', () => {
  it('normalizes legacy role values to safe non-CMS roles', () => {
    expect(normalizeControlRoomRole('content_manager')).toBe('read_only_observer');
    expect(normalizeControlRoomRole('website_manager')).toBe('read_only_observer');
    expect(normalizeControlRoomRole('editor')).toBe('read_only_observer');
    expect(normalizeControlRoomRole('publisher')).toBe('read_only_observer');
    expect(normalizeControlRoomRole('super_admin')).toBe('super_admin');
    expect(normalizeControlRoomRole('unknown')).toBeNull();
  });

  it('allows super admin broad access', () => {
    expect(hasControlRoomPermission('super_admin', 'security.manage')).toBe(true);
    expect(hasControlRoomPermission('super_admin', 'settings.manage')).toBe(true);
  });

  it('restricts auditor/read-only from manage actions', () => {
    for (const role of ['auditor', 'read_only_observer'] as const) {
      expect(hasControlRoomPermission(role, 'security.manage')).toBe(false);
      expect(hasControlRoomPermission(role, 'settings.manage')).toBe(false);
      expect(hasControlRoomPermission(role, 'products.manage')).toBe(false);
    }
    expect(hasControlRoomPermission('auditor', 'audit.read')).toBe(true);
  });

  it('allows product manager to manage products but not security', () => {
    expect(hasControlRoomPermission('product_manager', 'products.manage')).toBe(true);
    expect(hasControlRoomPermission('product_manager', 'security.manage')).toBe(false);
  });

  it('has CMS roles removed and no website permissions', () => {
    expect(CONTROL_ROOM_ROLES).not.toContain('website_manager');
    expect(CONTROL_ROOM_ROLES).not.toContain('editor');
    expect(CONTROL_ROOM_ROLES).not.toContain('publisher');
    expect(CONTROL_ROOM_ROLES).not.toContain('content_manager');
    expect(canAccessControlRoom('read_only_observer')).toBe(true);
  });
});
