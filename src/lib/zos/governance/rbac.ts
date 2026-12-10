export const CONTROL_ROOM_ROLES = [
  'super_admin',
  'admin',
  'company_director',
  'department_manager',
  'product_manager',
  'auditor',
  'read_only_observer',
] as const;

export type ControlRoomRole = (typeof CONTROL_ROOM_ROLES)[number];

export const CONTROL_ROOM_ROLE_LABELS: Record<ControlRoomRole, string> = {
  super_admin: 'Super Administrator',
  admin: 'Administrator',
  company_director: 'Company Director',
  department_manager: 'Department Manager',
  product_manager: 'Product Manager',
  auditor: 'Auditor',
  read_only_observer: 'Read-only Observer',
};

export const CONTROL_ROOM_PERMISSIONS = [
  'dashboard.read',
  'company.read',
  'company.manage',
  'products.read',
  'products.manage',
  'infrastructure.read',
  'infrastructure.manage',
  'security.read',
  'security.manage',
  'audit.read',
  'automation.read',
  'automation.manage',
  'integrations.read',
  'integrations.manage',
  'settings.read',
  'settings.manage',
] as const;

export type ControlRoomPermission = (typeof CONTROL_ROOM_PERMISSIONS)[number];

const ALL = [...CONTROL_ROOM_PERMISSIONS] as ControlRoomPermission[];

const ROLE_PERMISSIONS: Record<ControlRoomRole, readonly ControlRoomPermission[]> = {
  super_admin: ALL,
  admin: ALL,
  company_director: [
    'dashboard.read','company.read','company.manage','products.read','products.manage',
    'infrastructure.read','security.read','audit.read','automation.read','integrations.read','settings.read',
  ],
  department_manager: [
    'dashboard.read','company.read','products.read','infrastructure.read','audit.read','settings.read',
  ],
  product_manager: [
    'dashboard.read','products.read','products.manage','infrastructure.read','integrations.read','integrations.manage','audit.read','settings.read',
  ],
  auditor: ['dashboard.read','company.read','products.read','infrastructure.read','security.read','audit.read','automation.read','integrations.read','settings.read'],
  read_only_observer: ['dashboard.read','company.read','products.read','infrastructure.read','settings.read'],
};

// Compatibility mapping for legacy role values stored in existing records.
// Website/CMS roles are retired; map them to read-only observer so existing
// accounts do not gain unintended admin access.
const LEGACY_ROLE_MAP: Record<string, ControlRoomRole> = {
  super_admin: 'super_admin',
  admin: 'admin',
  content_manager: 'read_only_observer',
  website_manager: 'read_only_observer',
  editor: 'read_only_observer',
  publisher: 'read_only_observer',
};

export function normalizeControlRoomRole(role: string | undefined | null): ControlRoomRole | null {
  if (!role) return null;
  if ((CONTROL_ROOM_ROLES as readonly string[]).includes(role)) return role as ControlRoomRole;
  return LEGACY_ROLE_MAP[role] ?? null;
}

export function hasControlRoomPermission(role: string | undefined | null, permission: ControlRoomPermission): boolean {
  const normalized = normalizeControlRoomRole(role);
  if (!normalized) return false;
  return ROLE_PERMISSIONS[normalized].includes(permission);
}

export function getControlRoomPermissions(role: string | undefined | null): ControlRoomPermission[] {
  const normalized = normalizeControlRoomRole(role);
  if (!normalized) return [];
  return [...ROLE_PERMISSIONS[normalized]];
}

export function canAccessControlRoom(role: string | undefined | null): boolean {
  return normalizeControlRoomRole(role) !== null;
}

export function isPrivilegedRole(role: string | undefined | null): boolean {
  const normalized = normalizeControlRoomRole(role);
  return normalized === 'super_admin' || normalized === 'admin';
}

export const MODULE_ROUTE_PERMISSIONS: Record<string, ControlRoomPermission> = {
  '/control-room/dashboard': 'dashboard.read',
  '/control-room/company': 'company.read',
  '/control-room/products': 'products.read',
  '/control-room/infrastructure': 'infrastructure.read',
  '/control-room/security': 'security.read',
  '/control-room/intelligence': 'dashboard.read',
  '/control-room/automation': 'automation.read',
  '/control-room/integrations': 'integrations.read',
  '/control-room/settings': 'settings.read',
};
