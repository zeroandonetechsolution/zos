import type { Metadata } from 'next';
import { CorporatePageView } from '@/components/content/CorporatePageView';
import { getPublishedPageByPath } from '@/lib/site-content';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  COMPANY,
  absoluteUrl,
  breadcrumbJsonLd,
  canonicalPath,
  withBrandTitle,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageByPath('/about');
  const title = withBrandTitle(
    page?.seo?.title || 'About ZERO & ONE | Independent Multi-Product Technology Company',
  );
  const description =
    page?.seo?.description ||
    'Learn about Zero & One Tech Solution Pvt., Ltd., an independent multi-product technology company building software, AI, LLM, and automation products.';
  const canonical = canonicalPath(page?.seo?.canonicalUrl, '/about');
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/logo-mark.png'],
    },
    robots: page?.seo?.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export default async function AboutPage() {
  const page = await getPublishedPageByPath('/about');
  const canonical = canonicalPath(page?.seo?.canonicalUrl, '/about');
  const pageUrl = absoluteUrl(canonical);
  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'AboutPage',
            '@id': `${pageUrl}#webpage`,
            url: pageUrl,
            name: 'About ZERO & ONE',
            description:
              'About Zero & One Tech Solution Pvt., Ltd., an independent multi-product technology company.',
            isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
            about: { '@id': `${COMPANY.siteUrl}/#organization` },
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'About', path: canonical },
          ]),
        ]}
      />
      <CorporatePageView
        showAboutNav
        showStackedLogo
        page={
          (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
            title: 'About ZERO & ONE',
            routePath: '/about',
            kicker: 'WHO WE ARE',
            heroHeadline: 'An Independent Multi-Product Technology Company.',
            heroSubheadline:
              'ZERO & ONE is an independent, multi-product technology company developing software, applications, AI products, LLM solutions, automation systems, and digital platforms.',
            bodyMarkdown:
              'Zero & One Tech Solution Pvt., Ltd. is an independent, multi-product technology company developing software, applications, AI products, LLM solutions, automation systems, and digital platforms. Product concepts are published with transparent lifecycle labels and are not presented as launched unless verified.\n\n## Leadership\n\nThe founder-provided leadership team includes Jegatheeshwar S (Founder & CEO; Chairman of the Board of Directors), Angel Rubi (President & Managing Director), Thanunathan (Executive Director), Mani Bharathi (Non-Executive Director & Chief Strategy Officer), Jai Surya (CTO; proposed Independent Director), and Sham Prathick (COO; Vice Chairman). Founder-provided roles are not independently verified against statutory records, and proposed roles are not confirmed legal appointments.\n\n[Learn more about our leadership](/about/leadership).',
          }
        }
      />
    </>
  );
}
