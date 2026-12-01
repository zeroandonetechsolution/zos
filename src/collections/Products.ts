import type { CollectionConfig } from 'payload';
import { publishedOrStaffAccess, seoFields, staffAccess, workflowFields } from './shared';

export const Products: CollectionConfig = {
  slug: 'products',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'developmentStatus', 'workflowStatus', 'featured'],
  },
  versions: {
    drafts: true,
    maxPerDoc: 25,
  },
  access: {
    read: publishedOrStaffAccess('products'),
    create: staffAccess('products', 'create'),
    update: staffAccess('products', 'update'),
    delete: staffAccess('products', 'delete'),
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 120 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'tagline', type: 'text', maxLength: 200 },
    { name: 'category', type: 'text', required: true, maxLength: 120 },
    {
      name: 'developmentStatus',
      type: 'select',
      required: true,
      defaultValue: 'in_development',
      index: true,
      options: [
        { label: 'Research', value: 'research' },
        { label: 'In Development', value: 'in_development' },
        { label: 'Beta', value: 'beta' },
        { label: 'Released', value: 'released' },
        { label: 'Discontinued', value: 'discontinued' },
      ],
    },
    { name: 'featured', type: 'checkbox', defaultValue: false, index: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    { name: 'introduction', type: 'textarea', required: true },
    { name: 'problemStatement', type: 'textarea' },
    { name: 'vision', type: 'textarea' },
    {
      name: 'features',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
        { name: 'icon', type: 'text' },
      ],
    },
    { name: 'architectureSummary', type: 'textarea' },
    {
      name: 'architectureLayers',
      type: 'array',
      fields: [
        { name: 'layer', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
      ],
    },
    {
      name: 'demonstrations',
      type: 'array',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea' },
        { name: 'url', type: 'text' },
      ],
    },
    { name: 'documentationSummary', type: 'textarea' },
    { name: 'releaseInfo', type: 'textarea' },
    { name: 'screenshots', type: 'upload', relationTo: 'media', hasMany: true },
    { name: 'relatedTechnology', type: 'relationship', relationTo: 'technologies' },
    ...workflowFields,
    seoFields,
  ],
};
