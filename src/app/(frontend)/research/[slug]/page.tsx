import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Download, FileText } from 'lucide-react';
import { getPublishedResearchBySlug } from '@/lib/site-content';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import { FadeReveal, ReadingProgressBar } from '@/components/motion/CinematicReveal';
import { ShareBar } from '@/components/newsroom/ShareBar';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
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
      <section className="relative overflow-hidden border-b border-gold/25 bg-navy/40 py-20">
        <PageAtmosphere identity="discovery" intensity="subtle" geometry={null} />
        <CosmicGeometry
          variant="orbital"
          className="pointer-events-none absolute -right-24 top-1/2 hidden h-[480px] w-[480px] -translate-y-1/2 opacity-[0.32] lg:block"
        />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-8">
          <Link
            href="/research"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-gold hover:text-champagne"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Research</span>
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-4 font-mono text-xs uppercase tracking-wider text-teal">
            <span className="inline-flex items-center gap-2">
              <FileText className="h-3.5 w-3.5" />
              {r.researchArea.replace(/_/g, ' ')}
            </span>
            {r.publishedDate && (
              <span className="text-muted">
                Published{' '}
                {new Date(r.publishedDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            )}
          </div>

          <FadeReveal>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl leading-tight text-ivory">
              {r.title}
            </h1>
          </FadeReveal>

          {r.authors && r.authors.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-4 border-t border-gold/20 pt-5">
              {r.authors.map((a) => (
                <div key={a.name}>
                  <div className="text-sm font-medium text-champagne">{a.name}</div>
                  {a.role && <div className="text-xs text-muted">{a.role}</div>}
                </div>
              ))}
            </div>
          )}

          <div className="mt-6 border-t border-gold/15 pt-5">
            <ShareBar title={r.title} urlPath={`/research/${slug}`} />
          </div>
        </div>
      </section>

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-8 space-y-10">
        <div className="glass-panel rounded-lg p-6 sm:p-8">
          <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
            Abstract
          </div>
          <p className="mt-3 text-base leading-relaxed text-ivory/90">
            {r.abstract}
          </p>
          {r.publicationDocument?.url && (
            <a
              href={r.publicationDocument.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-2 text-xs font-mono uppercase tracking-wider text-champagne hover:bg-gold/10"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Document ({r.publicationDocument.filename || 'PDF'})</span>
            </a>
          )}
        </div>

        <MarkdownProse content={r.bodyMarkdown} />
      </section>
    </article>
  );
}
