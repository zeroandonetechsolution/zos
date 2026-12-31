import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Layers, FlaskConical } from 'lucide-react';
import { getPublishedTechnologies } from '@/lib/site-content';
import { TechEcosystemIcon } from '@/components/home/TechEcosystemIcon';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialRowAction,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Technology Domains | ZERO & ONE' },
  description:
    'ZERO & ONE technology domains: software, AI, LLM, intelligent automation, FinTech, technology platforms, and R&D.',
  alternates: { canonical: '/technology' },
  openGraph: {
    title: 'Technology Domains | ZERO & ONE',
    description:
      'ZERO & ONE technology domains: software, AI, LLM, intelligent automation, FinTech, technology platforms, and R&D.',
    url: '/technology',
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE technology' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Technology Domains | ZERO & ONE',
    description:
      'ZERO & ONE technology domains: software, AI, LLM, intelligent automation, FinTech, technology platforms, and R&D.',
    images: ['/brand/logo-mark.png'],
  },
};

export default async function TechnologyPage() {
  const technologies = await getPublishedTechnologies();
  const total = String(technologies.length).padStart(2, '0');

  return (
    <div className="bg-midnight text-ivory" data-page-identity="intelligence">
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${COMPANY.siteUrl}/technology#webpage`, url: `${COMPANY.siteUrl}/technology`, name: 'Technology Domains | ZERO & ONE', description: 'ZERO & ONE technology domains: software products, AI applications, LLM-based systems, intelligent automation, and research.', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
        breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Technology', path: '/technology' }]),
      ]} />

      <EditorialHero
        identity="intelligence"
        compact
        kicker="The Intelligence"
        title="A Convergence of Technology."
        deck="ZERO & ONE develops software products, AI applications, LLM-based systems, intelligent automation platforms, FinTech and Decision Intelligence, technology platforms, and R&D across eight technology domains."
        indexLabel={`${total} Technology Domains`}
        backdropImage="/images/ecosystem-infinity.jpg"
        backdropOpacity={0.18}
        atmosphere={{ intensity: 'subtle' }}
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-teal">Engineering Disciplines</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>Applied Research &amp; Product Domains</span>
          </div>
        }
      />

      <SectionTransition tone="teal" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Capability Architecture"
          title="Connected Technology Domains."
          description="Explore the technology domains and applied research areas that constitute the ZERO & ONE product ecosystem."
          action={
            <Link
              href="/research"
              className="editorial-link inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne"
            >
              <span>Research Notes</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          {technologies.map((item, index) => {
            const tech = (item as unknown) as {
              slug: string;
              name: string;
              shortTagline?: string;
              summary?: string;
              iconKey?: string;
            };
            return (
              <StaggerItem key={tech.slug}>
                <EditorialRow
                  href={`/technology/${tech.slug}`}
                  linkLabel={`Inspect ${tech.name}`}
                  index={`${String(index + 1).padStart(2, '0')} / ${total}`}
                  eyebrow={
                    <span className="inline-flex items-center gap-2 text-teal">
                      <TechEcosystemIcon iconKey={tech.iconKey} className="h-4 w-4 text-gold" />
                      {tech.shortTagline}
                    </span>
                  }
                  title={tech.name}
                  description={tech.summary}
                  aside={<EditorialRowAction>Inspect Capability</EditorialRowAction>}
                />
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        <EditorialSectionHeader
          index="02"
          kicker="Adjacent Ecosystems"
          title="Technology Applied."
          description="Connect the technology domains to the product and research record."
          className="mt-14"
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          <StaggerItem>
            <EditorialRow
              href="/products"
              linkLabel="Explore ZERO & ONE products"
              index="01 / 02"
              eyebrow={
                <span className="inline-flex items-center gap-2 text-gold">
                  <Layers className="h-4 w-4" />
                  Product Ecosystem
                </span>
              }
              title="Technology applied to product directions."
              description="Explore the ZERO & ONE product directions and their lifecycle status."
              aside={<EditorialRowAction>Explore Products</EditorialRowAction>}
            />
          </StaggerItem>

          <StaggerItem>
            <EditorialRow
              href="/research"
              linkLabel="View ZERO & ONE research"
              index="02 / 02"
              eyebrow={
                <span className="inline-flex items-center gap-2 text-teal">
                  <FlaskConical className="h-4 w-4" />
                  Research &amp; Innovation
                </span>
              }
              title="Inquiry that precedes architecture."
              description="Read exploratory technical notes and architectural studies across the technology domains."
              aside={<EditorialRowAction>View Research</EditorialRowAction>}
            />
          </StaggerItem>
        </StaggerGroup>

        <EditorialPageFooter
          note="Technology domains describe ZERO &amp; ONE engineering disciplines and applied research areas."
          links={[
            { label: 'Research', href: '/research' },
            { label: 'Products', href: '/products' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </EditorialPageSection>
    </div>
  );
}
