import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, absoluteUrl, breadcrumbJsonLd, canonicalPath, withBrandTitle } from '@/lib/seo';
import {
  EditorialHero,
  EditorialPageSection,
  EditorialRow,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { StaggerGroup, StaggerItem } from '@/components/motion/CinematicReveal';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';

const INITIATIVE_DETAILS: Record<
  string,
  {
    label: string;
    kicker: string;
    title: string;
    description: string;
    body: string;
    icon?: string;
  }
> = {
  'international-collaboration': {
    label: 'International Collaboration',
    kicker: 'INITIATIVES / INTERNATIONAL',
    title: 'International Technology Collaboration.',
    description:
      'Future objectives in international technology markets, particularly Japan.',
    body:
      'ZERO & ONE has an interest in international technology markets, particularly Japan. These are strategic objectives and prospective opportunities, not existing partnerships or international operations.\\n\\n## Strategic Objectives\\n\\n- **International technology collaborations.** Exploring collaboration opportunities with technology organisations in international markets.\\n- **Japanese academic and institutional relationships.** Building prospective relationships with Japanese universities and research institutions.\\n- **Student training programmes.** Supporting student training as a future objective.\\n- **Technology workshops.** Prospective technology workshops for knowledge sharing.\\n- **Research collaborations.** Exploring research collaboration opportunities.\\n- **Knowledge exchange.** Prospective knowledge exchange with international partners.\\n- **International product expansion.** Long-term ambition to expand product reach to international markets.\\n\\nNone of these are existing partnerships, offices, or operations. They are presented as future objectives only.',
  },
  'academic-collaboration': {
    label: 'Academic Collaboration',
    kicker: 'INITIATIVES / ACADEMIC',
    title: 'Academic Collaboration.',
    description:
      'Prospective academic and research institution relationships.',
    body:
      'Academic collaboration is a prospective initiative focused on building relationships with universities, research institutions and scholarly communities. These are strategic objectives, not existing partnerships.\\n\\n## Prospective Focus Areas\\n\\n- University and research institution relationships\\n- Collaborative research projects\\n- Academic knowledge exchange\\n- Student engagement opportunities\\n\\nNo academic partnerships are currently active or confirmed.',
  },
  'technology-education': {
    label: 'Technology Education',
    kicker: 'INITIATIVES / EDUCATION',
    title: 'Technology Education.',
    description:
      'Prospective technology education and student training initiatives.',
    body:
      'Technology education initiatives aim to support student training, technology workshops, and knowledge exchange. These are future objectives, not existing programmes.\\n\\n## Prospective Focus Areas\\n\\n- Student training programmes\\n- Technology workshops\\n- Knowledge exchange sessions\\n- Educational resource sharing\\n\\nNo technology education programmes are currently active or confirmed.',
  },
  'workshops-and-training': {
    label: 'Workshops and Training',
    kicker: 'INITIATIVES / WORKSHOPS',
    title: 'Workshops and Training.',
    description:
      'Prospective workshops and training for knowledge sharing.',
    body:
      'Workshops and training are prospective opportunities for sharing technical knowledge with students, developers and industry professionals. No programmes are currently active.\\n\\n## Prospective Focus Areas\\n\\n- Technical workshops\\n- Developer training sessions\\n- Industry knowledge sharing\\n- Product orientation workshops\\n\\nNo workshops or training programmes are currently active or confirmed.',
  },
} as const;

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const detail = INITIATIVE_DETAILS[slug];
  if (!detail) {
    return {
      title: { absolute: withBrandTitle('Initiative | ZERO & ONE') },
      description: 'ZERO & ONE initiative details.',
    };
  }
  const title = withBrandTitle(`${detail.label} | ZERO & ONE`);
  return {
    title: { absolute: title },
    description: detail.description,
    alternates: { canonical: `/initiatives/${slug}` },
    openGraph: {
      title,
      description: detail.description,
      url: canonicalPath(`/initiatives/${slug}`),
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: detail.description,
      images: ['/brand/logo-mark.png'],
    },
  };
}

export default async function InitiativePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = INITIATIVE_DETAILS[slug];
  if (!detail) {
    notFound();
  }

  const canonical = canonicalPath(`/initiatives/${slug}`);
  const pageUrl = absoluteUrl(canonical);
  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            '@id': `${pageUrl}#webpage`,
            url: pageUrl,
            name: `${detail.label} | ZERO & ONE`,
            description: detail.description,
            isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
            about: { '@id': `${COMPANY.siteUrl}/#organization` },
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Initiatives', path: '/initiatives' },
            { name: detail.label, path: canonical },
          ]),
        ]}
      />
      <div className="bg-midnight text-ivory">
        <EditorialHero
          identity="origin"
          compact
          kicker={detail.kicker}
          title={detail.title}
          deck={detail.description}
          indexLabel="Initiatives"
          atmosphere={{ intensity: 'subtle', geometry: null }}
          meta={
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
              <span className="text-teal">Institutional Record</span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
              <span>ZERO &amp; ONE</span>
            </div>
          }
        >
          <Link
            href="/initiatives"
            className="editorial-link inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory"
          >
            <span>All Initiatives</span>
            <span className="h-3.5 w-3.5" />
          </Link>
        </EditorialHero>
        <SectionTransition tone="gold" ornament={false} className="my-0 border-0" />
        <EditorialPageSection>
          <EditorialSectionHeader
            index="01"
            kicker={detail.kicker}
            title={detail.title.replace(/\.$/, '') + '.'}
            description={detail.description}
          />
          <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-6">
            <StaggerItem>
              <EditorialRow
                index="01 / 01"
                eyebrow={detail.kicker}
                title="Future Objective."
                titleAs="h2"
                align="start"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                    ZERO &amp; ONE
                  </span>
                }
              >
                <p className="max-w-2xl text-base leading-relaxed text-ivory/85">
                  {detail.body}
                </p>
              </EditorialRow>
            </StaggerItem>
          </StaggerGroup>
          <div className="mt-12 border-t border-gold/20 pt-8">
            <p className="max-w-2xl text-sm leading-relaxed text-muted">
              This initiative is a future objective and prospective opportunity.
              No partnership, programme, or activity described here is currently
              active or confirmed.
            </p>
            <Link
              href="/initiatives"
              className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory"
            >
              <span>All Initiatives</span>
              <span className="h-3.5 w-3.5" />
            </Link>
          </div>
        </EditorialPageSection>
      </div>
    </>
  );
}
