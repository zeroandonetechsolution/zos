import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { getPublishedArticleBySlug, getPublishedArticles } from '@/lib/site-content';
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
  const article = (await getPublishedArticleBySlug(slug)) as {
    title?: string; summary?: string; publishedAt?: string;
    seo?: { title?: string; description?: string; canonicalUrl?: string; noIndex?: boolean };
  } | null;
  const title = article?.seo?.title || article?.title || 'Insight';
  const description = article?.seo?.description || article?.summary || undefined;

  const canonical = article?.seo?.canonicalUrl || `/insights/${slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, type: 'article', url: canonical, publishedTime: article?.publishedAt || undefined, images: [{ url: '/brand/logo-mark.png', alt: `${title} | ZERO & ONE` }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/logo-mark.png'] },
    robots: article?.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function InsightDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, allArticles] = await Promise.all([
    getPublishedArticleBySlug(slug),
    getPublishedArticles(4),
  ]);

  if (!article) notFound();

  const a = (article as unknown) as {
    slug: string;
    title: string;
    summary: string;
    bodyMarkdown?: string;
    authorName?: string;
    readingTimeMinutes?: number;
    publishedAt?: string;
    category?: { name?: string } | number | null;
    featuredImage?: { url?: string | null; alt?: string | null } | number | null;
  };

  const cat = a.category && typeof a.category === 'object' ? a.category : null;
  const media =
    a.featuredImage && typeof a.featuredImage === 'object'
      ? a.featuredImage
      : null;

  const related = allArticles
    .map((doc) => (doc as unknown) as { slug: string; title: string; authorName?: string; readingTimeMinutes?: number })
    .filter((doc) => doc.slug !== slug)
    .slice(0, 2);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: a.title,
      description: a.summary,
      datePublished: a.publishedAt || undefined,
      author: { '@type': 'Organization', name: a.authorName || COMPANY.legalName, '@id': `${COMPANY.siteUrl}/#organization` },
      url: absoluteUrl(`/insights/${slug}`),
      image: absoluteUrl('/brand/logo-mark.png'),
      publisher: { '@id': `${COMPANY.siteUrl}/#organization` },
      mainEntityOfPage: absoluteUrl(`/insights/${slug}`),
    },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Insights', path: '/insights' }, { name: a.title, path: `/insights/${slug}` }]),
  ];

  return (
    <article className="bg-midnight text-ivory" data-page-identity="perspective">
      <ReadingProgressBar />
      <JsonLd data={jsonLd} />

      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/60 to-midnight py-16 sm:py-20">
        <PageAtmosphere identity="perspective" intensity="subtle" geometry={null} grid={false} />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-8">
          <Link
            href="/insights"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-gold transition-colors hover:text-champagne"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Insights</span>
          </Link>

          <FadeReveal delay={0.05}>
            <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-gold">
              {cat?.name && <span className="text-teal">{cat.name}</span>}
              <span>{a.authorName || 'ZERO & ONE Editorial'}</span>
              <span className="inline-flex items-center gap-1 text-muted">
                <Clock className="h-3.5 w-3.5" />
                {a.readingTimeMinutes || 5} min read
              </span>
            </div>
            <h1 className="mt-4 font-display text-4xl leading-tight text-ivory sm:text-5xl">
              {a.title}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ivory/80">
              {a.summary}
            </p>
          </FadeReveal>

          <div className="mt-8 border-t border-gold/20 pt-6">
            <ShareBar title={a.title} urlPath={`/insights/${slug}`} />
          </div>
        </div>
      </section>

      {media?.url && (
        <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-8">
          <div className="overflow-hidden rounded-xl border border-gold/25 bg-navy/40">
            <img
              src={media.url}
              alt={media.alt || a.title}
              className="max-h-[460px] w-full object-cover"
            />
          </div>
        </div>
      )}

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-8">
        <FadeReveal>
          <div className="glass-panel rounded-xl p-6 sm:p-10">
            <MarkdownProse content={a.bodyMarkdown} />
          </div>
        </FadeReveal>
      </section>

      {related.length > 0 && (
        <section className="border-t border-gold/25 bg-navy/30 py-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-8">
            <div className="flex items-center justify-between">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                Continue Reading
              </h2>
              <Link
                href="/insights"
                className="font-mono text-xs uppercase tracking-wider text-champagne hover:underline"
              >
                All Insights &rarr;
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {related.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/insights/${rel.slug}`}
                  className="group glass-panel rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1"
                >
                  <div className="font-mono text-[10px] uppercase tracking-wider text-gold">
                    {rel.authorName || 'ZERO & ONE'} &middot;{' '}
                    {rel.readingTimeMinutes || 5} min
                  </div>
                  <h3 className="mt-2 font-heading text-lg text-ivory group-hover:text-champagne">
                    {rel.title}
                  </h3>
                  <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-champagne">
                    <span>Read Essay</span>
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
