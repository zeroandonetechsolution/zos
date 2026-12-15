import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Layers, FlaskConical } from 'lucide-react';
import { getPublishedTechnologies } from '@/lib/site-content';
import { TechEcosystemIcon } from '@/components/home/TechEcosystemIcon';
import {
  EditorialCard,
  EditorialHero,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { InteractiveCard } from '@/components/motion/InteractiveCard';
import { NeuralNetwork } from '@/components/brand/NeuralNetwork';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Technology Platforms & AI Capabilities | ZERO & ONE' },
  description:
    'Explore ZERO & ONE technology platforms: software product development, artificial intelligence products, LLM solutions, AI-powered applications, intelligent automation, and enterprise software products.',
  alternates: { canonical: '/technology' },
  openGraph: { title: 'Technology Platforms & AI Capabilities | ZERO & ONE', description: 'ZERO & ONE builds software products, AI products, LLM solutions, technology platforms, and intelligent automation systems.', url: '/technology', type: 'website', images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE technology' }] },
  twitter: { card: 'summary_large_image', title: 'Technology Platforms & AI Capabilities | ZERO & ONE', description: 'Software products, AI products, LLM solutions, and intelligent automation by ZERO & ONE.', images: ['/brand/logo-mark.png'] },
};

export default async function TechnologyPage() {
  const technologies = await getPublishedTechnologies();
  const total = String(technologies.length).padStart(2, '0');

  return (
    <div className="bg-midnight text-ivory" data-page-identity="intelligence">
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${COMPANY.siteUrl}/technology#webpage`, url: `${COMPANY.siteUrl}/technology`, name: 'Technology Platforms & AI Capabilities | ZERO & ONE', description: 'Technology platforms and AI capabilities by ZERO & ONE.', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
        breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Technology', path: '/technology' }]),
      ]} />

      <EditorialHero
        identity="intelligence"
        kicker="The Intelligence"
        title="A Convergence of Technology."
        deck="From intelligent software to advanced AI, ZERO & ONE builds a unified ecosystem of innovation engineered for long-term institutional impact."
        indexLabel={`${total} Technology Domains`}
        backdropImage="/images/ecosystem-infinity.jpg"
        backdropOpacity={0.24}
        decor={
          <NeuralNetwork className="pointer-events-none absolute right-0 top-1/2 hidden h-[420px] w-[560px] -translate-y-1/2 opacity-70 lg:block" />
        }
        atmosphere={{ intensity: 'subtle' }}
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-teal">Engineering Disciplines</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>Applied Research &amp; Platforms</span>
          </div>
        }
      />

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <EditorialSectionHeader
          index="01"
          kicker="Capability Architecture"
          title="Connected Technology Domains."
          description="Explore the platforms and applied research disciplines that constitute the ZERO & ONE technology ecosystem."
          action={
            <Link
              href="/research"
              className="editorial-link inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne"
            >
              <span>Research Publications</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <StaggerGroup
          staggerDelay={0.06}
          className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12"
        >
          {technologies.map((item, index) => {
            const tech = (item as unknown) as {
              slug: string;
              name: string;
              shortTagline?: string;
              summary?: string;
              iconKey?: string;
            };
            const wide = index < 2;
            return (
              <StaggerItem
                key={tech.slug}
                className={`flex ${wide ? 'lg:col-span-6' : 'lg:col-span-4'}`}
              >
                <InteractiveCard className="flex w-full" intensity={5}>
                  <Link
                    href={`/technology/${tech.slug}`}
                    className="group block w-full rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
                  >
                    <EditorialCard
                      index={`${String(index + 1).padStart(2, '0')} / ${total}`}
                      eyebrow={
                        <span className="inline-flex items-center gap-2 text-teal">
                          <TechEcosystemIcon iconKey={tech.iconKey} className="h-4 w-4 text-gold" />
                          {tech.shortTagline}
                        </span>
                      }
                      title={
                        <span
                          className={`font-display font-normal leading-tight tracking-[-0.02em] text-ivory transition-colors group-hover:text-champagne ${
                            wide ? 'text-3xl sm:text-[2.1rem]' : 'text-[1.75rem]'
                          }`}
                        >
                          {tech.name}
                        </span>
                      }
                      footer={
                        <span className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-champagne">
                          <span>Inspect Capability</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                      }
                    >
                      {tech.summary}
                    </EditorialCard>
                  </Link>
                </InteractiveCard>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        <div className="mt-14 grid grid-cols-1 gap-5 border-t border-gold/20 pt-8 md:grid-cols-2">
          <div className="editorial-surface flex items-start gap-4 rounded-lg p-6 sm:p-7">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gold/30 bg-navy/70 text-champagne">
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                Product Ecosystem
              </div>
              <h2 className="mt-2 font-display text-2xl text-ivory">
                Technology applied as proprietary products.
              </h2>
              <Link
                href="/products"
                className="editorial-link mt-3 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne"
              >
                <span>Explore Products</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="editorial-surface flex items-start gap-4 rounded-lg p-6 sm:p-7">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-gold/30 bg-navy/70 text-champagne">
              <FlaskConical className="h-4 w-4" />
            </span>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                Research &amp; Innovation
              </div>
              <h2 className="mt-2 font-display text-2xl text-ivory">
                Inquiry that precedes architecture.
              </h2>
              <Link
                href="/research"
                className="editorial-link mt-3 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne"
              >
                <span>View Research</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
