import { describe, it, expect } from 'vitest';
import {
  hasRoleAtLeast,
  hasPermission,
  canTransitionWorkflow,
  isAdminUser,
  USER_ROLES,
} from '../../src/lib/rbac';

describe('RBAC — Role Hierarchy', () => {
  it('super_admin satisfies all role gates', () => {
    for (const role of USER_ROLES) {
      expect(hasRoleAtLeast('super_admin', role)).toBe(true);
    }
  });

  it('editor does not satisfy admin gate', () => {
    expect(hasRoleAtLeast('editor', 'admin')).toBe(false);
  });

  it('invalid role returns false', () => {
    expect(hasRoleAtLeast('hacker', 'editor')).toBe(false);
    expect(hasRoleAtLeast(undefined, 'editor')).toBe(false);
  });
});

describe('RBAC — Permissions', () => {
  it('super_admin can do anything', () => {
    expect(hasPermission('super_admin', 'users', 'delete')).toBe(true);
    expect(hasPermission('super_admin', 'audit_logs', 'delete')).toBe(true);
    expect(hasPermission('super_admin', 'settings', 'update')).toBe(true);
  });

  it('editor cannot delete', () => {
    expect(hasPermission('editor', 'articles', 'delete')).toBe(false);
  });

  it('editor cannot access users', () => {
    expect(hasPermission('editor', 'users', 'read')).toBe(false);
  });

  it('content_manager cannot publish directly', () => {
    expect(hasPermission('content_manager', 'products', 'publish')).toBe(false);
  });

  it('publisher can approve and publish', () => {
    expect(hasPermission('publisher', 'articles', 'approve')).toBe(true);
    expect(hasPermission('publisher', 'articles', 'publish')).toBe(true);
  });

  it('nobody can read audit logs except admin and above', () => {
    expect(hasPermission('editor', 'audit_logs', 'read')).toBe(false);
    expect(hasPermission('publisher', 'audit_logs', 'read')).toBe(false);
    expect(hasPermission('content_manager', 'audit_logs', 'read')).toBe(false);
    expect(hasPermission('admin', 'audit_logs', 'read')).toBe(true);
    expect(hasPermission('super_admin', 'audit_logs', 'read')).toBe(true);
  });
});

describe('RBAC — Workflow Transitions', () => {
  it('editor can submit for review', () => {
    expect(canTransitionWorkflow('editor', 'draft', 'review')).toBe(true);
  });

  it('editor cannot approve', () => {
    expect(canTransitionWorkflow('editor', 'review', 'approved')).toBe(false);
  });

  it('publisher can publish approved content', () => {
    expect(canTransitionWorkflow('publisher', 'approved', 'published')).toBe(true);
  });

  it('publisher cannot publish unapproved content (skipping review)', () => {
    expect(canTransitionWorkflow('publisher', 'draft', 'published')).toBe(false);
  });

  it('super_admin can make any transition', () => {
    expect(canTransitionWorkflow('super_admin', 'draft', 'published')).toBe(true);
    expect(canTransitionWorkflow('super_admin', 'published', 'draft')).toBe(true);
  });
});

describe('RBAC — isAdminUser', () => {
  it('returns true for active admin user', () => {
    expect(isAdminUser({ role: 'admin', accountStatus: 'active' })).toBe(true);
  });

  it('returns false for suspended user', () => {
    expect(isAdminUser({ role: 'admin', accountStatus: 'suspended' })).toBe(false);
  });

  it('returns false for null', () => {
    expect(isAdminUser(null)).toBe(false);
  });

  it('returns false for unknown role', () => {
    expect(isAdminUser({ role: 'unknown', accountStatus: 'active' })).toBe(false);
  });
});
