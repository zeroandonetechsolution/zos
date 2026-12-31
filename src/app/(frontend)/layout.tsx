import type { Metadata } from 'next';
import {
  Cormorant_Garamond,
  Space_Grotesk,
  Inter,
  IBM_Plex_Mono,
} from 'next/font/google';
import './globals.css';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { PageTransition } from '@/components/layout/PageTransition';
import { MotionProvider } from '@/components/motion/MotionProvider';
import { getNavigationByLocation, getSiteSettings } from '@/lib/site-content';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, SITE_URL, organizationJsonLd, websiteJsonLd } from '@/lib/seo';

// The public shell reads navigation/settings from the ZOS database at request
// time. Keeping the segment dynamic prevents builds from touching any database
// (and therefore avoids accidental non-local access during `next build`).
export const dynamic = 'force-dynamic';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const baseUrl = SITE_URL;
  const title = settings.seoDefaults?.defaultTitle || COMPANY.defaultTitle;
  const description = settings.seoDefaults?.defaultDescription || COMPANY.defaultDescription;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: title,
      template: `%s${settings.seoDefaults?.titleSuffix || ' | ZERO & ONE'}`,
    },
    description,
    applicationName: COMPANY.brandName,
    keywords: [...COMPANY.keywords],
    authors: [{ name: COMPANY.brandName, url: baseUrl }],
    creator: COMPANY.brandName,
    publisher: COMPANY.brandName,
    category: 'technology',
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      locale: COMPANY.locale,
      url: baseUrl,
      siteName: COMPANY.brandName,
      title,
      description,
      images: [
        {
          url: '/brand/logo-mark.png',
          width: 512,
          height: 512,
          alt: `${COMPANY.brandName} — ${COMPANY.identity}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/logo-mark.png'],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    icons: {
      icon: [{ url: '/icon.png', type: 'image/png' }],
      apple: [{ url: '/brand/logo-mark.png' }],
      shortcut: ['/icon.png'],
    },
    manifest: '/site.webmanifest',
    verification: {
      // Set real tokens in env when available (do not invent).
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
      other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
        ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
        : undefined,
    },
  };
}

export default async function FrontendLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [
    settings,
    headerNav,
    footerCorporate,
    footerTechnology,
    footerProducts,
    footerResearch,
    footerLegal,
    footerInitiatives,
    footerConnect,
  ] = await Promise.all([
    getSiteSettings(),
    getNavigationByLocation('header'),
    getNavigationByLocation('footer_corporate'),
    getNavigationByLocation('footer_technology'),
    getNavigationByLocation('footer_products'),
    getNavigationByLocation('footer_research'),
    getNavigationByLocation('footer_legal'),
    getNavigationByLocation('footer_initiatives'),
    getNavigationByLocation('footer_connect'),
  ]);

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable}`}
    >
      <body className="min-h-screen bg-midnight text-ivory antialiased flex flex-col">
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
        <MotionProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:bg-gold focus:px-4 focus:py-2 focus:text-midnight focus:font-medium"
          >
            Skip to main content
          </a>
          <SiteHeader navItems={headerNav} />
          <main id="main-content" className="flex-1">
            <PageTransition>{children}</PageTransition>
          </main>
          <SiteFooter
            settings={settings}
            corporateLinks={footerCorporate}
            technologyLinks={footerTechnology}
            productLinks={footerProducts}
            researchLinks={footerResearch}
            legalLinks={footerLegal}
            initiativesLinks={footerInitiatives}
            connectLinks={footerConnect}
          />
        </MotionProvider>
      </body>
    </html>
  );
}
