import type { CollectionConfig } from 'payload';
import { staffAccess } from './shared';

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['fullName', 'email', 'enquiryType', 'status', 'createdAt'],
  },
  access: {
    read: staffAccess('enquiries', 'read'),
    create: () => true, // Public enquiry endpoint validates & rate-limits
    update: staffAccess('enquiries', 'update'),
    delete: staffAccess('enquiries', 'delete'),
  },
  fields: [
    { name: 'fullName', type: 'text', required: true, maxLength: 120 },
    { name: 'email', type: 'email', required: true },
    { name: 'organization', type: 'text', maxLength: 140 },
    {
      name: 'enquiryType',
      type: 'select',
      required: true,
      defaultValue: 'general',
      options: [
        { label: 'General Institutional', value: 'general' },
        { label: 'Product Inquiry', value: 'product' },
        { label: 'Research Collaboration', value: 'research' },
        { label: 'Strategic Partnership', value: 'partnership' },
        { label: 'Careers', value: 'careers' },
        { label: 'Media & Press', value: 'media' },
      ],
    },
    { name: 'subject', type: 'text', required: true, maxLength: 180 },
    { name: 'message', type: 'textarea', required: true, maxLength: 5000 },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'In Review', value: 'in_review' },
        { label: 'Responded', value: 'responded' },
        { label: 'Archived', value: 'archived' },
      ],
    },
    { name: 'internalNotes', type: 'textarea', maxLength: 2000 },
    { name: 'sourceIp', type: 'text', maxLength: 64 },
  ],
};
