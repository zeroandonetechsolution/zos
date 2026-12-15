import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, MapPin, Briefcase } from 'lucide-react';
import { getPublishedCareerBySlug } from '@/lib/site-content';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import { EditorialHero } from '@/components/content/Editorial';
import { FadeReveal } from '@/components/motion/CinematicReveal';
import { IlluminatedPath } from '@/components/brand/IlluminatedPath';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd, absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const career = await getPublishedCareerBySlug(slug);
  const title = career?.seo?.title || career?.title || 'Career Opportunity';
  const description = career?.seo?.description || career?.summary || undefined;
  const canonical = career?.seo?.canonicalUrl || `/careers/${slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website', images: [{ url: '/brand/logo-mark.png', alt: `${title} | ZERO & ONE` }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/logo-mark.png'] },
    robots: career?.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const career = await getPublishedCareerBySlug(slug);

  if (!career) notFound();

  const c = (career as unknown) as {
    title: string;
    department: string;
    location: string;
    employmentType: string;
    summary: string;
    responsibilitiesMarkdown?: string;
    requirementsMarkdown?: string;
  };

  const employmentLabel = c.employmentType.replace(/_/g, ' ');

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'JobPosting', title: c.title, description: c.summary, hiringOrganization: { '@id': `${COMPANY.siteUrl}/#organization`, name: COMPANY.legalName, sameAs: COMPANY.siteUrl }, employmentType: c.employmentType?.toUpperCase().replace(/[^A-Z_]/g,'_') || undefined, jobLocation: c.location ? { '@type': 'Place', address: c.location } : undefined, url: absoluteUrl(`/careers/${slug}`) },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }, { name: c.title, path: `/careers/${slug}` }]),
  ];

  return (
    <article className="bg-midnight text-ivory" data-page-identity="possibilities">
      <JsonLd data={jsonLd} />

      <EditorialHero
        identity="possibilities"
        compact
        backLink={{ href: '/careers', label: 'Back to Careers' }}
        kicker={
          <span className="inline-flex items-center gap-2 text-gold">
            <Briefcase className="h-3.5 w-3.5" />
            {c.department}
          </span>
        }
        title={c.title}
        deck={c.summary}
        indexLabel="Open Position"
        atmosphere={{ intensity: 'subtle', geometry: null }}
        decor={
          <IlluminatedPath className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[130px] w-full opacity-50 lg:block" />
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em]">
            <span className="inline-flex items-center gap-1.5 text-ivory/65">
              <MapPin className="h-3.5 w-3.5 text-gold" />
              {c.location}
            </span>
            <span className="rounded-full border border-teal/40 px-2.5 py-0.5 text-teal">
              {employmentLabel}
            </span>
          </div>
        }
      />

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-8 lg:col-span-8">
            {c.responsibilitiesMarkdown && (
              <FadeReveal>
                <div className="editorial-surface rounded-lg p-7 sm:p-10">
                  <div className="flex items-center justify-between gap-3 border-b border-gold/15 pb-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                      01 / Role Scope
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/35">
                      ZERO &amp; ONE
                    </span>
                  </div>
                  <h2 className="mt-6 font-display text-3xl font-normal tracking-[-0.02em] text-champagne sm:text-4xl">
                    Responsibilities
                  </h2>
                  <div className="mt-5">
                    <MarkdownProse content={c.responsibilitiesMarkdown} />
                  </div>
                </div>
              </FadeReveal>
            )}

            {c.requirementsMarkdown && (
              <FadeReveal delay={0.06}>
                <div className="editorial-surface rounded-lg p-7 sm:p-10">
                  <div className="flex items-center justify-between gap-3 border-b border-gold/15 pb-5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-teal">
                      02 / Candidate Profile
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/35">
                      ZERO &amp; ONE
                    </span>
                  </div>
                  <h2 className="mt-6 font-display text-3xl font-normal tracking-[-0.02em] text-champagne sm:text-4xl">
                    Requirements
                  </h2>
                  <div className="mt-5">
                    <MarkdownProse content={c.requirementsMarkdown} />
                  </div>
                </div>
              </FadeReveal>
            )}

            <FadeReveal delay={0.1}>
              <div className="glass-panel rounded-lg p-7 sm:p-9">
                <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                  Application
                </div>
                <h2 className="mt-4 font-display text-2xl font-normal text-ivory sm:text-3xl">
                  Apply for This Position
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                  To apply, send your CV and a brief architectural statement to our careers
                  team. We respond to every serious application within our review cycle.
                </p>
                <Link
                  href="/contact"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-medium text-midnight transition-colors hover:bg-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
                >
                  <span>Submit Application</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </FadeReveal>
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-28">
              <FadeReveal>
                <div className="editorial-surface rounded-lg p-6 sm:p-7">
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Role Summary
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-5" />
                  <dl className="space-y-4 text-sm">
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                        Department
                      </dt>
                      <dd className="mt-1 text-ivory/85">{c.department}</dd>
                    </div>
                    <div className="border-t border-gold/10 pt-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                        Location
                      </dt>
                      <dd className="mt-1 text-ivory/85">{c.location}</dd>
                    </div>
                    <div className="border-t border-gold/10 pt-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40">
                        Employment Type
                      </dt>
                      <dd className="mt-1 capitalize text-ivory/85">{employmentLabel}</dd>
                    </div>
                  </dl>
                  <div aria-hidden="true" className="editorial-rule my-5" />
                  <p className="text-xs leading-relaxed text-muted">
                    ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED &middot; Product-Based Technology
                    Company
                  </p>
                </div>
              </FadeReveal>

              <FadeReveal delay={0.06}>
                <div className="rounded-lg border border-gold/20 bg-navy/35 p-6 sm:p-7">
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Careers Index
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    Review other open opportunities or contact the institutional desk.
                  </p>
                  <Link
                    href="/careers"
                    className="editorial-link mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne"
                  >
                    <span>All Open Roles</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </FadeReveal>
            </div>
          </aside>
        </div>
      </section>
    </article>
  );
}
