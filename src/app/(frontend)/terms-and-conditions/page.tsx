import type { Metadata } from 'next';
import { CorporatePageView } from '@/components/content/CorporatePageView';
import { getPublishedPageByPath } from '@/lib/site-content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageByPath('/terms-and-conditions');
  return {
    title: page?.seo?.title || 'Terms & Conditions',
    description: page?.seo?.description || page?.excerpt || undefined,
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
