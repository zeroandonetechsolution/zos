import type { Metadata } from 'next';
import { CorporatePageView } from '@/components/content/CorporatePageView';
import { getPublishedPageByPath } from '@/lib/site-content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageByPath('/terms-and-conditions');
  const title = page?.seo?.title || 'Terms & Conditions | ZERO & ONE';
  const absoluteTitle = title.includes('| ZERO & ONE') ? title : `${title} | ZERO & ONE`;
  const description = page?.seo?.description || page?.excerpt || 'Terms and Conditions for ZERO & ONE Tech Solution Private Limited website.';
  return {
    title: { absolute: absoluteTitle },
    description,
    alternates: { canonical: page?.seo?.canonicalUrl || '/terms-and-conditions' },
    openGraph: {
      title: absoluteTitle,
      description,
      url: '/terms-and-conditions',
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
    },
    twitter: { card: 'summary_large_image', title: absoluteTitle, description, images: ['/brand/logo-mark.png'] },
    robots: { index: true, follow: true },
  };
}

export default async function TermsPage() {
  const page = await getPublishedPageByPath('/terms-and-conditions');
  return (
    <CorporatePageView
      identity="legal"
      backdropImage="/images/global-horizon.jpg"
      page={
        (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
          title: 'Terms & Conditions',
          kicker: 'LEGAL & COMPLIANCE',
          heroHeadline: 'Terms & Conditions.',
          heroSubheadline:
            'Governing terms for accessing the ZERO & ONE corporate digital platform.',
          bodyMarkdown:
            'By accessing this corporate website operated by ZERO & ONE TECH SOLUTION PRIVATE LIMITED, you agree to comply with these Terms & Conditions.',
        }
      }
    />
  );
}
