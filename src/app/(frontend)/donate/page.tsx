import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Compass, Cpu, Layers, ShieldAlert } from 'lucide-react';
import { DonateExperience } from '@/components/donate/DonateExperience';
import { InfinityLightTrail } from '@/components/brand/InfinityLightTrail';
import { AtmosphericParticles } from '@/components/motion/AtmosphericParticles';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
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
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/70 via-navy/35 to-midnight py-20 sm:py-24">
        <PageAtmosphere identity="impact" intensity="subtle" geometry={null} grid={false} />
        <div
          aria-hidden="true"
          className="gold-grid-backdrop pointer-events-none absolute inset-0 opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 80% 20%, rgba(229,196,122,0.16), transparent 55%), radial-gradient(ellipse at 15% 85%, rgba(198,161,91,0.10), transparent 55%)' }}
        />
        <AtmosphericParticles />

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <FadeReveal className="lg:col-span-8">
              <div className="kicker-line">The Impact</div>
              <h1 className="mt-5 font-display text-4xl leading-tight text-ivory sm:text-6xl">
                BE PART OF WHAT WE{' '}
                <em className="italic font-normal text-champagne">BUILD.</em>
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ivory/80">
                Every meaningful innovation begins with an idea. Your support can help us turn ambitious ideas into technology that makes a difference.
              </p>
            </FadeReveal>

            <div className="hidden lg:col-span-4 lg:flex lg:justify-end">
              <InfinityLightTrail size="lg" />
            </div>
          </div>
        </div>
      </section>

      {/* Main Contribution Experience + Transparency */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DonateExperience />
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="glass-panel rounded-xl p-8">
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                Why Contributions Are Welcomed
              </div>
              <h2 className="mt-3 font-heading text-2xl text-ivory">
                Independent Long-Horizon Innovation
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                ZERO &amp; ONE is building proprietary software, artificial intelligence, and decision intelligence platforms from first principles. Voluntary contributions from supporters and well-wishers help accelerate independent research and early-stage product engineering without compromising technical integrity.
              </p>
            </div>

            <div className="glass-panel rounded-xl p-8">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-teal">
                <ShieldAlert className="h-4 w-4" />
                <span>Legal &amp; Handling Disclosure</span>
              </div>
              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-muted">
                <li>
                  <strong className="text-ivory">Legal Entity:</strong> ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED is a private technology company, not a registered charity, NGO, or nonprofit organization.
                </li>
                <li>
                  <strong className="text-ivory">Tax Status:</strong> Voluntary contributions are not tax-deductible and do not qualify for charitable or CSR tax exemptions.
                </li>
                <li>
                  <strong className="text-ivory">Handling:</strong> Contributions carry no equity, governance rights, or commercial product guarantees, and are allocated at the company&rsquo;s discretion toward R&amp;D and platform development.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <SectionTransition tone="gold" />

      {/* Transparency & Development Priorities */}
      <section className="border-t border-gold/25 bg-charcoal/35 py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal className="max-w-2xl">
            <div className="kicker-line">Transparency</div>
            <h2 className="mt-4 font-display text-3xl sm:text-4xl text-ivory">
              Intended Use &amp; Development Priorities.
            </h2>
          </FadeReveal>

          <StaggerGroup
            staggerDelay={0.07}
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3"
          >
            {DEVELOPMENT_PRIORITIES.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem
                  key={item.title}
                  className="glass-card rounded-xl p-7"
                >
                  <Icon className="h-7 w-7 text-gold" />
                  <h3 className="mt-5 font-heading text-xl text-ivory">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {item.description}
                  </p>
                </StaggerItem>
              );
            })}
          </StaggerGroup>

          <div className="mt-10">
            <Link
              href="/products/miracle-lamp"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-champagne hover:underline"
            >
              <span>Inspect MIRACLE LAMP (In Development)</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
