import type { CollectionConfig } from 'payload';
import { staffAccess } from './shared';

export const Navigation: CollectionConfig = {
  slug: 'navigation',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'location', 'order', 'isActive'],
  },
  access: {
    read: () => true,
    create: staffAccess('navigation', 'create'),
    update: staffAccess('navigation', 'update'),
    delete: staffAccess('navigation', 'delete'),
  },
  fields: [
    { name: 'title', type: 'text', required: true, maxLength: 100 },
    {
      name: 'location',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Header Primary', value: 'header' },
        { label: 'Footer Corporate', value: 'footer_corporate' },
        { label: 'Footer Technology', value: 'footer_technology' },
        { label: 'Footer Products', value: 'footer_products' },
        { label: 'Footer Research & Insights', value: 'footer_research' },
        { label: 'Footer Legal', value: 'footer_legal' },
      ],
    },
    { name: 'order', type: 'number', defaultValue: 1 },
    { name: 'isActive', type: 'checkbox', defaultValue: true },
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'href', type: 'text', required: true },
        { name: 'description', type: 'text' },
        { name: 'isExternal', type: 'checkbox', defaultValue: false },
        {
          name: 'children',
          type: 'array',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'href', type: 'text', required: true },
            { name: 'description', type: 'text' },
            { name: 'isExternal', type: 'checkbox', defaultValue: false },
          ],
        },
      ],
    },
  ],
};
