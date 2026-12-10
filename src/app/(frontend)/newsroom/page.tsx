import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, FileText } from 'lucide-react';
import { getPublishedNews } from '@/lib/site-content';
import {
  NewsroomExplorer,
  type NewsItemDTO,
} from '@/components/newsroom/NewsroomExplorer';
import { FadeReveal } from '@/components/motion/CinematicReveal';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { ChronicleTimeline } from '@/components/brand/ChronicleTimeline';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Newsroom | ZERO & ONE Product-Based Technology Company' },
  description:
    'Official newsroom of ZERO & ONE Tech Solution Private Limited: product updates, AI product announcements, engineering updates, and corporate press releases.',
  alternates: { canonical: '/newsroom' },
  openGraph: { title: 'Newsroom | ZERO & ONE', description: 'Official corporate announcements and product updates from ZERO & ONE.', url: '/newsroom', type: 'website', images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE Newsroom' }] },
  twitter: { card: 'summary_large_image', title: 'Newsroom | ZERO & ONE', description: 'Official announcements and product updates from ZERO & ONE.', images: ['/brand/logo-mark.png'] },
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
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/70 via-navy/35 to-midnight py-20">
        <PageAtmosphere identity="chronicle" intensity="subtle" geometry={null} grid={false} />
        <div
          aria-hidden="true"
          className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-30"
        />
        <ChronicleTimeline className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[110px] w-full opacity-70 sm:block" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal>
            <div className="max-w-3xl">
              <div className="kicker-line">The Chronicle</div>
              <h1 className="mt-5 font-display text-4xl leading-tight text-ivory sm:text-6xl">
                Corporate Announcements &amp; Official Dispatches.
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ivory/80">
                Verified announcements, product milestones, engineering updates, and official press releases from ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED.
              </p>
            </div>
          </FadeReveal>

          <div className="mt-8 flex flex-wrap items-center gap-4 text-xs font-mono uppercase tracking-wider text-muted">
            <Link
              href="/insights"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 text-ivory/85 transition-colors hover:border-champagne hover:text-champagne"
            >
              <BookOpen className="h-3.5 w-3.5 text-gold" />
              <span>Editorial Insights</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              href="/research"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 text-ivory/85 transition-colors hover:border-champagne hover:text-champagne"
            >
              <FileText className="h-3.5 w-3.5 text-teal" />
              <span>Research Publications</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8">
        <NewsroomExplorer items={items} />
      </section>
    </div>
  );
}
