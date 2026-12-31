import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { getPublishedResearch } from '@/lib/site-content';
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialRowAction,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Research Notes & Technical Writing | ZERO & ONE' },
  description:
    'Public technical notes from ZERO & ONE on artificial intelligence, LLM systems, software engineering, automation, and decision intelligence.',
  alternates: { canonical: '/research' },
  openGraph: {
    title: 'Research Notes & Technical Writing | ZERO & ONE',
    description:
      'Public technical notes from ZERO & ONE on artificial intelligence, LLM systems, software engineering, automation, and decision intelligence.',
    url: '/research',
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE Research' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Research Notes & Technical Writing | ZERO & ONE',
    description:
      'Public technical notes from ZERO & ONE on artificial intelligence, LLM systems, software engineering, automation, and decision intelligence.',
    images: ['/brand/logo-mark.png'],
  },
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
  const total = String(docs.length).padStart(2, '0');

  return (
    <div className="bg-midnight text-ivory" data-page-identity="discovery">
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${COMPANY.siteUrl}/research#webpage`, url: `${COMPANY.siteUrl}/research`, name: 'Research Notes & Technical Writing | ZERO & ONE', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
        breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Research', path: '/research' }]),
      ]} />

      <EditorialHero
        identity="discovery"
        compact
        kicker="The Discovery"
        title="Beyond What Exists. Into What Is Possible."
        deck="Technical working notes and architectural studies shared by ZERO & ONE for context. These notes are exploratory and are not presented as peer-reviewed publications."
        indexLabel="Research Journal"
        atmosphere={{ intensity: 'subtle', geometry: null }}
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-teal">Technical Notes</span>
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

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Technical Notes"
          title="Research Notes."
          description="Exploratory technical notes and architectural studies from the ZERO & ONE research record."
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

        {docs.length === 0 ? (
          <div className="glass-card mt-10 rounded-lg p-10 text-center text-muted">
            No technical notes match the selected discipline yet.
          </div>
        ) : (
          <StaggerGroup staggerDelay={0.07} className="mt-10 space-y-5">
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
                <StaggerItem key={r.slug}>
                  <EditorialRow
                    href={`/research/${r.slug}`}
                    linkLabel={`Read ${r.title}`}
                    index={`${String(index + 1).padStart(2, '0')} / ${total}`}
                    eyebrow={
                      <span className="inline-flex items-center gap-2 text-teal">
                        <FileText className="h-3.5 w-3.5" />
                        {r.researchArea.replace(/_/g, ' ')}
                      </span>
                    }
                    meta={
                      r.publishedDate
                        ? new Date(r.publishedDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                          })
                        : 'Research Note'
                    }
                    title={r.title}
                    description={r.abstract}
                    aside={<EditorialRowAction>Read Technical Note</EditorialRowAction>}
                  >
                    {r.authors && r.authors.length > 0 && (
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/55">
                        {r.authors.map((author) => author.name).join(', ')}
                      </p>
                    )}
                  </EditorialRow>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        )}

        <EditorialPageFooter
          note="Technical notes are shared as part of the ZERO & ONE research record."
          links={[
            { label: 'Technology', href: '/technology' },
            { label: 'Insights', href: '/insights' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </EditorialPageSection>
    </div>
  );
}
