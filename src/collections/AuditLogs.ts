import type { CollectionConfig } from 'payload';
import { staffAccess } from './shared';

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  admin: {
    useAsTitle: 'summary',
    defaultColumns: ['action', 'actorEmail', 'resourceType', 'summary', 'createdAt'],
  },
  access: {
    read: staffAccess('audit_logs', 'read'),
    create: () => false, // Created strictly server-side via overrideAccess
    update: () => false, // Immutable
    delete: () => false, // Immutable
  },
  fields: [
    { name: 'action', type: 'text', required: true, index: true },
    { name: 'actor', type: 'relationship', relationTo: 'users' },
    { name: 'actorEmail', type: 'text', index: true },
    { name: 'actorRole', type: 'text' },
    { name: 'resourceType', type: 'text', required: true, index: true },
    { name: 'resourceId', type: 'text' },
    { name: 'summary', type: 'text', required: true },
    { name: 'ipAddress', type: 'text' },
    { name: 'userAgent', type: 'text' },
    { name: 'metadata', type: 'json' },
  ],
};
