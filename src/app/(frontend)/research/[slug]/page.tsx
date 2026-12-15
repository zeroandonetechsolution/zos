import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Download, FileText } from 'lucide-react';
import { getPublishedResearchBySlug } from '@/lib/site-content';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import { EditorialHero } from '@/components/content/Editorial';
import { FadeReveal, ReadingProgressBar } from '@/components/motion/CinematicReveal';
import { ShareBar } from '@/components/newsroom/ShareBar';
import { CosmicGeometry } from '@/components/brand/CosmicGeometry';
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
  const doc = await getPublishedResearchBySlug(slug);
  const title = doc?.seo?.title || doc?.title || 'Research Publication';
  const description = doc?.seo?.description || doc?.abstract || undefined;
  const canonical = doc?.seo?.canonicalUrl || `/research/${slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'article', images: [{ url: '/brand/logo-mark.png', alt: `${title} | ZERO & ONE` }] },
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
    authors?: Array<{ name: string; role?: string }>;
    publicationDocument?: { url?: string; filename?: string } | null;
  };

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'ScholarlyArticle', headline: r.title, description: r.abstract, datePublished: r.publishedDate || undefined, author: (r.authors || []).length ? r.authors?.map(a => ({ '@type': 'Person', name: a.name })) : [{ '@id': `${COMPANY.siteUrl}/#organization` }], publisher: { '@id': `${COMPANY.siteUrl}/#organization` }, url: absoluteUrl(`/research/${slug}`), image: absoluteUrl('/brand/logo-mark.png') },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Research', path: '/research' }, { name: r.title, path: `/research/${slug}` }]),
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
            : 'Research Publication'
        }
        atmosphere={{ intensity: 'subtle', geometry: null }}
        decor={
          <CosmicGeometry
            variant="orbital"
            className="pointer-events-none absolute -right-24 top-1/2 hidden h-[480px] w-[480px] -translate-y-1/2 opacity-[0.3] lg:block"
          />
        }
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
            <ShareBar title={r.title} urlPath={`/research/${slug}`} />
          </div>
        </div>
      </EditorialHero>

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <FadeReveal className="space-y-8 lg:col-span-8">
            <div className="glass-panel rounded-lg p-7 sm:p-9">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                Abstract
              </div>
              <div aria-hidden="true" className="editorial-rule my-4" />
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
            </div>

            <div className="editorial-surface rounded-lg p-7 sm:p-10 lg:p-12">
              <MarkdownProse content={r.bodyMarkdown} className="editorial-lede max-w-3xl" />
            </div>
          </FadeReveal>

          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-28">
              <FadeReveal>
                <div className="editorial-surface rounded-lg p-6 sm:p-7">
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Publication Details
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-5" />
                  <dl className="space-y-4 text-sm">
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                        Research Area
                      </dt>
                      <dd className="mt-1 text-ivory/85">
                        {r.researchArea.replace(/_/g, ' ')}
                      </dd>
                    </div>
                    {r.publishedDate && (
                      <div className="border-t border-gold/10 pt-4">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                          Published
                        </dt>
                        <dd className="mt-1 text-ivory/85">
                          {new Date(r.publishedDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </dd>
                      </div>
                    )}
                    {r.authors && r.authors.length > 0 && (
                      <div className="border-t border-gold/10 pt-4">
                        <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                          Authors
                        </dt>
                        <dd className="mt-2 space-y-2.5">
                          {r.authors.map((a) => (
                            <div key={a.name}>
                              <div className="text-ivory/85">{a.name}</div>
                              {a.role && <div className="text-xs text-muted">{a.role}</div>}
                            </div>
                          ))}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </FadeReveal>

              <FadeReveal delay={0.06}>
                <div className="rounded-lg border border-gold/20 bg-navy/35 p-6 sm:p-7">
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Research Index
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    Explore additional technical notes and architectural studies from ZERO &amp;
                    ONE.
                  </p>
                  <Link
                    href="/research"
                    className="editorial-link mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne"
                  >
                    <span>All Research Publications</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </FadeReveal>
            </div>
          </aside>
        </div>
      </section>
    </article>
  );
}
