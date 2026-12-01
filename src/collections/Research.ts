import type { CollectionConfig } from 'payload';
import { publishedOrStaffAccess, seoFields, staffAccess, workflowFields } from './shared';

export const Research: CollectionConfig = {
  slug: 'research',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'researchArea', 'publishedDate', 'workflowStatus'],
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrStaffAccess('research'),
    create: staffAccess('research', 'create'),
    update: staffAccess('research', 'update'),
    delete: staffAccess('research', 'delete'),
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 200 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'researchArea',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Artificial Intelligence Research', value: 'ai' },
        { label: 'LLM Research', value: 'llm' },
        { label: 'Software Engineering', value: 'software' },
        { label: 'Intelligent Automation', value: 'automation' },
        { label: 'Decision Intelligence', value: 'decision_intelligence' },
        { label: 'Emerging Technologies', value: 'emerging' },
      ],
    },
    { name: 'abstract', type: 'textarea', required: true },
    { name: 'bodyMarkdown', type: 'textarea' },
    { name: 'body', type: 'richText' },
    {
      name: 'authors',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text' },
      ],
    },
    { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true },
    { name: 'featuredImage', type: 'upload', relationTo: 'media' },
    { name: 'publicationDocument', type: 'upload', relationTo: 'media' },
    { name: 'publishedDate', type: 'date', index: true },
    ...workflowFields,
    seoFields,
  ],
};
