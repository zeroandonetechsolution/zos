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
    page?.seo?.title || 'About ZERO & ONE | Multi-Product Technology Company',
  );
  const description =
    page?.seo?.description ||
    'Learn about ZERO & ONE, an emerging multi-product technology company building software, AI, LLM, automation and fintech products.';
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
              'About ZERO & ONE, an emerging multi-product technology company.',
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
            heroHeadline: 'A Multi-Product Technology Company Built From Zero.',
            heroSubheadline:
              'ZERO & ONE is an emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products.',
            bodyMarkdown:
              'ZERO & ONE is an emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products. As a product-based technology company, our work begins with a problem worth solving and moves through research, design, engineering and responsible testing toward practical, scalable products.\n\n## Our Name\n\nZERO & ONE reflects a simple idea. ZERO is the courage to begin — to build independently, question assumptions, and create opportunities without limitations. ONE is the ambition to be among the best — through innovation, determination, excellence, and execution. Together, ZERO & ONE represents the binary foundation of digital technology and the philosophy of building meaningful technology from zero.\n\n## What We Build\n\nWe develop software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products. Our long-term ambition is an independent technology ecosystem of multiple products serving individuals, businesses, educational institutions and industries across international markets.\n\n## Product Lifecycle\n\nProduct concepts are published with transparent lifecycle labels and are not presented as launched unless verified. MIRACLE LAMP is in development; HUMANITY LINK and ZOS PLANNER & MONITOR are planned.\n\n[Learn more about our leadership](/about/leadership).\n\n[Explore our technology domains](/technology).',
          }
        }
      />
    </>
  );
}
