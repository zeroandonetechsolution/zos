import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { getPublishedResearch } from '@/lib/site-content';
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { InteractiveCard } from '@/components/motion/InteractiveCard';
import { CosmicGeometry } from '@/components/brand/CosmicGeometry';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import {
  EditorialHero,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Research & Innovation in AI, LLMs & Software Products | ZERO & ONE' },
  description:
    'Research and innovation from ZERO & ONE, a product-based technology company, across artificial intelligence products, LLM solutions, software engineering, intelligent automation, and digital innovation.',
  alternates: { canonical: '/research' },
  openGraph: { title: 'Research & Innovation | ZERO & ONE', description: 'AI, LLM, software product, and intelligent automation research from ZERO & ONE.', url: '/research', type: 'website', images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE Research' }] },
  twitter: { card: 'summary_large_image', title: 'Research & Innovation | ZERO & ONE', description: 'AI, LLM, and software product research from ZERO & ONE.', images: ['/brand/logo-mark.png'] },
};

const AREAS = [
  { key: '', label: 'All Disciplines' },
  { key: 'ai', label: 'Artificial Intelligence' },
  { key: 'llm', label: 'LLM Research' },
  { key: 'software', label: 'Software Engineering' },
  { key: 'automation', label: 'Intelligent Automation' },
  { key: 'decision_intelligence', label: 'Decision Intelligence' },
  { key: 'emerging', label: 'Emerging Technologies' },
];

export default async function ResearchPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string }>;
}) {
  const { area } = await searchParams;
  const docs = await getPublishedResearch(30, area || undefined);

  return (
    <div className="bg-midnight text-ivory" data-page-identity="discovery">
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${COMPANY.siteUrl}/research#webpage`, url: `${COMPANY.siteUrl}/research`, name: 'Research & Innovation | ZERO & ONE', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
        breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Research', path: '/research' }]),
      ]} />

      <EditorialHero
        identity="discovery"
        kicker="The Discovery"
        title="Beyond What Exists. Into What Is Possible."
        deck="Verified research publications, technical papers, and architectural studies authored by ZERO & ONE engineering and research groups."
        indexLabel="Research Journal"
        atmosphere={{ intensity: 'subtle', geometry: null }}
        decor={
          <CosmicGeometry
            variant="orbital"
            className="pointer-events-none absolute -right-24 top-1/2 hidden h-[560px] w-[560px] -translate-y-1/2 opacity-[0.35] lg:block"
          />
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-teal">Published Technical Notes</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>ZERO &amp; ONE</span>
          </div>
        }
      >
        <nav
          aria-label="Filter research by discipline"
          className="flex flex-wrap gap-2 border-t border-gold/20 pt-6"
        >
          {AREAS.map((a) => {
            const active = (area || '') === a.key;
            return (
              <Link
                key={a.key || 'all'}
                href={a.key ? `/research?area=${a.key}` : '/research'}
                aria-current={active ? 'page' : undefined}
                className={`rounded-full border px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight ${
                  active
                    ? 'border-gold bg-gold font-medium text-midnight'
                    : 'border-gold/25 text-ivory/80 hover:border-gold hover:text-champagne'
                }`}
              >
                {a.label}
              </Link>
            );
          })}
        </nav>
      </EditorialHero>

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <EditorialSectionHeader
          index="01"
          kicker="Selected Papers"
          title="Research Publications."
          description="Technical notes and architectural studies from the ZERO & ONE research record."
          action={
            <Link
              href="/technology"
              className="editorial-link inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne"
            >
              <span>Technology Domains</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <div className="mt-10">
          {docs.length === 0 ? (
            <div className="editorial-surface rounded-lg p-10 text-center text-muted">
              No published research publications match the selected discipline yet.
            </div>
          ) : (
            <StaggerGroup
              staggerDelay={0.07}
              className="grid grid-cols-1 gap-6 md:grid-cols-2"
            >
              {docs.map((item, index) => {
                const r = (item as unknown) as {
                  slug: string;
                  title: string;
                  researchArea: string;
                  abstract: string;
                  publishedDate?: string;
                  authors?: Array<{ name: string; role?: string }>;
                };
                return (
                  <StaggerItem key={r.slug} className="flex">
                    <InteractiveCard className="flex w-full" intensity={5}>
                      <Link
                        href={`/research/${r.slug}`}
                        className="group block w-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
                      >
                        <article className="glass-card flex h-full flex-col justify-between overflow-hidden rounded-lg p-7 sm:p-9">
                          <div>
                            <div className="flex items-center justify-between gap-4 border-b border-gold/15 pb-4">
                              <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                                <FileText className="h-3.5 w-3.5" />
                                {r.researchArea.replace(/_/g, ' ')}
                              </span>
                              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/35">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.16em]">
                              <span className="text-gold">Research Note</span>
                              {r.publishedDate && (
                                <>
                                  <span aria-hidden="true" className="h-3 w-px bg-gold/25" />
                                  <span className="text-muted">
                                    {new Date(r.publishedDate).toLocaleDateString('en-US', {
                                      year: 'numeric',
                                      month: 'short',
                                    })}
                                  </span>
                                </>
                              )}
                            </div>

                            <h2 className="mt-4 font-display text-[1.9rem] font-normal leading-[1.12] tracking-[-0.02em] text-ivory transition-colors group-hover:text-champagne sm:text-[2.1rem]">
                              {r.title}
                            </h2>
                            <p className="mt-4 text-sm leading-relaxed text-muted">
                              {r.abstract}
                            </p>
                          </div>

                          <div className="mt-8 flex items-center justify-between gap-4 border-t border-gold/15 pt-5">
                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/65">
                              {r.authors?.map((a) => a.name).join(', ') || 'ZERO & ONE Research'}
                            </span>
                            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne">
                              <span>Read Paper</span>
                              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </span>
                          </div>
                        </article>
                      </Link>
                    </InteractiveCard>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          )}
        </div>
      </section>
    </div>
  );
}
