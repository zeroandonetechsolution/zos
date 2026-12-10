import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  getPublishedTechnologies,
  getPublishedTechnologyBySlug,
} from '@/lib/site-content';
import { TechEcosystemIcon } from '@/components/home/TechEcosystemIcon';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import { FadeReveal, TechNetworkBackdrop } from '@/components/motion/CinematicReveal';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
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

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${COMPANY.siteUrl}/technology/${typed.slug}#webpage`, url: absoluteUrl(`/technology/${typed.slug}`), name: typed.name, description: typed.summary || undefined, isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Technology', path: '/technology' }, { name: typed.name, path: `/technology/${typed.slug}` }]),
  ];
  return (
    <div className="bg-midnight text-ivory" data-page-identity="intelligence">
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-gold/25 py-20">
        <PageAtmosphere identity="intelligence" intensity="subtle" geometry={null} />
        <div className="absolute inset-0">
          <img
            src="/images/ecosystem-infinity.jpg"
            alt=""
            className="h-full w-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/80 via-midnight/92 to-midnight" />
          <TechNetworkBackdrop />
          <NeuralNetwork className="pointer-events-none absolute right-0 top-1/2 hidden h-[300px] w-[460px] -translate-y-1/2 opacity-60 lg:block" />
        </div>

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <Link
            href="/technology"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-gold hover:text-champagne"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Ecosystem</span>
          </Link>

          <FadeReveal>
            <div className="mt-8 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-gold/35 bg-navy">
                <TechEcosystemIcon iconKey={typed.iconKey} className="h-7 w-7 text-champagne" />
              </div>
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-teal">
                  {typed.shortTagline}
                </div>
                <h1 className="mt-1 font-display text-4xl sm:text-6xl text-ivory">
                  {typed.name}
                </h1>
              </div>
            </div>

            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ivory/80">
              {typed.summary}
            </p>
          </FadeReveal>
        </div>
      </section>

      <SectionTransition tone="teal" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-10">
            <MarkdownProse content={typed.overviewMarkdown} />

            {typed.capabilities && typed.capabilities.length > 0 && (
              <div>
                <h2 className="font-heading text-2xl text-champagne">
                  Core Engineering Capabilities
                </h2>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {typed.capabilities.map((cap) => (
                    <div
                      key={cap.title}
                      className="glass-panel rounded-lg p-6"
                    >
                      <h3 className="font-heading text-lg text-ivory">
                        {cap.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">
                        {cap.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            {typed.researchFocus && (
              <div className="glass-panel rounded-lg p-6">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                  Active Research Focus
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ivory/85">
                  {typed.researchFocus}
                </p>
              </div>
            )}

            <div className="glass-panel rounded-lg p-6">
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                Technology Domains
              </div>
              <ul className="mt-4 space-y-2">
                {allTechnologies.map((item) => {
                  const t = (item as unknown) as { slug: string; name: string };
                  const active = t.slug === typed.slug;
                  return (
                    <li key={t.slug}>
                      <Link
                        href={`/technology/${t.slug}`}
                        className={`flex items-center justify-between rounded px-3 py-2 text-sm transition-colors ${
                          active
                            ? 'bg-gold/15 text-champagne font-medium'
                            : 'text-muted hover:bg-navy hover:text-ivory'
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
          </aside>
        </div>
      </section>
    </div>
  );
}
