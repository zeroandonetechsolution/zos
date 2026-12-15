import type { Metadata } from 'next';
import { CorporatePageView } from '@/components/content/CorporatePageView';
import { getPublishedPageByPath } from '@/lib/site-content';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublishedPageByPath('/cookie-policy');
  const title = page?.seo?.title || 'Cookie Policy | ZERO & ONE';
  const absoluteTitle = title.includes('| ZERO & ONE') ? title : `${title} | ZERO & ONE`;
  const description = page?.seo?.description || page?.excerpt || 'Cookie Policy for ZERO & ONE Tech Solution Private Limited website.';
  return {
    title: { absolute: absoluteTitle },
    description,
    alternates: { canonical: page?.seo?.canonicalUrl || '/cookie-policy' },
    openGraph: {
      title: absoluteTitle,
      description,
      url: '/cookie-policy',
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
    },
    twitter: { card: 'summary_large_image', title: absoluteTitle, description, images: ['/brand/logo-mark.png'] },
    robots: { index: true, follow: true },
  };
}

export default async function CookiePolicyPage() {
  const page = await getPublishedPageByPath('/cookie-policy');
  return (
    <CorporatePageView
      identity="legal"
      backdropImage="/images/global-horizon.jpg"
      page={
        (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
          title: 'Cookie Policy',
          kicker: 'LEGAL & COMPLIANCE',
          heroHeadline: 'Cookie Policy.',
          heroSubheadline:
            'Minimal, security-first cookie usage across the ZERO & ONE platform.',
          bodyMarkdown:
            'ZERO & ONE uses strictly necessary HTTP-only cookies to maintain secure administrative authentication sessions and CSRF protections. We do not deploy third-party advertising cookies.',
        }
      }
    />
  );
}
