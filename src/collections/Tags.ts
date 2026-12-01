import type { CollectionConfig } from 'payload';
import { staffAccess } from './shared';

export const Tags: CollectionConfig = {
  slug: 'tags',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug'] },
  access: {
    read: () => true,
    create: staffAccess('tags', 'create'),
    update: staffAccess('tags', 'update'),
    delete: staffAccess('tags', 'delete'),
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 60 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
  ],
};
