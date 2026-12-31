import type { Metadata } from 'next';
import { GazetteReader } from '@/components/newsletter/GazetteReader';
import type { GazetteSettings } from '@/content/newsletter';
import { getSiteSettings } from '@/lib/site-content';

const TITLE =
  'The Zero & One Gazette — A Vintage Ten-Page Demonstration Edition';
const DESCRIPTION =
  'A ten-page vintage-style demonstration newsletter from ZERO & ONE: company principles, MIRACLE LAMP, research notes, leadership and Do or Die.';

export const metadata: Metadata = {
  title: { absolute: `${TITLE} | ZERO & ONE` },
  description: DESCRIPTION,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
  openGraph: {
    title: `${TITLE} | ZERO & ONE`,
    description: DESCRIPTION,
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${TITLE} | ZERO & ONE`,
    description: DESCRIPTION,
    images: ['/brand/logo-mark.png'],
  },
};

export default async function NewsletterPage() {
  const settings = await getSiteSettings();

  const gazetteSettings: GazetteSettings = {
    legalName: settings.legalName || 'Zero & One Tech Solution Pvt., Ltd.',
    slogan: settings.slogan || 'Build From Zero, Powered By Innovation.',
    contactEmail: settings.contactEmail,
    contactPhone: settings.contactPhone,
    headquartersLabel: settings.headquartersLabel,
    socialLinks: settings.socialLinks ?? [],
  };

  return <GazetteReader settings={gazetteSettings} />;
}
