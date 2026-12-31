import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, FileText, Newspaper } from 'lucide-react';
import { getPublishedNews } from '@/lib/site-content';
import {
  NewsroomExplorer,
  type NewsItemDTO,
} from '@/components/newsroom/NewsroomExplorer';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { ChronicleTimeline } from '@/components/brand/ChronicleTimeline';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Newsroom | ZERO & ONE Product-Based Technology Company' },
  description:
    'Official newsroom of Zero & One Tech Solution Pvt., Ltd.: product updates, AI product announcements, engineering updates, and corporate press releases.',
  alternates: { canonical: '/newsroom' },
  openGraph: {
    title: 'Newsroom | ZERO & ONE Product-Based Technology Company',
    description:
      'Official newsroom of Zero & One Tech Solution Pvt., Ltd.: product updates, AI product announcements, engineering updates, and corporate press releases.',
    url: '/newsroom',
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE Newsroom' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Newsroom | ZERO & ONE Product-Based Technology Company',
    description:
      'Official newsroom of Zero & One Tech Solution Pvt., Ltd.: product updates, AI product announcements, engineering updates, and corporate press releases.',
    images: ['/brand/logo-mark.png'],
  },
};

export default async function NewsroomPage() {
  const news = await getPublishedNews(60);

  const items: NewsItemDTO[] = news.map((item) => {
    const n = (item as unknown) as {
      slug: string;
      title: string;
      announcementType: string;
      summary: string;
      featured?: boolean;
      publishedDate?: string;
      featuredImage?: { url?: string | null; alt?: string | null } | number | null;
    };

    const media =
      n.featuredImage && typeof n.featuredImage === 'object'
        ? n.featuredImage
        : null;

    return {
      slug: n.slug,
      title: n.title,
      announcementType: n.announcementType,
      summary: n.summary,
      featured: Boolean(n.featured),
      publishedDate: n.publishedDate,
      imageUrl: media?.url ?? null,
      imageAlt: media?.alt ?? null,
    };
  });

  return (
    <div className="bg-midnight text-ivory" data-page-identity="chronicle">
      <JsonLd data={[{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${COMPANY.siteUrl}/newsroom#webpage`, url: `${COMPANY.siteUrl}/newsroom`, name: 'Newsroom | ZERO & ONE', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } }, breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Newsroom', path: '/newsroom' }])]} />

      <EditorialHero
        identity="chronicle"
        compact
        kicker="The Chronicle"
        title="Corporate Announcements & Official Dispatches."
        deck="Verified announcements, product milestones, engineering updates, and official press releases from Zero & One Tech Solution Pvt., Ltd."
        indexLabel="Official Newsroom"
        atmosphere={{ intensity: 'subtle', geometry: null, grid: false }}
        decor={
          <>
            <div
              aria-hidden="true"
              className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-25"
            />
            <ChronicleTimeline className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[110px] w-full opacity-70 sm:block" />
          </>
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-teal">Corporate Communications</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>Zero &amp; One Tech Solution Pvt., Ltd.</span>
          </div>
        }
        actions={
          <>
            <Link
              href="/insights"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/85 transition-colors hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <BookOpen className="h-3.5 w-3.5 text-gold" />
              <span>Editorial Insights</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              href="/research"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/85 transition-colors hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <FileText className="h-3.5 w-3.5 text-teal" />
              <span>Research Publications</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              href="/newsletter"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/85 transition-colors hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <Newspaper className="h-3.5 w-3.5 text-gold" />
              <span>The Gazette</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </>
        }
      />

      <SectionTransition tone="teal" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Official Dispatches"
          title="The Dispatch Record."
          description="Verified corporate, product, engineering, and press dispatches from ZERO & ONE."
          action={
            <Link
              href="/insights"
              className="editorial-link inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne"
            >
              <span>Editorial Insights</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div className="mt-10">
          <NewsroomExplorer items={items} />
        </div>

        <EditorialPageFooter
          note="Official announcements are part of the ZERO & ONE corporate record."
          links={[
            { label: 'Insights', href: '/insights' },
            { label: 'Research', href: '/research' },
            { label: 'The Gazette', href: '/newsletter' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </EditorialPageSection>
    </div>
  );
}
