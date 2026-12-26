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
    page?.seo?.title || 'About ZERO & ONE | Product-Based Technology Company',
  );
  const description =
    page?.seo?.description ||
    'Learn about Zero & One Tech Solution Pvt., Ltd., a product-based technology company building software, AI, LLM, and automation products.';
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
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'AboutPage', '@id': `${pageUrl}#webpage`, url: pageUrl, name: 'About ZERO & ONE', description: 'About Zero & One Tech Solution Pvt., Ltd., a global product-based technology company.', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
        breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About', path: canonical }]),
      ]} />
      <CorporatePageView
        showAboutNav
        showStackedLogo
        page={
          (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
            title: 'About ZERO & ONE',
            routePath: '/about',
            kicker: 'WHO WE ARE',
            heroHeadline: 'A Global Product-Based Technology Company.',
            heroSubheadline:
              'We are a global product-based technology company building software products, AI products, LLM solutions, technology platforms, and intelligent automation systems that empower individuals, businesses, and industries worldwide.',
            bodyMarkdown:
              'Zero & One Tech Solution Pvt., Ltd. is an independent global product-based technology company focused on software product development, AI product development, large language model (LLM) solutions, AI-powered applications, technology platforms, intelligent automation, and enterprise technology products.\n\n## Leadership\n\nZERO & ONE is led by Founder & CEO Jegatheeshwar, Managing Director Angel Rubi, Chief Technical Officer Jai Surya, Chief Operating Officer Sham Prathik, and Director Thanunathan.\n\n[Learn more about our leadership](/about/leadership).',
          }
        }
      />
    </>
  );
}
