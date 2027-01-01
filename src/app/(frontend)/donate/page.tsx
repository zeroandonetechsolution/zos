import type { Metadata } from 'next';
import { Compass, Cpu, Layers, ShieldAlert } from 'lucide-react';
import { DonateExperience } from '@/components/donate/DonateExperience';
import { InfinityLightTrail } from '@/components/brand/InfinityLightTrail';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import {
  EditorialHero,
  EditorialLegendLink,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';
import { StaggerGroup, StaggerItem } from '@/components/motion/CinematicReveal';

export const metadata: Metadata = {
  title: { absolute: 'Support ZERO & ONE | Independent Multi-Product Technology Company' },
  description:
    'Support independent research and product engineering at ZERO & ONE, an independent multi-product technology company.',
  alternates: { canonical: '/donate' },
  openGraph: {
    title: 'Support ZERO & ONE | Independent Multi-Product Technology Company',
    description:
      'Support independent research and product engineering at ZERO & ONE, an independent multi-product technology company.',
    url: '/donate',
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'Support ZERO & ONE' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Support ZERO & ONE | Independent Multi-Product Technology Company',
    description:
      'Support independent research and product engineering at ZERO & ONE, an independent multi-product technology company.',
    images: ['/brand/logo-mark.png'],
  },
};

const DEVELOPMENT_PRIORITIES = [
  {
    icon: Cpu,
    title: 'Foundational R&D',
    description:
      'Independent research in epistemic AI grounding, constrained LLM tool interfaces, and resilient software primitives.',
  },
  {
    icon: Layers,
    title: 'MIRACLE LAMP Engineering',
    description:
      'Advancing the in-development decision-intelligence product direction for financial market analysis and risk management.',
  },
  {
    icon: Compass,
    title: 'Public Technical Notes',
    description:
      'Sharing exploratory engineering notes and architectural studies as product directions progress.',
  },
];

export default function DonatePage() {
  return (
    <div className="bg-midnight text-ivory" data-page-identity="impact">
      <JsonLd data={[{ '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${COMPANY.siteUrl}/donate#webpage`, url: `${COMPANY.siteUrl}/donate`, name: 'Support ZERO & ONE', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } }, breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Support & Contribute', path: '/donate' }])]} />

      <EditorialHero
        identity="impact"
        compact
        kicker="The Impact"
        title={
          <>
            BE PART OF WHAT WE{' '}
            <em className="font-normal italic text-champagne">BUILD.</em>
          </>
        }
        deck="Every meaningful innovation begins with an idea. Your support can help us turn ambitious ideas into technology that makes a difference."
        indexLabel="Voluntary Support"
        atmosphere={{ intensity: 'subtle', geometry: null, grid: false }}
        decor={
          <>
            <div
              aria-hidden="true"
              className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-20"
            />
            <InfinityLightTrail className="absolute right-4 top-1/2 hidden -translate-y-1/2 opacity-30 lg:flex" />
          </>
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-gold">Independent Product Development</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>ZERO &amp; ONE</span>
          </div>
        }
      />

      <SectionTransition tone="gold" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Contribution Intent"
          title="Support Independent Technology Development."
          description="Record your voluntary contribution intent with the ZERO & ONE institutional desk. Online payment gateway integration is pending; no payment is collected on this website."
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          <StaggerItem>
            <EditorialRow
              index="01 / 03"
              eyebrow="Contribution Intent"
              title="Independent Long-Horizon Innovation."
              titleAs="h2"
              description="ZERO & ONE is building proprietary software, artificial intelligence, and decision intelligence platforms from first principles. Voluntary contributions from supporters and well-wishers help accelerate independent research and early-stage product engineering without compromising technical integrity."
              align="start"
              headerOutside
              visual={{
                src: '/images/donate/support-and-growth.jpg',
                alt: 'A cupped golden hand offering a luminous sapling and seed beneath a radiant sun inside a star-filled arch.',
              }}
              aside={
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                  Support Charter
                </span>
              }
            >
              <DonateExperience />
            </EditorialRow>
          </StaggerItem>

          <StaggerItem>
            <EditorialRow
              index="02 / 03"
              eyebrow="Legal & Handling Disclosure"
              title="Contribution Handling."
              titleAs="h2"
              align="start"
              aside={
                <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                  <ShieldAlert className="h-4 w-4" />
                  Disclosure
                </span>
              }
            >
              <ul className="space-y-3 text-sm leading-relaxed text-muted">
                <li className="border-t border-gold/10 pt-3 first:border-t-0 first:pt-0">
                  <strong className="text-ivory">Legal Entity:</strong> ZERO &amp; ONE is a private technology company, not a registered charity, NGO, or nonprofit organization.
                </li>
                <li className="border-t border-gold/10 pt-3">
                  <strong className="text-ivory">Tax Status:</strong> Voluntary contributions are not tax-deductible and do not qualify for charitable or CSR tax exemptions.
                </li>
                <li className="border-t border-gold/10 pt-3">
                  <strong className="text-ivory">Handling:</strong> Contributions carry no equity, governance rights, or commercial product guarantees, and are intended to support research and product engineering at the company&rsquo;s discretion.
                </li>
              </ul>
            </EditorialRow>
          </StaggerItem>

          <StaggerItem>
            <EditorialRow
              index="03 / 03"
              eyebrow="Transparency"
              title="Product Lifecycle Disclosure."
              titleAs="h2"
              description="Product directions carry transparent lifecycle labels. Planned and in-development concepts are not commercial offerings."
              aside={
                <EditorialLegendLink href="/products/miracle-lamp">
                  View MIRACLE LAMP (In Development)
                </EditorialLegendLink>
              }
            />
          </StaggerItem>
        </StaggerGroup>

        <EditorialSectionHeader
          index="02"
          kicker="Transparency"
          title="Intended Use & Development Priorities."
          description="Voluntary support is directed toward the following development priorities."
          className="mt-14"
        />

        <StaggerGroup staggerDelay={0.07} className="mt-10 space-y-5">
          {DEVELOPMENT_PRIORITIES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title}>
                <EditorialRow
                  index={`${String(idx + 1).padStart(2, '0')} / ${String(
                    DEVELOPMENT_PRIORITIES.length,
                  ).padStart(2, '0')}`}
                  eyebrow={
                    <span className="inline-flex items-center gap-2 text-gold">
                      <Icon className="h-4 w-4" />
                      Priority
                    </span>
                  }
                  title={item.title}
                  titleAs="h2"
                  description={item.description}
                  aside={
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-champagne">
                      Development Priority
                    </span>
                  }
                />
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        <EditorialPageFooter
          note="Voluntary contributions support independent ZERO &amp; ONE research and product engineering. No payment is collected on this website."
          links={[
            { label: 'Products', href: '/products' },
            { label: 'Research', href: '/research' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </EditorialPageSection>
    </div>
  );
}
