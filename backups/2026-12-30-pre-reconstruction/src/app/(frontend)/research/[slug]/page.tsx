import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Download, FileText } from 'lucide-react';
import { getPublishedResearchBySlug } from '@/lib/site-content';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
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
  const doc = await getPublishedResearchBySlug(slug);
  const title = withBrandTitle(doc?.seo?.title || doc?.title || 'Technical Note');
  const description = doc?.seo?.description || doc?.abstract || undefined;
  const canonical = canonicalPath(doc?.seo?.canonicalUrl, `/research/${slug}`);
  const updatedAt = (doc as { updatedAt?: string } | null)?.updatedAt;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'article',
      modifiedTime: updatedAt || undefined,
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE logo' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/logo-mark.png'] },
    robots: doc?.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function ResearchDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = await getPublishedResearchBySlug(slug);

  if (!doc) notFound();

  const r = (doc as unknown) as {
    title: string;
    researchArea: string;
    abstract: string;
    bodyMarkdown?: string;
    publishedDate?: string;
    updatedAt?: string;
    authors?: Array<{ name: string; role?: string }>;
    publicationDocument?: { url?: string; filename?: string } | null;
    seo?: { canonicalUrl?: string };
  };

  const canonical = canonicalPath(r.seo?.canonicalUrl, `/research/${slug}`);
  const pageUrl = absoluteUrl(canonical);
  const breadcrumbPath = canonical;

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'TechArticle', headline: r.title, description: r.abstract, datePublished: r.publishedDate || undefined, dateModified: r.updatedAt || undefined, author: (r.authors || []).length ? r.authors?.map(a => ({ '@type': 'Person', name: a.name })) : [{ '@id': `${COMPANY.siteUrl}/#organization` }], publisher: { '@id': `${COMPANY.siteUrl}/#organization` }, url: pageUrl, mainEntityOfPage: pageUrl, image: absoluteUrl('/brand/logo-mark.png') },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Research', path: '/research' }, { name: r.title, path: breadcrumbPath }]),
  ];

  return (
    <article className="bg-midnight text-ivory" data-page-identity="discovery">
      <JsonLd data={jsonLd} />
      <ReadingProgressBar />

      <EditorialHero
        identity="discovery"
        compact
        backLink={{ href: '/research', label: 'Back to Research' }}
        kicker={
          <span className="inline-flex items-center gap-2 text-teal">
            <FileText className="h-3.5 w-3.5" />
            {r.researchArea.replace(/_/g, ' ')}
          </span>
        }
        title={r.title}
        indexLabel={
          r.publishedDate
            ? `Published ${new Date(r.publishedDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}`
            : 'Technical Note'
        }
        atmosphere={{ intensity: 'subtle', geometry: null }}
      >
        <div className="grid grid-cols-1 gap-6 border-t border-gold/20 pt-6 lg:grid-cols-12 lg:items-end">
          {r.authors && r.authors.length > 0 && (
            <div className="flex flex-wrap gap-x-8 gap-y-4 lg:col-span-7">
              {r.authors.map((a) => (
                <div key={a.name}>
                  <div className="text-sm font-medium text-champagne">{a.name}</div>
                  {a.role && <div className="mt-0.5 text-xs text-muted">{a.role}</div>}
                </div>
              ))}
            </div>
          )}
          <div className="lg:col-span-5 lg:justify-self-end">
            <ShareBar title={r.title} urlPath={canonical} />
          </div>
        </div>
      </EditorialHero>

      <SectionTransition tone="teal" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Technical Note Record"
          title="Abstract & Metadata."
          description={r.abstract}
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          <StaggerItem>
            <EditorialRow
              index="01 / 03"
              eyebrow="Abstract"
              title="Research Abstract."
              titleAs="h2"
              align="start"
              aside={
                <div className="max-w-xs space-y-4 text-sm">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                      Research Area
                    </div>
                    <div className="mt-1 text-ivory/85">
                      {r.researchArea.replace(/_/g, ' ')}
                    </div>
                  </div>
                  {r.publishedDate && (
                    <div className="border-t border-gold/10 pt-3">
                      <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                        Date
                      </div>
                      <div className="mt-1 text-ivory/85">
                        {new Date(r.publishedDate).toLocaleDateString('en-US', {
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
              <p className="text-[0.975rem] leading-[1.85] text-ivory/90 sm:text-base">
                {r.abstract}
              </p>
              {r.publicationDocument?.url && (
                <a
                  href={r.publicationDocument.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne transition-colors hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    Download Document ({r.publicationDocument.filename || 'PDF'})
                  </span>
                </a>
              )}
            </EditorialRow>
          </StaggerItem>

          <StaggerItem>
            <EditorialRow
              index="02 / 03"
              eyebrow="Working Note"
              title="Technical Note."
              titleAs="h2"
              align="start"
              aside={
                r.authors && r.authors.length > 0 ? (
                  <div className="max-w-xs">
                    <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                      Authors
                    </div>
                    <div className="mt-2 space-y-2.5">
                      {r.authors.map((a) => (
                        <div key={a.name}>
                          <div className="text-ivory/85">{a.name}</div>
                          {a.role && <div className="text-xs text-muted">{a.role}</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : undefined
              }
            >
              <MarkdownProse content={r.bodyMarkdown} className="editorial-lede max-w-3xl" />
            </EditorialRow>
          </StaggerItem>

          <StaggerItem>
            <EditorialRow
              index="03 / 03"
              eyebrow="Research Index"
              title="Explore Additional Notes."
              titleAs="h2"
              description="Review the full research record or continue into the technology ecosystem."
              aside={
                <Link
                  href="/research"
                  className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                >
                  <span>All Research</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              }
            />
          </StaggerItem>
        </StaggerGroup>

        <EditorialPageFooter
          note="This technical note is part of the ZERO & ONE research record and is not a peer-reviewed publication."
          links={[
            { label: 'Research', href: '/research' },
            { label: 'Technology', href: '/technology' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </EditorialPageSection>
    </article>
  );
}
