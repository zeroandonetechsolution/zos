import type { CollectionConfig } from 'payload';
import { publishedOrStaffAccess, seoFields, staffAccess, workflowFields } from './shared';

export const News: CollectionConfig = {
  slug: 'news',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'announcementType', 'featured', 'publishedDate', 'workflowStatus'],
  },
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publishedOrStaffAccess('news'),
    create: staffAccess('news', 'create'),
    update: staffAccess('news', 'update'),
    delete: staffAccess('news', 'delete'),
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 200 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'announcementType',
      type: 'select',
      required: true,
      defaultValue: 'corporate_announcement',
      options: [
        { label: 'Corporate Announcement', value: 'corporate_announcement' },
        { label: 'Product Announcement', value: 'product_announcement' },
        { label: 'Press Release', value: 'press_release' },
        { label: 'Engineering Update', value: 'engineering_update' },
      ],
    },
    { name: 'summary', type: 'textarea', required: true, maxLength: 500 },
    { name: 'bodyMarkdown', type: 'textarea' },
    { name: 'body', type: 'richText' },
    { name: 'featured', type: 'checkbox', defaultValue: false, index: true },
    { name: 'featuredImage', type: 'upload', relationTo: 'media' },
    { name: 'publishedDate', type: 'date', index: true },
    ...workflowFields,
    seoFields,
  ],
};
