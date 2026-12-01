import type { Access, Field } from 'payload';
import {
  WORKFLOW_STATUSES,
  hasPermission,
  isAdminUser,
  type AdminResource,
} from '@/lib/rbac';

export function publishedOrStaffAccess(resource: AdminResource): Access {
  return ({ req: { user } }) => {
    if (isAdminUser(user as { role?: string; accountStatus?: string } | null)) {
      if (hasPermission((user as { role?: string }).role, resource, 'read')) {
        return true;
      }
    }
    return {
      workflowStatus: {
        equals: 'published',
      },
    };
  };
}

export function staffAccess(
  resource: AdminResource,
  action: 'read' | 'create' | 'update' | 'delete',
): Access {
  return ({ req: { user } }) => {
    const typed = user as { role?: string; accountStatus?: string } | null;
    if (!isAdminUser(typed)) return false;
    return hasPermission(typed?.role, resource, action);
  };
}

export const seoFields: Field = {
  name: 'seo',
  type: 'group',
  label: 'SEO & Metadata',
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Meta Title',
      maxLength: 120,
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Meta Description',
      maxLength: 320,
    },
    {
      name: 'canonicalUrl',
      type: 'text',
      label: 'Canonical URL',
    },
    {
      name: 'ogImage',
      type: 'upload',
      relationTo: 'media',
      label: 'Open Graph Image',
    },
    {
      name: 'noIndex',
      type: 'checkbox',
      label: 'Exclude from Search Engines (noindex)',
      defaultValue: false,
    },
  ],
};

export const workflowFields: Field[] = [
  {
    name: 'workflowStatus',
    type: 'select',
    required: true,
    defaultValue: 'draft',
    index: true,
    options: WORKFLOW_STATUSES.map((s) => ({
      label: s.charAt(0).toUpperCase() + s.slice(1),
      value: s,
    })),
  },
  {
    name: 'publishedAt',
    type: 'date',
    index: true,
  },
  {
    name: 'scheduledPublishAt',
    type: 'date',
  },
  {
    name: 'author',
    type: 'relationship',
    relationTo: 'users',
  },
  {
    name: 'approvedBy',
    type: 'relationship',
    relationTo: 'users',
  },
  {
    name: 'approvalNotes',
    type: 'textarea',
  },
];
