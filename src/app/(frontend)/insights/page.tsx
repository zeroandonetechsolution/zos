import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FileText, Newspaper } from 'lucide-react';
import { getPublishedArticles } from '@/lib/site-content';
import {
  InsightsExplorer,
  type ArticleItemDTO,
} from '@/components/newsroom/InsightsExplorer';
import { EditorialHero } from '@/components/content/Editorial';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Insights on AI Products, Software Engineering & Technology | ZERO & ONE' },
  description:
    'Editorial insights from ZERO & ONE, a product-based technology company, on software product development, AI products, LLM solutions, intelligent automation, and digital innovation.',
  alternates: { canonical: '/insights' },
  openGraph: { title: 'Insights | ZERO & ONE', description: 'Perspectives on AI products, LLM solutions, software engineering, and product-based technology from ZERO & ONE.', url: '/insights', type: 'website', images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE Insights' }] },
  twitter: { card: 'summary_large_image', title: 'Insights | ZERO & ONE', description: 'Perspectives on AI products, LLM solutions, and software engineering from ZERO & ONE.', images: ['/brand/logo-mark.png'] },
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
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${COMPANY.siteUrl}/insights#webpage`, url: `${COMPANY.siteUrl}/insights`, name: 'Insights | ZERO & ONE', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
        breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Insights', path: '/insights' }]),
      ]} />

      <EditorialHero
        identity="perspective"
        kicker="The Perspective"
        title="Engineering & Architecture Perspectives."
        deck="Essays, architectural deep dives, and institutional thinking from the engineers and researchers at ZERO & ONE."
        indexLabel="Editorial Journal"
        atmosphere={{ intensity: 'subtle', geometry: null, grid: false }}
        decor={
          <div
            aria-hidden="true"
            className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-25"
          />
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-gold">Engineering &amp; Architecture</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>ZERO &amp; ONE Editorial</span>
          </div>
        }
        actions={
          <>
            <Link
              href="/newsroom"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/85 transition-colors hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <Newspaper className="h-3.5 w-3.5 text-teal" />
              <span>Corporate Newsroom</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
            <Link
              href="/research"
              className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-midnight/60 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/85 transition-colors hover:border-champagne hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <FileText className="h-3.5 w-3.5 text-gold" />
              <span>Research Publications</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </>
        }
      />

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 sm:py-16">
        <InsightsExplorer items={items} />
      </section>
    </div>
  );
}
