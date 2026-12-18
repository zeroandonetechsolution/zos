import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Calendar, Newspaper } from 'lucide-react';
import { getPublishedNews, getPublishedNewsBySlug } from '@/lib/site-content';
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
  const item = (await getPublishedNewsBySlug(slug)) as {
    title?: string;
    summary?: string;
    publishedAt?: string;
    publishedDate?: string;
    updatedAt?: string;
    seo?: { title?: string; description?: string; canonicalUrl?: string; noIndex?: boolean };
  } | null;
  const title = withBrandTitle(item?.seo?.title || item?.title || 'Newsroom');
  const description = item?.seo?.description || item?.summary || undefined;
  const canonical = canonicalPath(item?.seo?.canonicalUrl, `/newsroom/${slug}`);
  const publishedTime = item?.publishedDate || item?.publishedAt || undefined;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      type: 'article',
      url: canonical,
      publishedTime,
      modifiedTime: item?.updatedAt || undefined,
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE logo' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/logo-mark.png'],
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
    publishedAt?: string;
    updatedAt?: string;
    featuredImage?: { url?: string | null; alt?: string | null } | number | null;
    seo?: { canonicalUrl?: string };
  };

  const media =
    n.featuredImage && typeof n.featuredImage === 'object' ? n.featuredImage : null;

  const related = allNews
    .map((doc) => (doc as unknown) as { slug: string; title: string; announcementType: string; publishedDate?: string })
    .filter((doc) => doc.slug !== slug)
    .slice(0, 3);

  const canonical = canonicalPath(n.seo?.canonicalUrl, `/newsroom/${slug}`);
  const pageUrl = absoluteUrl(canonical);
  const breadcrumbPath = canonical;
  const imageUrl = media?.url ? absoluteUrl(media.url) : absoluteUrl('/brand/logo-mark.png');

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: n.title,
      description: n.summary,
      datePublished: n.publishedDate || n.publishedAt || undefined,
      dateModified: n.updatedAt || n.publishedDate || n.publishedAt || undefined,
      articleSection: n.announcementType?.replace(/_/g, ' '),
      author: { '@id': `${COMPANY.siteUrl}/#organization` },
      publisher: { '@id': `${COMPANY.siteUrl}/#organization` },
      image: imageUrl,
      url: pageUrl,
      mainEntityOfPage: pageUrl,
    },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Newsroom', path: '/newsroom' }, { name: n.title, path: breadcrumbPath }]),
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
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[90px] w-full opacity-50 sm:block"
            />
          </>
        }
      >
        <div className="border-t border-gold/20 pt-6">
          <ShareBar title={n.title} urlPath={canonical} />
        </div>
      </EditorialHero>

      <SectionTransition tone="teal" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Official Dispatch"
          title="Corporate Announcement."
          description={n.summary}
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          {media?.url && (
            <StaggerItem>
              <div className="glass-card overflow-hidden rounded-lg p-2 sm:p-3">
                <img
                  src={media.url}
                  alt={media.alt || n.title}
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
              eyebrow={n.announcementType.replace(/_/g, ' ')}
              title={n.title}
              titleAs="h2"
              align="start"
              aside={
                <div className="max-w-xs space-y-4 text-sm">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                      Dispatch Type
                    </div>
                    <div className="mt-1 capitalize text-ivory/85">
                      {n.announcementType.replace(/_/g, ' ')}
                    </div>
                  </div>
                  {n.publishedDate && (
                    <div className="border-t border-gold/10 pt-3">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                        Published
                      </div>
                      <div className="mt-1 text-ivory/85">
                        {new Date(n.publishedDate).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </div>
                    </div>
                  )}
                  <div className="border-t border-gold/10 pt-3">
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                      Source
                    </div>
                    <div className="mt-1 text-ivory/85">ZERO &amp; ONE Newsroom</div>
                  </div>
                </div>
              }
            >
              <MarkdownProse content={n.bodyMarkdown} className="editorial-lede max-w-3xl" />
            </EditorialRow>
          </StaggerItem>

          <StaggerItem>
            <EditorialRow
              index="02 / 02"
              eyebrow="Continue Reading"
              title="More from the Newsroom."
              titleAs="h2"
              description="Return to the official corporate newsroom for additional verified dispatches."
              aside={
                <Link
                  href="/newsroom"
                  className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                >
                  <span>All Dispatches</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          </StaggerItem>

          {related.map((rel, index) => (
            <StaggerItem key={rel.slug}>
              <EditorialRow
                href={`/newsroom/${rel.slug}`}
                linkLabel={`Read ${rel.title}`}
                index={`${String(index + 1).padStart(2, '0')} / ${String(
                  related.length,
                ).padStart(2, '0')}`}
                eyebrow={rel.announcementType.replace(/_/g, ' ')}
                meta={
                  rel.publishedDate
                    ? new Date(rel.publishedDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : undefined
                }
                title={rel.title}
                aside={<EditorialRowAction>Read Dispatch</EditorialRowAction>}
              />
            </StaggerItem>
          ))}
        </StaggerGroup>

        <EditorialPageFooter
          note="Official dispatches are part of the ZERO & ONE corporate record."
          links={[
            { label: 'Newsroom', href: '/newsroom' },
            { label: 'Insights', href: '/insights' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </EditorialPageSection>
    </article>
  );
}
