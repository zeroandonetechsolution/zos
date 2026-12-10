import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, Newspaper } from 'lucide-react';
import { getPublishedNews, getPublishedNewsBySlug } from '@/lib/site-content';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import { FadeReveal, ReadingProgressBar } from '@/components/motion/CinematicReveal';
import { ShareBar } from '@/components/newsroom/ShareBar';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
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

      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/60 to-midnight py-16 sm:py-20">
        <PageAtmosphere identity="chronicle" intensity="subtle" geometry={null} grid={false} />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-8">
          <Link
            href="/newsroom"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-gold transition-colors hover:text-champagne"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Newsroom</span>
          </Link>

          <FadeReveal delay={0.05}>
            <div className="mt-8 flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-wider text-teal">
              <span className="inline-flex items-center gap-1.5">
                <Newspaper className="h-3.5 w-3.5" />
                {n.announcementType.replace(/_/g, ' ')}
              </span>
              {n.publishedDate && (
                <span className="inline-flex items-center gap-1.5 text-muted">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(n.publishedDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-display text-4xl leading-tight text-ivory sm:text-5xl">
              {n.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ivory/80">
              {n.summary}
            </p>
          </FadeReveal>

          <div className="mt-8 border-t border-gold/20 pt-6">
            <ShareBar title={n.title} urlPath={`/newsroom/${slug}`} />
          </div>
        </div>
      </section>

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

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-8">
        <FadeReveal>
          <MarkdownProse content={n.bodyMarkdown} />
        </FadeReveal>
      </section>

      {related.length > 0 && (
        <section className="border-t border-gold/25 bg-navy/30 py-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-8">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                More from Newsroom
              </h2>
              <Link
                href="/newsroom"
                className="font-mono text-xs uppercase tracking-wider text-champagne hover:underline"
              >
                All Dispatches &rarr;
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/newsroom/${rel.slug}`}
                  className="group glass-panel rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1"
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-teal">
                    {rel.announcementType.replace(/_/g, ' ')}
                  </div>
                  <h3 className="mt-2 font-heading text-lg text-ivory group-hover:text-champagne">
                    {rel.title}
                  </h3>
                  <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-champagne">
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
