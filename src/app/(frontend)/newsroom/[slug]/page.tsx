import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Calendar, Newspaper } from 'lucide-react';
import { getPublishedNews, getPublishedNewsBySlug } from '@/lib/site-content';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import { EditorialHero } from '@/components/content/Editorial';
import { FadeReveal, ReadingProgressBar } from '@/components/motion/CinematicReveal';
import { ShareBar } from '@/components/newsroom/ShareBar';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { ChronicleTimeline } from '@/components/brand/ChronicleTimeline';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd, absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedNewsBySlug(slug);
  const title = item?.seo?.title || item?.title || 'Newsroom';
  const description = item?.seo?.description || item?.summary || undefined;

  return {
    title,
    description,
    alternates: {
      canonical: item?.seo?.canonicalUrl || `/newsroom/${slug}`,
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: `/newsroom/${slug}`,
      publishedTime:
        (item as { publishedDate?: string } | null)?.publishedDate || undefined,
    },
    robots: item?.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [item, allNews] = await Promise.all([
    getPublishedNewsBySlug(slug),
    getPublishedNews(4),
  ]);

  if (!item) notFound();

  const n = (item as unknown) as {
    slug: string;
    title: string;
    announcementType: string;
    summary: string;
    bodyMarkdown?: string;
    publishedDate?: string;
    featuredImage?: { url?: string | null; alt?: string | null } | number | null;
  };

  const media =
    n.featuredImage && typeof n.featuredImage === 'object' ? n.featuredImage : null;

  const related = allNews
    .map((doc) => (doc as unknown) as { slug: string; title: string; announcementType: string; publishedDate?: string })
    .filter((doc) => doc.slug !== slug)
    .slice(0, 3);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: n.title,
      description: n.summary,
      datePublished: n.publishedDate || undefined,
      articleSection: n.announcementType?.replace(/_/g, ' '),
      author: { '@id': `${COMPANY.siteUrl}/#organization` },
      publisher: { '@id': `${COMPANY.siteUrl}/#organization` },
      image: absoluteUrl('/brand/logo-mark.png'),
      url: absoluteUrl(`/newsroom/${slug}`),
      mainEntityOfPage: absoluteUrl(`/newsroom/${slug}`),
    },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Newsroom', path: '/newsroom' }, { name: n.title, path: `/newsroom/${slug}` }]),
  ];

  return (
    <article className="bg-midnight text-ivory" data-page-identity="chronicle">
      <ReadingProgressBar />
      <JsonLd data={jsonLd} />

      <EditorialHero
        identity="chronicle"
        compact
        backLink={{ href: '/newsroom', label: 'Back to Newsroom' }}
        kicker={
          <span className="inline-flex items-center gap-2 text-teal">
            <Newspaper className="h-3.5 w-3.5" />
            {n.announcementType.replace(/_/g, ' ')}
          </span>
        }
        title={n.title}
        deck={n.summary}
        meta={
          n.publishedDate ? (
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/55">
              <Calendar className="h-3.5 w-3.5 text-gold" />
              {new Date(n.publishedDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>
          ) : undefined
        }
        atmosphere={{ intensity: 'subtle', geometry: null, grid: false }}
        decor={
          <>
            <div
              aria-hidden="true"
              className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-20"
            />
            <ChronicleTimeline className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[90px] w-full opacity-50 sm:block" />
          </>
        }
      >
        <div className="border-t border-gold/20 pt-6">
          <ShareBar title={n.title} urlPath={`/newsroom/${slug}`} />
        </div>
      </EditorialHero>

      {media?.url && (
        <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-8">
          <div className="overflow-hidden rounded-xl border border-gold/25 bg-navy/40">
            <img
              src={media.url}
              alt={media.alt || n.title}
              className="max-h-[460px] w-full object-cover"
            />
          </div>
        </div>
      )}

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-8 sm:py-16">
        <FadeReveal>
          <div className="editorial-surface rounded-xl p-7 sm:p-10 lg:p-12">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 pb-5">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                Official Corporate Dispatch
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/35">
                ZERO &amp; ONE Newsroom
              </span>
            </div>
            <MarkdownProse content={n.bodyMarkdown} className="editorial-lede" />
          </div>
        </FadeReveal>
      </section>

      {related.length > 0 && (
        <section className="border-t border-gold/25 bg-navy/30 py-14 sm:py-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                More from Newsroom
              </h2>
              <Link
                href="/newsroom"
                className="editorial-link font-mono text-[10px] uppercase tracking-[0.18em] text-champagne"
              >
                All Dispatches &rarr;
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/newsroom/${rel.slug}`}
                  className="group glass-panel rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne sm:p-7"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                    <span>{rel.announcementType.replace(/_/g, ' ')}</span>
                    {rel.publishedDate && (
                      <span className="text-muted">
                        {new Date(rel.publishedDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-xl font-normal leading-snug text-ivory transition-colors group-hover:text-champagne">
                    {rel.title}
                  </h3>
                  <div className="mt-5 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne">
                    <span>Read</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
