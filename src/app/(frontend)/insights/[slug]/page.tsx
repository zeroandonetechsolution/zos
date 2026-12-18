import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Clock } from 'lucide-react';
import { getPublishedArticleBySlug, getPublishedArticles } from '@/lib/site-content';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialRowAction,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { ReadingProgressBar, StaggerGroup, StaggerItem } from '@/components/motion/CinematicReveal';
import { ShareBar } from '@/components/newsroom/ShareBar';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  COMPANY,
  absoluteUrl,
  breadcrumbJsonLd,
  canonicalPath,
  withBrandTitle,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = (await getPublishedArticleBySlug(slug)) as {
    title?: string; summary?: string; publishedAt?: string; updatedAt?: string;
    seo?: { title?: string; description?: string; canonicalUrl?: string; noIndex?: boolean };
  } | null;
  const title = withBrandTitle(article?.seo?.title || article?.title || 'Insight');
  const description = article?.seo?.description || article?.summary || undefined;

  const canonical = canonicalPath(article?.seo?.canonicalUrl, `/insights/${slug}`);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: 'article',
      url: canonical,
      publishedTime: article?.publishedAt || undefined,
      modifiedTime: article?.updatedAt || undefined,
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE logo' }],
    },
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
    updatedAt?: string;
    category?: { name?: string } | number | null;
    featuredImage?: { url?: string | null; alt?: string | null } | number | null;
    seo?: { canonicalUrl?: string };
  };

  const cat = a.category && typeof a.category === 'object' ? a.category : null;
  const media =
    a.featuredImage && typeof a.featuredImage === 'object'
      ? a.featuredImage
      : null;
  const canonical = canonicalPath(a.seo?.canonicalUrl, `/insights/${slug}`);
  const pageUrl = absoluteUrl(canonical);
  const breadcrumbPath = canonical;
  const imageUrl = media?.url ? absoluteUrl(media.url) : absoluteUrl('/brand/logo-mark.png');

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
      dateModified: a.updatedAt || undefined,
      author: {
        '@type': 'Organization',
        name: a.authorName || COMPANY.legalName,
        url: COMPANY.siteUrl,
      },
      url: pageUrl,
      image: imageUrl,
      publisher: { '@id': `${COMPANY.siteUrl}/#organization` },
      mainEntityOfPage: pageUrl,
    },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Insights', path: '/insights' }, { name: a.title, path: breadcrumbPath }]),
  ];

  return (
    <article className="bg-midnight text-ivory" data-page-identity="perspective">
      <ReadingProgressBar />
      <JsonLd data={jsonLd} />

      <EditorialHero
        identity="perspective"
        compact
        backLink={{ href: '/insights', label: 'Back to Insights' }}
        kicker={
          <span className="text-teal">{cat?.name || 'Editorial Insight'}</span>
        }
        title={a.title}
        deck={a.summary}
        meta={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
            <span>{a.authorName || 'ZERO & ONE Editorial'}</span>
            <span aria-hidden="true" className="h-3 w-px bg-gold/30" />
            <span className="inline-flex items-center gap-1.5 text-muted">
              <Clock className="h-3.5 w-3.5" />
              {a.readingTimeMinutes || 5} min read
            </span>
          </div>
        }
        atmosphere={{ intensity: 'subtle', geometry: null, grid: false }}
        decor={
          <div
            aria-hidden="true"
            className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-20"
          />
        }
      >
        <div className="border-t border-gold/20 pt-6">
          <ShareBar title={a.title} urlPath={canonical} />
        </div>
      </EditorialHero>

      <SectionTransition tone="gold" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Editorial Record"
          title="Essay & Context."
          description={a.summary}
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          {media?.url && (
            <StaggerItem>
              <div className="glass-card overflow-hidden rounded-lg p-2 sm:p-3">
                <img
                  src={media.url}
                  alt={media.alt || a.title}
                  width={1200}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="max-h-[460px] w-full rounded-md object-cover"
                />
              </div>
            </StaggerItem>
          )}

          <StaggerItem>
            <EditorialRow
              index="01 / 02"
              eyebrow="ZERO & ONE Editorial"
              title={a.title}
              titleAs="h2"
              align="start"
              aside={
                <div className="max-w-xs space-y-4 text-sm">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                      Author
                    </div>
                    <div className="mt-1 text-ivory/85">
                      {a.authorName || 'ZERO & ONE Editorial'}
                    </div>
                  </div>
                  <div className="border-t border-gold/10 pt-3">
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                      Reading Time
                    </div>
                    <div className="mt-1 text-ivory/85">
                      {a.readingTimeMinutes || 5} min read
                    </div>
                  </div>
                  {a.publishedAt && (
                    <div className="border-t border-gold/10 pt-3">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                        Published
                      </div>
                      <div className="mt-1 text-ivory/85">
                        {new Date(a.publishedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  )}
                </div>
              }
            >
              <MarkdownProse content={a.bodyMarkdown} className="editorial-lede max-w-3xl" />
            </EditorialRow>
          </StaggerItem>

          <StaggerItem>
            <EditorialRow
              index="02 / 02"
              eyebrow="Continue Reading"
              title="All Essays & Perspectives."
              titleAs="h2"
              description="Return to the editorial journal for additional architectural and institutional essays."
              aside={
                <Link
                  href="/insights"
                  className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                >
                  <span>All Insights</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          </StaggerItem>

          {related.map((rel, index) => (
            <StaggerItem key={rel.slug}>
              <EditorialRow
                href={`/insights/${rel.slug}`}
                linkLabel={`Read ${rel.title}`}
                index={`${String(index + 1).padStart(2, '0')} / ${String(
                  related.length,
                ).padStart(2, '0')}`}
                eyebrow={rel.authorName || 'ZERO & ONE Editorial'}
                meta={`${rel.readingTimeMinutes || 5} min read`}
                title={rel.title}
                aside={<EditorialRowAction>Read Essay</EditorialRowAction>}
              />
            </StaggerItem>
          ))}
        </StaggerGroup>

        <EditorialPageFooter
          note="Essays reflect the published ZERO & ONE editorial record."
          links={[
            { label: 'Insights', href: '/insights' },
            { label: 'Newsroom', href: '/newsroom' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </EditorialPageSection>
    </article>
  );
}
