import type { CollectionConfig } from 'payload';
import path from 'node:path';
import { isAdminUser, hasPermission } from '@/lib/rbac';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/svg+xml',
  'application/pdf',
  'video/mp4',
  'video/webm',
];

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'alt',
    defaultColumns: ['filename', 'alt', 'category', 'mimeType', 'filesize'],
  },
  access: {
    read: () => true,
    create: ({ req: { user } }) => {
      const typed = user as { role?: string; accountStatus?: string } | null;
      return isAdminUser(typed) && hasPermission(typed?.role, 'media', 'create');
    },
    update: ({ req: { user } }) => {
      const typed = user as { role?: string; accountStatus?: string } | null;
      return isAdminUser(typed) && hasPermission(typed?.role, 'media', 'update');
    },
    delete: ({ req: { user } }) => {
      const typed = user as { role?: string; accountStatus?: string } | null;
      return isAdminUser(typed) && hasPermission(typed?.role, 'media', 'delete');
    },
  },
  upload: {
    staticDir: path.resolve(process.cwd(), 'media'),
    mimeTypes: ALLOWED_MIME_TYPES,
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 960, height: 640, position: 'centre' },
      { name: 'hero', width: 1920, height: 1080, position: 'centre' },
    ],
    adminThumbnail: 'thumbnail',
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      maxLength: 240,
    },
    {
      name: 'category',
      type: 'select',
      defaultValue: 'editorial',
      options: [
        { label: 'Brand', value: 'brand' },
        { label: 'Architecture', value: 'architecture' },
        { label: 'Product', value: 'product' },
        { label: 'Research', value: 'research' },
        { label: 'Editorial', value: 'editorial' },
        { label: 'Document', value: 'document' },
      ],
      index: true,
    },
    {
      name: 'caption',
      type: 'text',
      maxLength: 300,
    },
  ],
};
