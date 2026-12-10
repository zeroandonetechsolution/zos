import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { getPublishedResearch } from '@/lib/site-content';
import {
  FadeReveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { InteractiveCard } from '@/components/motion/InteractiveCard';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { CosmicGeometry } from '@/components/brand/CosmicGeometry';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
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
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/60 to-midnight py-20">
        <PageAtmosphere identity="discovery" intensity="subtle" geometry={null} />
        <CosmicGeometry
          variant="orbital"
          className="pointer-events-none absolute -right-24 top-1/2 hidden h-[560px] w-[560px] -translate-y-1/2 opacity-[0.4] lg:block"
        />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal>
            <div className="max-w-3xl">
              <div className="kicker-line">The Discovery</div>
              <h1 className="mt-5 font-display text-4xl sm:text-6xl text-ivory">
                Beyond What Exists. Into What Is Possible.
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ivory/80">
                Verified research publications, technical papers, and architectural studies authored by ZERO &amp; ONE engineering and research groups.
              </p>
            </div>
          </FadeReveal>

          <div className="mt-10 flex flex-wrap gap-2 border-t border-gold/20 pt-6">
            {AREAS.map((a) => {
              const active = (area || '') === a.key;
              return (
                <Link
                  key={a.key || 'all'}
                  href={a.key ? `/research?area=${a.key}` : '/research'}
                  className={`rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                    active
                      ? 'border-gold bg-gold text-midnight font-medium'
                      : 'border-gold/25 text-ivory/80 hover:border-gold hover:text-champagne'
                  }`}
                >
                  {a.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        {docs.length === 0 ? (
          <div className="glass-panel rounded-lg p-10 text-center text-muted">
            No published research publications match the selected discipline yet.
          </div>
        ) : (
          <StaggerGroup
            staggerDelay={0.07}
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            {docs.map((item) => {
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
                    className="group glass-panel flex w-full flex-col justify-between rounded-lg p-8 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1"
                  >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-teal">
                        <FileText className="h-3.5 w-3.5" />
                        {r.researchArea.replace(/_/g, ' ')}
                      </span>
                      {r.publishedDate && (
                        <span className="font-mono text-xs text-muted">
                          {new Date(r.publishedDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-4 font-heading text-2xl text-ivory group-hover:text-champagne">
                      {r.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {r.abstract}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-gold/15 pt-4">
                    <span className="font-mono text-xs text-ivory/75">
                      {r.authors?.map((a) => a.name).join(', ') || 'ZERO & ONE Research'}
                    </span>
                    <ArrowRight className="h-4 w-4 text-champagne transition-transform group-hover:translate-x-1" />
                  </div>
                  </Link>
                  </InteractiveCard>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}
      </section>
    </div>
  );
}
