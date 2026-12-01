import type { Metadata } from 'next';
import { ControlCenterClient } from '@/components/admin/ControlCenterClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Executive Control Center',
  description:
    'Unified ZERO & ONE website administration console for site settings, publishing, enquiries, and governance.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ControlCenterPage() {
  return <ControlCenterClient />;
}
