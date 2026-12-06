import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FileText, Newspaper } from 'lucide-react';
import { getPublishedArticles } from '@/lib/site-content';
import {
  InsightsExplorer,
  type ArticleItemDTO,
} from '@/components/newsroom/InsightsExplorer';
import { FadeReveal } from '@/components/motion/CinematicReveal';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Insights',
  description:
    'Editorial perspectives on systems engineering, artificial intelligence, and decision intelligence from ZERO & ONE.',
  alternates: {
    canonical: '/insights',
  },
  openGraph: {
    title: 'Editorial Insights | ZERO & ONE',
    description:
      'Essays, architectural deep dives, and institutional perspectives from ZERO & ONE.',
    url: '/insights',
    type: 'website',
  },
};

export default async function InsightsPage() {
  const articles = await getPublishedArticles(60);

  const items: ArticleItemDTO[] = articles.map((item) => {
    const a = (item as unknown) as {
      slug: string;
      title: string;
      summary: string;
      authorName?: string;
      readingTimeMinutes?: number;
      featured?: boolean;
      publishedAt?: string;
      category?: { name?: string; slug?: string } | number | null;
      featuredImage?: { url?: string | null; alt?: string | null } | number | null;
    };

    const cat = a.category && typeof a.category === 'object' ? a.category : null;
    const media =
      a.featuredImage && typeof a.featuredImage === 'object'
        ? a.featuredImage
        : null;

    return {
      slug: a.slug,
      title: a.title,
      summary: a.summary,
      authorName: a.authorName,
      readingTimeMinutes: a.readingTimeMinutes,
      featured: Boolean(a.featured),
      publishedAt: a.publishedAt,
      categoryName: cat?.name ?? null,
      categorySlug: cat?.slug ?? null,
      imageUrl: media?.url ?? null,
      imageAlt: media?.alt ?? null,
    };
  });

  return (
    <div className="bg-midnight text-ivory" data-page-identity="perspective">
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/70 via-navy/35 to-midnight py-20">
        <PageAtmosphere identity="perspective" intensity="subtle" geometry={null} grid={false} />
        <div
          aria-hidden="true"
          className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-30"
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal>
            <div className="max-w-3xl">
              <div className="kicker-line">The Perspective</div>
              <h1 className="mt-5 font-display text-4xl leading-tight text-ivory sm:text-6xl">
                Engineering &amp; Architecture Perspectives.
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ivory/80">
                Essays, architectural deep dives, and institutional thinking from the engineers and researchers at ZERO &amp; ONE.
              </p>
            </div>
          </FadeReveal>

          <div className="mt-8 flex flex-wrap items-center gap-4 text-xs font-mono uppercase tracking-wider text-muted">
            <Link
              href="/newsroom"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 text-ivory/85 transition-colors hover:border-champagne hover:text-champagne"
            >
              <Newspaper className="h-3.5 w-3.5 text-teal" />
              <span>Corporate Newsroom</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              href="/research"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 text-ivory/85 transition-colors hover:border-champagne hover:text-champagne"
            >
              <FileText className="h-3.5 w-3.5 text-gold" />
              <span>Research Publications</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8">
        <InsightsExplorer items={items} />
      </section>
    </div>
  );
}
