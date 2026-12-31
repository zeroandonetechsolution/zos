import type { Metadata } from 'next';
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

const INITIATIVES = [
  {
    slug: 'international-collaboration',
    label: 'International Collaboration',
    href: '/initiatives/international-collaboration',
    kicker: 'INITIATIVES / INTERNATIONAL',
    title: 'International Technology Collaboration.',
    summary:
      'ZERO & ONE has an interest in international technology markets, particularly Japan. Future objectives include international technology collaborations, Japanese academic and institutional relationships, student training programmes, technology workshops, research collaborations, knowledge exchange, and international product expansion.',
    icon: 'Globe',
  },
  {
    slug: 'academic-collaboration',
    label: 'Academic Collaboration',
    href: '/initiatives/academic-collaboration',
    kicker: 'INITIATIVES / ACADEMIC',
    title: 'Academic Collaboration.',
    summary:
      'Academic collaboration is a prospective initiative focused on building relationships with universities, research institutions and scholarly communities. These are strategic objectives, not existing partnerships.',
    icon: 'BookOpen',
  },
  {
    slug: 'technology-education',
    label: 'Technology Education',
    href: '/initiatives/technology-education',
    kicker: 'INITIATIVES / EDUCATION',
    title: 'Technology Education.',
    summary:
      'Technology education initiatives aim to support student training, technology workshops, and knowledge exchange. These are future objectives, not existing programmes.',
    icon: 'GraduationCap',
  },
  {
    slug: 'workshops-and-training',
    label: 'Workshops and Training',
    href: '/initiatives/workshops-and-training',
    kicker: 'INITIATIVES / WORKSHOPS',
    title: 'Workshops and Training.',
    summary:
      'Workshops and training are prospective opportunities for sharing technical knowledge with students, developers and industry professionals. No programmes are currently active.',
    icon: 'LayoutGrid',
  },
] as const;

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const title = withBrandTitle('Initiatives | Multi-Product Technology Company');
  const description =
    'ZERO & ONE initiatives: international collaboration, academic collaboration, technology education, and workshops and training — future objectives presented as strategic opportunities.';
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/initiatives' },
    openGraph: {
      title,
      description,
      url: canonicalPath('/initiatives'),
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/logo-mark.png'],
    },
  };
}

export default async function InitiativesPage() {
  const canonical = canonicalPath('/initiatives');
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
            name: 'Initiatives | ZERO & ONE',
            description:
              'ZERO & ONE initiatives: international collaboration, academic collaboration, technology education, and workshops and training.',
            isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
            about: { '@id': `${COMPANY.siteUrl}/#organization` },
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Initiatives', path: canonical },
          ]),
        ]}
      />
      <div className="bg-midnight text-ivory">
        <EditorialHero
          identity="origin"
          compact
          kicker="INITIATIVES"
          title="Initiatives."
          deck="Future objectives presented as strategic opportunities — not existing partnerships or programmes."
          indexLabel="Initiatives"
          atmosphere={{ intensity: 'subtle', geometry: null }}
          meta={
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
              <span className="text-teal">Institutional Record</span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
              <span>ZERO &amp; ONE</span>
            </div>
          }
        />
        <SectionTransition tone="gold" ornament={false} className="my-0 border-0" />
        <EditorialPageSection>
          <EditorialSectionHeader
            index="01"
            kicker="Strategic Objectives"
            title="Long-Term Ambitions."
            description={
              <>
                ZERO & ONE has an interest in international technology markets, particularly Japan. All initiatives described below are{' '}
                <em className="font-normal italic text-champagne">future objectives</em>, presented as prospective opportunities rather than existing partnerships.
              </>
            }
          />
          <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-8">
            {INITIATIVES.map((initiative, index) => (
              <StaggerItem key={initiative.slug}>
                <EditorialRow
                  index={`${String(index + 1).padStart(2, '0')} / ${String(INITIATIVES.length).padStart(2, '0')}`}
                  eyebrow={initiative.kicker}
                  title={initiative.title}
                  titleAs="h2"
                  align="start"
                  aside={
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                      ZERO &amp; ONE
                    </span>
                  }
                >
                  <p className="max-w-2xl text-base leading-relaxed text-ivory/85">
                    {initiative.summary}
                  </p>
                  <div className="mt-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-gold/70">
                    <span>Future Objective</span>
                    <Link
                      href={initiative.href}
                      className="rounded-full border border-gold/30 px-3 py-1 text-[10px] transition-colors hover:border-champagne hover:text-champagne"
                    >
                      Explore
                    </Link>
                  </div>
                </EditorialRow>
              </StaggerItem>
            ))}
          </StaggerGroup>
          <div className="mt-12 border-t border-gold/20 pt-8">
            <p className="max-w-2xl text-sm leading-relaxed text-muted">
              These initiatives represent strategic directions and prospective
              opportunities. No partnerships, academic relationships, training
              programmes, or workshops are currently active or confirmed.
            </p>
          </div>
        </EditorialPageSection>
      </div>
    </>
  );
}
