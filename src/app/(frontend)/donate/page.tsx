import type { Metadata } from 'next';
import { Compass, Cpu, Layers, ShieldAlert } from 'lucide-react';
import { DonateExperience } from '@/components/donate/DonateExperience';
import { InfinityLightTrail } from '@/components/brand/InfinityLightTrail';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import {
  EditorialCard,
  EditorialHero,
  EditorialLegendLink,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';
import {
  FadeReveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';

export const metadata: Metadata = {
  title: { absolute: 'Support ZERO & ONE | Product-Based Technology Company' },
  description:
    'Support ZERO & ONE Tech Solution Private Limited, a product-based technology company building software products, AI products, LLM solutions, and intelligent automation systems.',
  alternates: { canonical: '/donate' },
  openGraph: { title: 'Support ZERO & ONE — Be Part of What We Build', description: 'Support ZERO & ONE’s independent product development in AI, LLMs, software products, and intelligent automation.', url: '/donate', type: 'website', images: [{ url: '/brand/logo-mark.png', alt: 'Support ZERO & ONE' }] },
  twitter: { card: 'summary_large_image', title: 'Support ZERO & ONE', description: 'Support ZERO & ONE’s independent product development.', images: ['/brand/logo-mark.png'] },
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
      'Advancing our flagship financial decision intelligence and risk-visibility platform currently in active development.',
  },
  {
    icon: Compass,
    title: 'Open Technical Publications',
    description:
      'Publishing verifiable engineering notes, architectural studies, and transparent system documentation.',
  },
];

export default function DonatePage() {
  return (
    <div className="bg-midnight text-ivory" data-page-identity="impact">
      <JsonLd data={[{ '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${COMPANY.siteUrl}/donate#webpage`, url: `${COMPANY.siteUrl}/donate`, name: 'Support ZERO & ONE', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } }, breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Support & Contribute', path: '/donate' }])]} />

      <EditorialHero
        identity="impact"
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
          <div
            aria-hidden="true"
            className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-20"
          />
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-gold">Independent Product Development</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>ZERO &amp; ONE</span>
          </div>
        }
        media={
          <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-lg border border-gold/25 bg-gradient-to-b from-navy/70 via-midnight to-midnight p-7 lg:min-h-[480px] lg:p-9">
            <div
              aria-hidden="true"
              className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-25"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_18%,rgba(229,196,122,0.18),transparent_58%)]"
            />
            <div className="relative">
              <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.22em]">
                <span className="text-gold">The Impact</span>
                <span className="text-ivory/35">Support Charter</span>
              </div>
              <h2 className="mt-5 font-display text-3xl font-normal leading-tight tracking-[-0.02em] text-ivory sm:text-4xl">
                Independent Long-Horizon Innovation.
              </h2>
            </div>

            <div className="relative flex items-center justify-center py-8">
              <InfinityLightTrail size="lg" />
            </div>

            <div className="relative border-t border-gold/20 pt-5">
              <p className="text-sm leading-relaxed text-ivory/75">
                Voluntary contributions from supporters and well-wishers help accelerate independent research and early-stage product engineering without compromising technical integrity.
              </p>
            </div>
          </div>
        }
      />

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <EditorialSectionHeader
          index="01"
          kicker="Contribution Intent"
          title="Support Independent Technology Development."
          description="Record your voluntary contribution intent with the ZERO & ONE institutional desk. Online payment gateway integration is pending; no payment is collected on this website."
        />

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <DonateExperience />
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <FadeReveal>
              <div className="editorial-surface rounded-lg p-7 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Why Contributions Are Welcomed
                  </div>
                  <span className="font-mono text-[10px] text-ivory/30">01</span>
                </div>
                <h2 className="mt-4 font-display text-3xl font-normal leading-tight tracking-[-0.02em] text-ivory">
                  Independent Long-Horizon Innovation
                </h2>
                <div aria-hidden="true" className="editorial-rule my-5" />
                <p className="text-sm leading-relaxed text-muted">
                  ZERO &amp; ONE is building proprietary software, artificial intelligence, and decision intelligence platforms from first principles. Voluntary contributions from supporters and well-wishers help accelerate independent research and early-stage product engineering without compromising technical integrity.
                </p>
              </div>
            </FadeReveal>

            <FadeReveal delay={0.06}>
              <div className="editorial-surface rounded-lg p-7 sm:p-8">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-teal">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Legal &amp; Handling Disclosure</span>
                </div>
                <div aria-hidden="true" className="editorial-rule my-5" />
                <ul className="space-y-3 text-xs leading-relaxed text-muted">
                  <li className="border-t border-gold/10 pt-3 first:border-t-0 first:pt-0">
                    <strong className="text-ivory">Legal Entity:</strong> ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED is a private technology company, not a registered charity, NGO, or nonprofit organization.
                  </li>
                  <li className="border-t border-gold/10 pt-3">
                    <strong className="text-ivory">Tax Status:</strong> Voluntary contributions are not tax-deductible and do not qualify for charitable or CSR tax exemptions.
                  </li>
                  <li className="border-t border-gold/10 pt-3">
                    <strong className="text-ivory">Handling:</strong> Contributions carry no equity, governance rights, or commercial product guarantees, and are allocated at the company&rsquo;s discretion toward R&amp;D and platform development.
                  </li>
                </ul>
              </div>
            </FadeReveal>
          </aside>
        </div>
      </section>

      <SectionTransition tone="gold" />

      <section className="border-t border-gold/25 bg-charcoal/35 py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <EditorialSectionHeader
            index="02"
            kicker="Transparency"
            title="Intended Use & Development Priorities."
          />

          <StaggerGroup
            staggerDelay={0.07}
            className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            {DEVELOPMENT_PRIORITIES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title} className="h-full">
                  <EditorialCard
                    index={String(idx + 1).padStart(2, '0')}
                    eyebrow={
                      <span className="inline-flex items-center gap-2 text-gold">
                        <Icon className="h-4 w-4" />
                        Priority
                      </span>
                    }
                    title={item.title}
                  >
                    {item.description}
                  </EditorialCard>
                </StaggerItem>
              );
            })}
          </StaggerGroup>

          <div className="mt-10 flex flex-col gap-4 border-t border-gold/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-xs leading-relaxed text-muted">
              Product lifecycle status is published transparently through authorized institutional release processes.
            </p>
            <EditorialLegendLink href="/products/miracle-lamp">
              Inspect MIRACLE LAMP (In Development)
            </EditorialLegendLink>
          </div>
        </div>
      </section>
    </div>
  );
}
