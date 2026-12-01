import type { CollectionConfig } from 'payload';
import { publishedOrStaffAccess, seoFields, staffAccess, workflowFields } from './shared';

export const Careers: CollectionConfig = {
  slug: 'careers',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'department', 'location', 'isOpen', 'workflowStatus'],
  },
  versions: { drafts: true, maxPerDoc: 15 },
  access: {
    read: publishedOrStaffAccess('careers'),
    create: staffAccess('careers', 'create'),
    update: staffAccess('careers', 'update'),
    delete: staffAccess('careers', 'delete'),
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 160 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'department', type: 'text', required: true, maxLength: 100 },
    { name: 'location', type: 'text', required: true, maxLength: 100 },
    {
      name: 'employmentType',
      type: 'select',
      required: true,
      defaultValue: 'full_time',
      options: [
        { label: 'Full-Time', value: 'full_time' },
        { label: 'Contract', value: 'contract' },
        { label: 'Research Fellowship', value: 'research_fellowship' },
      ],
    },
    { name: 'isOpen', type: 'checkbox', defaultValue: true, index: true },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'responsibilitiesMarkdown', type: 'textarea' },
    { name: 'requirementsMarkdown', type: 'textarea' },
    { name: 'responsibilities', type: 'richText' },
    { name: 'requirements', type: 'richText' },
    ...workflowFields,
    seoFields,
  ],
};
