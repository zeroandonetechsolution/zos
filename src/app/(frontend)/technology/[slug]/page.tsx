import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import {
  getPublishedTechnologies,
  getPublishedTechnologyBySlug,
} from '@/lib/site-content';
import { TechEcosystemIcon } from '@/components/home/TechEcosystemIcon';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import {
  EditorialCard,
  EditorialHero,
  EditorialMediaPlate,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { FadeReveal, TechNetworkBackdrop } from '@/components/motion/CinematicReveal';
import { NeuralNetwork } from '@/components/brand/NeuralNetwork';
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
  const tech = await getPublishedTechnologyBySlug(slug);
  const title = tech?.seo?.title || tech?.name || 'Technology';
  const description = tech?.seo?.description || tech?.summary || undefined;
  const canonical = tech?.seo?.canonicalUrl || `/technology/${slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website', images: [{ url: '/brand/logo-mark.png', alt: `${title} | ZERO & ONE` }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/logo-mark.png'] },
    robots: tech?.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function TechnologyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [tech, allTechnologies] = await Promise.all([
    getPublishedTechnologyBySlug(slug),
    getPublishedTechnologies(),
  ]);

  if (!tech) {
    notFound();
  }

  const typed = (tech as unknown) as {
    name: string;
    slug: string;
    shortTagline?: string;
    iconKey?: string;
    summary?: string;
    overviewMarkdown?: string;
    capabilities?: Array<{ title: string; description: string }>;
    researchFocus?: string;
    relatedProducts?: Array<{ slug: string; name: string; category?: string }>;
  };

  const activeIndex = allTechnologies.findIndex(
    (item) => ((item as unknown) as { slug: string }).slug === typed.slug,
  );
  const indexLabel = `${String(activeIndex >= 0 ? activeIndex + 1 : 1).padStart(2, '0')} / ${String(
    allTechnologies.length,
  ).padStart(2, '0')}`;

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${COMPANY.siteUrl}/technology/${typed.slug}#webpage`, url: absoluteUrl(`/technology/${typed.slug}`), name: typed.name, description: typed.summary || undefined, isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Technology', path: '/technology' }, { name: typed.name, path: `/technology/${typed.slug}` }]),
  ];

  return (
    <div className="bg-midnight text-ivory" data-page-identity="intelligence">
      <JsonLd data={jsonLd} />

      <EditorialHero
        identity="intelligence"
        backLink={{ href: '/technology', label: 'Back to Ecosystem' }}
        kicker={
          <span className="text-teal">{typed.shortTagline || 'Technology Domain'}</span>
        }
        title={typed.name}
        deck={typed.summary}
        indexLabel={indexLabel}
        atmosphere={{ intensity: 'subtle', geometry: null }}
        backdropImage="/images/ecosystem-infinity.jpg"
        backdropOpacity={0.18}
        decor={
          <>
            <TechNetworkBackdrop />
            <NeuralNetwork className="pointer-events-none absolute right-0 top-1/2 hidden h-[300px] w-[460px] -translate-y-1/2 opacity-60 lg:block" />
          </>
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-gold">Technology Platform</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>ZERO &amp; ONE</span>
          </div>
        }
        media={
          <EditorialMediaPlate
            src="/images/ecosystem-infinity.jpg"
            alt=""
            label="Technology Domain"
            index={indexLabel}
            caption={typed.shortTagline}
            aspectClassName="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[4/5]"
            className="min-h-[300px] lg:min-h-[440px]"
          >
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-gold/35 bg-midnight/70 shadow-[0_18px_50px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:h-28 sm:w-28">
                <TechEcosystemIcon
                  iconKey={typed.iconKey}
                  className="h-11 w-11 text-champagne sm:h-12 sm:w-12"
                />
              </div>
            </div>
          </EditorialMediaPlate>
        }
      />

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8 space-y-14">
            <FadeReveal>
              <div className="editorial-surface rounded-lg p-7 sm:p-10 lg:p-12">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 pb-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Domain Overview
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/35">
                    {indexLabel}
                  </span>
                </div>
                <MarkdownProse
                  content={typed.overviewMarkdown}
                  className="editorial-lede max-w-3xl"
                />
              </div>
            </FadeReveal>

            {typed.capabilities && typed.capabilities.length > 0 && (
              <div>
                <EditorialSectionHeader
                  index="02"
                  kicker="Capabilities"
                  title="Core Engineering Capabilities"
                />
                <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {typed.capabilities.map((cap, idx) => (
                    <FadeReveal key={cap.title} delay={0.04 + idx * 0.04}>
                      <EditorialCard
                        index={String(idx + 1).padStart(2, '0')}
                        eyebrow="Capability"
                        title={cap.title}
                      >
                        {cap.description}
                      </EditorialCard>
                    </FadeReveal>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-28">
              {typed.researchFocus && (
                <FadeReveal>
                  <div className="glass-panel rounded-lg p-6 sm:p-7">
                    <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                      Active Research Focus
                    </div>
                    <div aria-hidden="true" className="editorial-rule my-4" />
                    <p className="text-sm leading-relaxed text-ivory/85">
                      {typed.researchFocus}
                    </p>
                  </div>
                </FadeReveal>
              )}

              <FadeReveal delay={0.05}>
                <div className="glass-panel rounded-lg p-6 sm:p-7">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                    Technology Domains
                  </div>
                  <ul className="mt-4 space-y-1.5">
                    {allTechnologies.map((item) => {
                      const t = (item as unknown) as { slug: string; name: string };
                      const active = t.slug === typed.slug;
                      return (
                        <li key={t.slug}>
                          <Link
                            href={`/technology/${t.slug}`}
                            aria-current={active ? 'page' : undefined}
                            className={`flex items-center justify-between rounded-md border px-3 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne ${
                              active
                                ? 'border-gold/40 bg-gold/10 font-medium text-champagne'
                                : 'border-transparent text-muted hover:border-gold/20 hover:bg-navy hover:text-ivory'
                            }`}
                          >
                            <span>{t.name}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </FadeReveal>

              <FadeReveal delay={0.1}>
                <div className="rounded-lg border border-gold/20 bg-navy/35 p-6 sm:p-7">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                    Institutional Desk
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    Discuss technology collaboration, architecture, or applied research with
                    ZERO &amp; ONE.
                  </p>
                  <Link
                    href="/contact"
                    className="editorial-link mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne"
                  >
                    <span>Contact ZERO &amp; ONE</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </FadeReveal>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
