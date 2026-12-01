import type { CollectionConfig } from 'payload';
import { staffAccess } from './shared';

export const SiteSettings: CollectionConfig = {
  slug: 'site-settings',
  admin: {
    useAsTitle: 'companyName',
    defaultColumns: ['key', 'companyName', 'legalName', 'updatedAt'],
  },
  access: {
    read: () => true,
    create: staffAccess('settings', 'create'),
    update: staffAccess('settings', 'update'),
    delete: staffAccess('settings', 'delete'),
  },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, defaultValue: 'default' },
    { name: 'companyName', type: 'text', required: true, defaultValue: 'ZERO & ONE' },
    {
      name: 'legalName',
      type: 'text',
      required: true,
      defaultValue: 'ZERO & ONE TECH SOLUTION PRIVATE LIMITED',
    },
    {
      name: 'slogan',
      type: 'text',
      required: true,
      defaultValue: 'Build From Zero, Powered By Innovation.',
    },
    {
      name: 'heroHeadline',
      type: 'text',
      defaultValue: 'Engineering the Intelligence for a Better Tomorrow.',
    },
    {
      name: 'heroSupportingText',
      type: 'textarea',
      defaultValue:
        'ZERO & ONE is a multi-product technology company developing software, artificial intelligence, large language models and intelligent automation to solve real-world challenges.',
    },
    {
      name: 'closingHeadline',
      type: 'text',
      defaultValue: 'The Future Is Not Simply Built. It Is Engineered.',
    },
    { name: 'contactEmail', type: 'email' },
    { name: 'pressEmail', type: 'email' },
    { name: 'careersEmail', type: 'email' },
    { name: 'headquartersLabel', type: 'text' },
    {
      name: 'socialLinks',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: [
            { label: 'LinkedIn', value: 'linkedin' },
            { label: 'X / Twitter', value: 'x' },
            { label: 'YouTube', value: 'youtube' },
            { label: 'GitHub', value: 'github' },
          ],
        },
        { name: 'url', type: 'text', required: true },
        { name: 'label', type: 'text' },
      ],
    },
    {
      name: 'seoDefaults',
      type: 'group',
      fields: [
        { name: 'defaultTitle', type: 'text' },
        { name: 'titleSuffix', type: 'text', defaultValue: ' | ZERO & ONE' },
        { name: 'defaultDescription', type: 'textarea' },
        { name: 'defaultOgImage', type: 'upload', relationTo: 'media' },
      ],
    },
    { name: 'analyticsUmamiId', type: 'text' },
  ],
};
