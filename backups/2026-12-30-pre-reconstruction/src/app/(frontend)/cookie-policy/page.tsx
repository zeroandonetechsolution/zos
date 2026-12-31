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

const ROUTE_PATH = '/cookie-policy';
const FALLBACK_DESCRIPTION =
  'Cookie Policy for Zero & One Tech Solution Pvt., Ltd. website.';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageByPath(ROUTE_PATH);
  const title = withBrandTitle(page?.seo?.title || 'Cookie Policy');
  const description = page?.seo?.description || page?.excerpt || FALLBACK_DESCRIPTION;
  const canonical = canonicalPath(page?.seo?.canonicalUrl, ROUTE_PATH);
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

export default async function CookiePolicyPage() {
  const page = await getPublishedPageByPath(ROUTE_PATH);
  const canonical = canonicalPath(page?.seo?.canonicalUrl, ROUTE_PATH);
  const pageUrl = absoluteUrl(canonical);
  const description =
    page?.seo?.description ||
    page?.excerpt ||
    'Cookie Policy for Zero & One Tech Solution Pvt., Ltd. website.';
  const breadcrumbPath = canonical;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: page?.title || 'Cookie Policy',
      description,
      isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
      about: { '@id': `${COMPANY.siteUrl}/#organization` },
    },
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Cookie Policy', path: breadcrumbPath },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <CorporatePageView
        identity="legal"
        backdropImage="/images/global-horizon.jpg"
        page={
          (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
            title: 'Cookie Policy',
            kicker: 'LEGAL & COMPLIANCE',
            heroHeadline: 'Cookie Policy.',
            heroSubheadline:
              'Minimal, privacy-conscious cookie usage across the ZERO & ONE platform.',
            bodyMarkdown:
              'ZERO & ONE uses strictly necessary HTTP-only cookies to maintain secure authentication sessions and security protections on administrative routes. We do not deploy third-party advertising cookies or cross-site behavioral trackers.',
          }
        }
      />
    </>
  );
}
