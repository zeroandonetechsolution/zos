import type { CollectionConfig } from 'payload';
import { staffAccess } from './shared';

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug', 'domain'] },
  access: {
    read: () => true,
    create: staffAccess('categories', 'create'),
    update: staffAccess('categories', 'update'),
    delete: staffAccess('categories', 'delete'),
  },
  fields: [
    { name: 'name', type: 'text', required: true, maxLength: 80 },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'domain',
      type: 'select',
      defaultValue: 'general',
      options: [
        { label: 'Technology', value: 'technology' },
        { label: 'Research', value: 'research' },
        { label: 'Insights', value: 'insights' },
        { label: 'Newsroom', value: 'newsroom' },
        { label: 'General', value: 'general' },
      ],
    },
    { name: 'description', type: 'textarea', maxLength: 300 },
  ],
};
