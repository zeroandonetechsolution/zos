import type { CollectionConfig } from 'payload';
import { publishedOrStaffAccess, seoFields, staffAccess, workflowFields } from './shared';

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'routePath', 'sectionGroup', 'workflowStatus', 'updatedAt'],
  },
  versions: {
    drafts: true,
    maxPerDoc: 25,
  },
  access: {
    read: publishedOrStaffAccess('pages'),
    create: staffAccess('pages', 'create'),
    update: staffAccess('pages', 'update'),
    delete: staffAccess('pages', 'delete'),
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 160 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'routePath', type: 'text', required: true, unique: true, index: true },
    {
      name: 'sectionGroup',
      type: 'select',
      required: true,
      defaultValue: 'corporate',
      options: [
        { label: 'Corporate', value: 'corporate' },
        { label: 'Legal', value: 'legal' },
        { label: 'Custom', value: 'custom' },
      ],
    },
    { name: 'kicker', type: 'text', maxLength: 100 },
    { name: 'heroHeadline', type: 'text', maxLength: 220 },
    { name: 'heroSubheadline', type: 'textarea', maxLength: 600 },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'excerpt', type: 'textarea', maxLength: 500 },
    { name: 'bodyMarkdown', type: 'textarea' },
    { name: 'body', type: 'richText' },
    {
      name: 'highlights',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
    ...workflowFields,
    seoFields,
  ],
};
