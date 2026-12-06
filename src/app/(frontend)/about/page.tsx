import type { Metadata } from 'next';
import { CorporatePageView } from '@/components/content/CorporatePageView';
import { getPublishedPageByPath } from '@/lib/site-content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageByPath('/about');
  return {
    title: page?.seo?.title || page?.title || 'About ZERO & ONE',
    description: page?.seo?.description || page?.excerpt || undefined,
  };
}

export default async function AboutPage() {
  const page = await getPublishedPageByPath('/about');
  return (
    <CorporatePageView
      showAboutNav
      showStackedLogo
      page={
        (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
          title: 'About ZERO & ONE',
          routePath: '/about',
          kicker: 'WHO WE ARE',
          heroHeadline: 'A Multi-Product Technology Company.',
          heroSubheadline:
            'We are a technology company with a long-term vision to build, own and deliver innovative products that empower individuals, businesses and industries worldwide.',
          bodyMarkdown:
            'ZERO & ONE TECH SOLUTION PRIVATE LIMITED is an independent multi-product technology institution dedicated to foundational software, artificial intelligence, large language models, intelligent automation, and decision intelligence.',
        }
      }
    />
  );
}
