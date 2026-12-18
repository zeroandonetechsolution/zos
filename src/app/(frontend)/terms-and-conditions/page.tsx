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

const ROUTE_PATH = '/terms-and-conditions';
const FALLBACK_DESCRIPTION =
  'Terms and Conditions for ZERO & ONE Tech Solution Private Limited website.';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageByPath(ROUTE_PATH);
  const title = withBrandTitle(page?.seo?.title || 'Terms & Conditions');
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

export default async function TermsPage() {
  const page = await getPublishedPageByPath(ROUTE_PATH);
  const canonical = canonicalPath(page?.seo?.canonicalUrl, ROUTE_PATH);
  const pageUrl = absoluteUrl(canonical);
  const description =
    page?.seo?.description ||
    page?.excerpt ||
    'Terms and Conditions for ZERO & ONE Tech Solution Private Limited website.';
  const breadcrumbPath = canonical;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: page?.title || 'Terms & Conditions',
      description,
      isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
      about: { '@id': `${COMPANY.siteUrl}/#organization` },
    },
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Terms & Conditions', path: breadcrumbPath },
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
    </>
  );
}
