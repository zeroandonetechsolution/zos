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
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default:
        settings.seoDefaults?.defaultTitle ||
        'ZERO & ONE — Multi-Product Technology Company',
      template: `%s${settings.seoDefaults?.titleSuffix || ' | ZERO & ONE'}`,
    },
    description:
      settings.seoDefaults?.defaultDescription ||
      'ZERO & ONE is a multi-product technology company developing software, artificial intelligence, large language models, intelligent automation, and decision intelligence.',
    openGraph: {
      type: 'website',
      siteName: settings.companyName,
      title: settings.seoDefaults?.defaultTitle || 'ZERO & ONE',
      description:
        settings.seoDefaults?.defaultDescription || settings.heroSupportingText,
    },
    robots: {
      index: true,
      follow: true,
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
  ] = await Promise.all([
    getSiteSettings(),
    getNavigationByLocation('header'),
    getNavigationByLocation('footer_corporate'),
    getNavigationByLocation('footer_technology'),
    getNavigationByLocation('footer_products'),
    getNavigationByLocation('footer_research'),
    getNavigationByLocation('footer_legal'),
  ]);

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${spaceGrotesk.variable} ${inter.variable} ${plexMono.variable}`}
    >
      <body className="min-h-screen bg-midnight text-ivory antialiased flex flex-col">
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
          />
        </MotionProvider>
      </body>
    </html>
  );
}
