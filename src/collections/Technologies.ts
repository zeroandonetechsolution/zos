import type { CollectionConfig } from 'payload';
import { publishedOrStaffAccess, seoFields, staffAccess, workflowFields } from './shared';

export const Technologies: CollectionConfig = {
  slug: 'technologies',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order', 'workflowStatus'],
  },
  versions: {
    drafts: true,
    maxPerDoc: 20,
  },
  access: {
    read: publishedOrStaffAccess('technologies'),
    create: staffAccess('technologies', 'create'),
    update: staffAccess('technologies', 'update'),
    delete: staffAccess('technologies', 'delete'),
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'order', type: 'number', defaultValue: 1, index: true },
    { name: 'shortTagline', type: 'text', required: true, maxLength: 100 },
    {
      name: 'iconKey',
      type: 'select',
      defaultValue: 'cpu',
      options: [
        { label: 'Software (CPU)', value: 'cpu' },
        { label: 'Artificial Intelligence (Brain)', value: 'brain' },
        { label: 'LLMs (Cube)', value: 'cube' },
        { label: 'Automation (Cog)', value: 'cog' },
        { label: 'FinTech & Decision Intelligence (Chart)', value: 'chart' },
        { label: 'Research & Development (Compass)', value: 'compass' },
      ],
    },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'overviewMarkdown', type: 'textarea' },
    { name: 'overview', type: 'richText' },
    {
      name: 'capabilities',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
    { name: 'researchFocus', type: 'textarea' },
    { name: 'relatedProducts', type: 'relationship', relationTo: 'products', hasMany: true },
    ...workflowFields,
    seoFields,
  ],
};
