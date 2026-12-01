import type { CollectionConfig } from 'payload';
import { publishedOrStaffAccess, seoFields, staffAccess, workflowFields } from './shared';

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'authorName', 'featured', 'workflowStatus', 'publishedAt'],
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrStaffAccess('articles'),
    create: staffAccess('articles', 'create'),
    update: staffAccess('articles', 'update'),
    delete: staffAccess('articles', 'delete'),
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 200 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    { name: 'summary', type: 'textarea', required: true, maxLength: 500 },
    { name: 'bodyMarkdown', type: 'textarea' },
    { name: 'body', type: 'richText' },
    { name: 'category', type: 'relationship', relationTo: 'categories' },
    { name: 'tags', type: 'relationship', relationTo: 'tags', hasMany: true },
    { name: 'authorName', type: 'text', defaultValue: 'ZERO & ONE Editorial' },
    { name: 'featured', type: 'checkbox', defaultValue: false, index: true },
    { name: 'featuredImage', type: 'upload', relationTo: 'media' },
    { name: 'readingTimeMinutes', type: 'number', defaultValue: 5 },
    ...workflowFields,
    seoFields,
  ],
};
