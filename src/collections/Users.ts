import type { CollectionConfig } from 'payload';
import { USER_ROLES, ROLE_LABELS, hasRoleAtLeast, isAdminUser } from '@/lib/rbac';

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8 hours
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // 15 minutes
    cookies: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
    },
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['fullName', 'email', 'role', 'accountStatus', 'mfaEnabled'],
  },
  access: {
    read: ({ req: { user } }) => {
      const typed = user as { id?: number | string; role?: string; accountStatus?: string } | null;
      if (!isAdminUser(typed)) return false;
      if (hasRoleAtLeast(typed?.role, 'admin')) return true;
      return { id: { equals: typed?.id } };
    },
    create: ({ req: { user } }) => {
      const typed = user as { role?: string; accountStatus?: string } | null;
      return isAdminUser(typed) && hasRoleAtLeast(typed?.role, 'admin');
    },
    update: ({ req: { user }, id }) => {
      const typed = user as { id?: number | string; role?: string; accountStatus?: string } | null;
      if (!isAdminUser(typed)) return false;
      if (hasRoleAtLeast(typed?.role, 'admin')) return true;
      return String(typed?.id) === String(id);
    },
    delete: ({ req: { user } }) => {
      const typed = user as { role?: string; accountStatus?: string } | null;
      return isAdminUser(typed) && typed?.role === 'super_admin';
    },
    admin: ({ req: { user } }) => isAdminUser(user as { role?: string; accountStatus?: string } | null),
  },
  fields: [
    {
      name: 'fullName',
      type: 'text',
      required: true,
      maxLength: 120,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      index: true,
      options: USER_ROLES.map((r) => ({ label: ROLE_LABELS[r], value: r })),
      access: {
        update: ({ req: { user } }) => {
          const typed = user as { role?: string; accountStatus?: string } | null;
          return isAdminUser(typed) && hasRoleAtLeast(typed?.role, 'admin');
        },
      },
    },
    {
      name: 'accountStatus',
      type: 'select',
      required: true,
      defaultValue: 'active',
      index: true,
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Suspended', value: 'suspended' },
        { label: 'Locked', value: 'locked' },
      ],
      access: {
        update: ({ req: { user } }) => {
          const typed = user as { role?: string; accountStatus?: string } | null;
          return isAdminUser(typed) && hasRoleAtLeast(typed?.role, 'admin');
        },
      },
    },
    {
      name: 'department',
      type: 'text',
      maxLength: 100,
    },
    {
      name: 'mfaEnabled',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'mfaSecretEncrypted',
      type: 'text',
      hidden: true,
    },
    {
      name: 'passwordResetTokenHash',
      type: 'text',
      hidden: true,
    },
    {
      name: 'passwordResetExpiresAt',
      type: 'date',
      hidden: true,
    },
    {
      name: 'lastLoginAt',
      type: 'date',
      admin: { readOnly: true },
    },
  ],
};
