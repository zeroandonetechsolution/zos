export const USER_ROLES = [
  'super_admin',
  'admin',
  'content_manager',
  'editor',
  'publisher',
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Administrator',
  admin: 'Administrator',
  content_manager: 'Content Manager',
  editor: 'Editor',
  publisher: 'Publisher',
};

export const WORKFLOW_STATUSES = [
  'draft',
  'review',
  'approved',
  'published',
] as const;

export type WorkflowStatus = (typeof WORKFLOW_STATUSES)[number];

export const WORKFLOW_STATUS_LABELS: Record<WorkflowStatus, string> = {
  draft: 'Draft',
  review: 'In Review',
  approved: 'Approved',
  published: 'Published',
};

export type AccountStatus = 'active' | 'suspended' | 'locked';

export type AdminResource =
  | 'pages'
  | 'products'
  | 'technologies'
  | 'research'
  | 'articles'
  | 'news'
  | 'careers'
  | 'categories'
  | 'tags'
  | 'media'
  | 'enquiries'
  | 'navigation'
  | 'settings'
  | 'users'
  | 'audit_logs';

export type AdminAction = 'read' | 'create' | 'update' | 'delete' | 'approve' | 'publish';

const ROLE_WEIGHT: Record<UserRole, number> = {
  editor: 1,
  publisher: 2,
  content_manager: 3,
  admin: 4,
  super_admin: 5,
};

export function isAdminUser(user?: { role?: string; accountStatus?: string } | null): boolean {
  if (!user || !user.role) return false;
  if (user.accountStatus && user.accountStatus !== 'active') return false;
  return (USER_ROLES as readonly string[]).includes(user.role);
}

export function hasRoleAtLeast(userRole: string | undefined, minimumRole: UserRole): boolean {
  if (!userRole || !(userRole in ROLE_WEIGHT)) return false;
  return ROLE_WEIGHT[userRole as UserRole] >= ROLE_WEIGHT[minimumRole];
}

export function hasPermission(
  role: string | undefined,
  resource: AdminResource,
  action: AdminAction,
): boolean {
  if (!role || !(role in ROLE_WEIGHT)) return false;
  const r = role as UserRole;

  if (r === 'super_admin') return true;

  if (r === 'admin') {
    if (resource === 'audit_logs') return action === 'read';
    return true;
  }

  if (resource === 'users' || resource === 'settings' || resource === 'audit_logs') {
    return false;
  }

  if (resource === 'navigation') {
    return r === 'content_manager' && (action === 'read' || action === 'update');
  }

  if (resource === 'enquiries') {
    return r === 'content_manager' && (action === 'read' || action === 'update');
  }

  if (r === 'content_manager') {
    if (action === 'publish') return false;
    return true;
  }

  if (r === 'publisher') {
    return action === 'read' || action === 'approve' || action === 'publish' || action === 'update';
  }

  if (r === 'editor') {
    if (action === 'read' || action === 'create' || action === 'update') {
      return true;
    }
    return false;
  }

  return false;
}

export function canTransitionWorkflow(
  role: string | undefined,
  fromStatus: WorkflowStatus,
  toStatus: WorkflowStatus,
): boolean {
  if (!role || !(role in ROLE_WEIGHT)) return false;
  const r = role as UserRole;

  if (fromStatus === toStatus) return true;

  if (r === 'super_admin' || r === 'admin') {
    return true;
  }

  // Draft -> Review: editors, content managers, publishers
  if (fromStatus === 'draft' && toStatus === 'review') {
    return r === 'editor' || r === 'content_manager' || r === 'publisher';
  }

  // Review -> Draft (request changes) or Review -> Approved
  if (fromStatus === 'review' && (toStatus === 'draft' || toStatus === 'approved')) {
    return r === 'content_manager' || r === 'publisher';
  }

  // Approved -> Published or Approved -> Draft
  if (fromStatus === 'approved' && toStatus === 'published') {
    return r === 'publisher';
  }
  if (fromStatus === 'approved' && toStatus === 'draft') {
    return r === 'content_manager' || r === 'publisher';
  }

  // Published -> Draft (unpublish)
  if (fromStatus === 'published' && toStatus === 'draft') {
    return r === 'publisher' || r === 'content_manager';
  }

  return false;
}
