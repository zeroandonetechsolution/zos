import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin, Briefcase } from 'lucide-react';
import { getPublishedCareers } from '@/lib/site-content';
import {
  FadeReveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { InteractiveCard } from '@/components/motion/InteractiveCard';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { IlluminatedPath } from '@/components/brand/IlluminatedPath';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Careers | Build AI Products & Software at ZERO & ONE' },
  description:
    'Careers at ZERO & ONE Tech Solution Private Limited. Join a product-based technology company building software products, AI products, LLM solutions, and intelligent automation systems.',
  alternates: { canonical: '/careers' },
  openGraph: { title: 'Careers at ZERO & ONE', description: 'Build software products, AI products, and LLM solutions at ZERO & ONE.', url: '/careers', type: 'website', images: [{ url: '/brand/logo-mark.png', alt: 'Careers at ZERO & ONE' }] },
  twitter: { card: 'summary_large_image', title: 'Careers at ZERO & ONE', description: 'Build software products and AI products at ZERO & ONE.', images: ['/brand/logo-mark.png'] },
};

export default async function CareersPage() {
  const careers = await getPublishedCareers(50);

  return (
    <div className="bg-midnight text-ivory" data-page-identity="possibilities">
      <JsonLd data={[{ '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${COMPANY.siteUrl}/careers#webpage`, url: `${COMPANY.siteUrl}/careers`, name: 'Careers at ZERO & ONE', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } }, breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }])]} />
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/60 to-midnight py-20 sm:py-24">
        <PageAtmosphere identity="possibilities" intensity="subtle" geometry={null} />
        <IlluminatedPath className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[150px] w-full opacity-70 lg:block" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal>
            <div className="max-w-3xl">
              <div className="kicker-line">The Possibilities</div>
              <h1 className="mt-5 font-display text-4xl sm:text-6xl text-ivory">
                Build With Us. Engineer What Matters.
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ivory/80">
                ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED welcomes engineers, researchers, and
                architects who prefer first-principles thinking over comfortable convention.
              </p>
            </div>
          </FadeReveal>
        </div>
      </section>

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        {careers.length === 0 ? (
          <div className="glass-panel rounded-lg p-10 text-center text-muted">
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
          <StaggerGroup staggerDelay={0.07} className="space-y-5">
            {careers.map((item) => {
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
                    className="group glass-panel flex flex-col justify-between gap-6 rounded-lg p-8 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 md:flex-row md:items-center"
                  >
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-gold">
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
                    <h2 className="mt-3 font-heading text-2xl text-ivory group-hover:text-champagne">
                      {c.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{c.summary}</p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-champagne transition-transform group-hover:translate-x-1" />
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
