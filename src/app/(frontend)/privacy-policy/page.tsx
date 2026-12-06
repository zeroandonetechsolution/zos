import type { Metadata } from 'next';
import { CorporatePageView } from '@/components/content/CorporatePageView';
import { getPublishedPageByPath } from '@/lib/site-content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageByPath('/privacy-policy');
  return {
    title: page?.seo?.title || 'Privacy Policy',
    description: page?.seo?.description || page?.excerpt || undefined,
  };
}

export default async function PrivacyPolicyPage() {
  const page = await getPublishedPageByPath('/privacy-policy');
  return (
    <CorporatePageView
      identity="legal"
      backdropImage="/images/global-horizon.jpg"
      page={
        (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
          title: 'Privacy Policy',
          kicker: 'LEGAL & COMPLIANCE',
          heroHeadline: 'Privacy Policy.',
          heroSubheadline:
            'How ZERO & ONE TECH SOLUTION PRIVATE LIMITED handles, protects, and minimizes personal information.',
          bodyMarkdown:
            'ZERO & ONE TECH SOLUTION PRIVATE LIMITED respects individual privacy and practices strict data minimization across our corporate website and digital platforms.',
        }
      }
    />
  );
}
