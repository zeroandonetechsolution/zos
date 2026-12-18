import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin, Briefcase } from 'lucide-react';
import { getPublishedCareers } from '@/lib/site-content';
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { InteractiveCard } from '@/components/motion/InteractiveCard';
import {
  EditorialHero,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { IlluminatedPath } from '@/components/brand/IlluminatedPath';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Careers | Build AI Products & Software at ZERO & ONE' },
  description:
    'Careers at ZERO & ONE Tech Solution Private Limited. Build software products, AI products, LLM solutions, and intelligent automation.',
  alternates: { canonical: '/careers' },
  openGraph: {
    title: 'Careers | Build AI Products & Software at ZERO & ONE',
    description:
      'Careers at ZERO & ONE Tech Solution Private Limited. Build software products, AI products, LLM solutions, and intelligent automation.',
    url: '/careers',
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'Careers at ZERO & ONE' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Careers | Build AI Products & Software at ZERO & ONE',
    description:
      'Careers at ZERO & ONE Tech Solution Private Limited. Build software products, AI products, LLM solutions, and intelligent automation.',
    images: ['/brand/logo-mark.png'],
  },
};

export default async function CareersPage() {
  const careers = await getPublishedCareers(50);
  const total = String(careers.length).padStart(2, '0');

  return (
    <div className="bg-midnight text-ivory" data-page-identity="possibilities">
      <JsonLd data={[{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${COMPANY.siteUrl}/careers#webpage`, url: `${COMPANY.siteUrl}/careers`, name: 'Careers at ZERO & ONE', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } }, breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }])]} />

      <EditorialHero
        identity="possibilities"
        compact
        kicker="The Possibilities"
        title="Build With Us. Engineer What Matters."
        deck="ZERO & ONE TECH SOLUTION PRIVATE LIMITED welcomes engineers, researchers, and architects who prefer first-principles thinking over comfortable convention."
        indexLabel={careers.length > 0 ? `${total} Open Roles` : 'Open Positions'}
        atmosphere={{ intensity: 'subtle', geometry: null }}
        decor={
          <IlluminatedPath className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[150px] w-full opacity-70 lg:block" />
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-gold">Research &amp; Engineering</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED</span>
          </div>
        }
      />

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        {careers.length === 0 ? (
          <div className="editorial-surface rounded-lg p-10 text-center text-muted">
            <p>No open positions are currently listed. Check back or send a speculative enquiry.</p>
            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/40 px-6 py-2.5 text-sm text-champagne hover:border-champagne"
            >
              Send a Speculative Application
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            <EditorialSectionHeader
              index="01"
              kicker="Open Positions"
              title="Current Opportunities."
              description="Open roles across engineering, applied research, and product architecture."
            />

            <StaggerGroup staggerDelay={0.07} className="mt-10 space-y-5">
              {careers.map((item, index) => {
                const c = (item as unknown) as {
                  slug: string;
                  title: string;
                  department: string;
                  location: string;
                  employmentType: string;
                  summary: string;
                };
                return (
                  <StaggerItem key={c.slug}>
                    <InteractiveCard intensity={5}>
                      <Link
                        href={`/careers/${c.slug}`}
                        className="group glass-card block rounded-lg p-7 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne sm:p-9"
                      >
                        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                          <div className="lg:col-span-9">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                              <span className="text-ivory/35">
                                {String(index + 1).padStart(2, '0')} / {total}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Briefcase className="h-3.5 w-3.5" />
                                {c.department}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-muted">
                                <MapPin className="h-3.5 w-3.5" />
                                {c.location}
                              </span>
                              <span className="rounded-full border border-teal/40 px-2.5 py-0.5 text-teal">
                                {c.employmentType.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <h2 className="mt-4 font-display text-3xl font-normal leading-tight tracking-[-0.02em] text-ivory transition-colors group-hover:text-champagne sm:text-4xl">
                              {c.title}
                            </h2>
                            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
                              {c.summary}
                            </p>
                          </div>
                          <div className="flex items-center justify-between border-t border-gold/15 pt-4 lg:col-span-3 lg:justify-end lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-champagne">
                              View Role
                            </span>
                            <ArrowRight className="h-5 w-5 shrink-0 text-champagne transition-transform group-hover:translate-x-1" />
                          </div>
                        </div>
                      </Link>
                    </InteractiveCard>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </>
        )}

        <div className="mt-14 flex flex-col gap-4 border-t border-gold/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            For speculative applications and general careers enquiries, contact the ZERO &amp;
            ONE institutional desk.
          </p>
          <div className="flex flex-wrap gap-6 font-mono text-[10px] uppercase tracking-[0.18em]">
            <Link
              href="/about/leadership"
              className="rounded-sm text-gold/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              Leadership
            </Link>
            <Link
              href="/contact"
              className="rounded-sm text-gold/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              Contact
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
