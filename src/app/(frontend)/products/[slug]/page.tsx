import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ShieldCheck,
  Layers,
  BookOpen,
  Compass,
  Info,
} from 'lucide-react';
import { getPublishedProductBySlug } from '@/lib/site-content';
import {
  MiracleLampGrid,
  StaggerGroup,
  StaggerItem,
  FadeReveal,
} from '@/components/motion/CinematicReveal';
import { CinematicBackground } from '@/components/motion/CinematicBackground';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { ProductHero } from '@/components/products/ProductHero';
import {
  EditorialCard,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { getProductAtmosphere } from '@/lib/productAtmosphere';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  COMPANY,
  absoluteUrl,
  breadcrumbJsonLd,
  canonicalPath,
  withBrandTitle,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

function formatStatus(status?: string) {
  switch (status) {
    case 'research':
      return 'Research';
    case 'in_development':
      return 'In Development';
    case 'beta':
      return 'Beta';
    case 'released':
      return 'Released';
    case 'planned':
      return 'Planned';
    case 'discontinued':
      return 'Discontinued';
    default:
      return 'Status to be confirmed';
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  const title = withBrandTitle(product?.seo?.title || product?.name || 'Product');
  const description = product?.seo?.description || product?.introduction || undefined;
  const canonical = canonicalPath(product?.seo?.canonicalUrl, `/products/${slug}`);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE logo' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/logo-mark.png'] },
    robots: product?.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const p = (product as unknown) as {
    name: string;
    slug: string;
    tagline?: string;
    category: string;
    developmentStatus: string;
    introduction: string;
    problemStatement?: string;
    vision?: string;
    features?: Array<{ title: string; description: string }>;
    architectureSummary?: string;
    architectureLayers?: Array<{ layer: string; description: string }>;
    demonstrations?: Array<{ title: string; description?: string; url?: string }>;
    documentationSummary?: string;
    releaseInfo?: string;
    updatedAt?: string;
    relatedTechnology?: { name?: string; slug?: string } | null;
    seo?: { canonicalUrl?: string };
  };

  const atmosphere = getProductAtmosphere(p.slug, p.category);
  const isMiracleLamp = p.slug.toLowerCase() === 'miracle-lamp';
  const canonical = canonicalPath(p.seo?.canonicalUrl, `/products/${p.slug}`);
  const pageUrl = absoluteUrl(canonical);
  const breadcrumbPath = canonical;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: p.name,
      applicationCategory: 'BusinessApplication',
      description: p.introduction,
      url: pageUrl,
      image: absoluteUrl('/brand/logo-mark.png'),
      dateModified: p.updatedAt || undefined,
      creativeWorkStatus:
        p.developmentStatus === 'released'
          ? 'Published'
          : p.developmentStatus === 'planned'
            ? 'Planned'
            : p.developmentStatus === 'in_development'
              ? 'InDevelopment'
              : 'Unpublished',
      author: { '@id': `${COMPANY.siteUrl}/#organization` },
      publisher: { '@id': `${COMPANY.siteUrl}/#organization` },
      brand: { '@id': `${COMPANY.siteUrl}/#organization` },
      operatingSystem: 'Web',
    },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }, { name: p.name, path: breadcrumbPath }]),
  ];

  return (
    <div className="bg-midnight text-ivory" data-page-identity="creation-detail">
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-gold/25 py-16 sm:py-20 lg:py-24">
        <CinematicBackground intensity="medium" tone={atmosphere.tone} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: atmosphere.gradient }}
        />
        {isMiracleLamp && <MiracleLampGrid />}

        <ProductHero
          atmosphere={atmosphere}
          backHref="/products"
          backLabel="Back to Product Ecosystem"
          kicker={
            <>
              <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: atmosphere.accentColor }}>
                {p.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em]" style={{ borderColor: atmosphere.accentSoft, color: atmosphere.accentColor, background: atmosphere.accentSoft }}>
                <ShieldCheck className="h-3.5 w-3.5" />
                Status: {formatStatus(p.developmentStatus)}
              </span>
            </>
          }
          title={p.name}
          subtitle={p.tagline}
          intro={p.introduction}
          imageSrc={isMiracleLamp ? '/images/miracle-lamp-visual.jpg' : undefined}
          imageAlt={isMiracleLamp ? `${p.name} official product artwork` : undefined}
          meta={
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/45">
              <span>Product Direction Dossier</span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
              <span>ZERO &amp; ONE</span>
            </div>
          }
        />
      </section>

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <div className="space-y-16 sm:space-y-20">
          {/* Problem Statement & Vision */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">
            {p.problemStatement && (
              <FadeReveal>
                <article className="glass-card h-full rounded-lg p-7 sm:p-9 lg:p-10">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    <Compass className="h-4 w-4" />
                    <span>Problem Statement</span>
                    <span className="ml-auto text-ivory/30">01</span>
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-5" />
                  <p className="text-[0.975rem] leading-[1.85] text-ivory/85 sm:text-base">
                    {p.problemStatement}
                  </p>
                </article>
              </FadeReveal>
            )}
            {p.vision && (
              <FadeReveal delay={0.06}>
                <article className="glass-card h-full rounded-lg p-7 sm:p-9 lg:p-10">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-teal">
                    <Info className="h-4 w-4" />
                    <span>Product Vision</span>
                    <span className="ml-auto text-ivory/30">02</span>
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-5" />
                  <p className="text-[0.975rem] leading-[1.85] text-ivory/85 sm:text-base">
                    {p.vision}
                  </p>
                </article>
              </FadeReveal>
            )}
          </div>

          {/* Capabilities */}
          {p.features && p.features.length > 0 && (
            <div>
              <EditorialSectionHeader
                index="03"
                kicker={
                  p.developmentStatus === 'released' ? 'Capabilities' : 'Planned Capabilities'
                }
                title="Core Architectural Focus"
              />
              {p.developmentStatus !== 'released' && (
                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">
                  The capabilities and architectural layers below describe a product direction at
                  the <span className="text-champagne">{formatStatus(p.developmentStatus)}</span>{' '}
                  stage and are not verified current features.
                  {isMiracleLamp
                    ? ' Analytical outputs are intended for structured decision support and risk visibility—never as guaranteed returns, predictions, or financial advice.'
                    : ''}
                </p>
              )}
              <StaggerGroup
                staggerDelay={0.07}
                className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3"
              >
                {p.features.map((f, idx) => (
                  <StaggerItem key={f.title} className="h-full">
                    <EditorialCard
                      index={String(idx + 1).padStart(2, '0')}
                      eyebrow="Capability"
                      title={<span className="text-champagne">{f.title}</span>}
                    >
                      {f.description}
                    </EditorialCard>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>
          )}

          {/* Technology Architecture */}
          {(p.architectureSummary || (p.architectureLayers && p.architectureLayers.length > 0)) && (
            <FadeReveal>
              <div className="glass-panel overflow-hidden rounded-lg p-7 sm:p-10 lg:p-12">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                  <Layers className="h-4 w-4" />
                  <span>Technology Architecture</span>
                  <span className="ml-auto text-ivory/30">04</span>
                </div>
                {p.architectureSummary && (
                  <p className="mt-5 max-w-3xl text-[0.975rem] leading-[1.85] text-ivory/85 sm:text-base">
                    {p.architectureSummary}
                  </p>
                )}
                {p.architectureLayers && p.architectureLayers.length > 0 && (
                  <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {p.architectureLayers.map((layer, idx) => (
                      <div
                        key={layer.layer}
                        className="rounded-md border border-gold/15 bg-midnight/70 p-5 sm:p-6"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                            {layer.layer}
                          </div>
                          <span className="font-mono text-[10px] text-ivory/25">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-ivory/80">
                          {layer.description}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </FadeReveal>
          )}

          {/* Demonstrations, Documentation & Release Info */}
          <div>
            <EditorialSectionHeader
              index="05"
              kicker="Programme Records"
              title="Demonstrations, Documentation & Release Info"
            />
            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
              <FadeReveal>
                <div className="glass-panel h-full rounded-lg p-7">
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Demonstrations
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-4" />
                  <div className="space-y-4">
                    {p.demonstrations && p.demonstrations.length > 0 ? (
                      p.demonstrations.map((d) => (
                        <div key={d.title}>
                          <h3 className="font-heading text-base text-ivory">{d.title}</h3>
                          {d.description && (
                            <p className="mt-1.5 text-sm leading-relaxed text-muted">
                              {d.description}
                            </p>
                          )}
                          {d.url && (
                            <Link
                              href={d.url}
                              className="editorial-link mt-3 inline-block font-mono text-[10px] uppercase tracking-[0.16em] text-champagne"
                            >
                              Request Briefing &rarr;
                            </Link>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted">
                        No public demonstrations are available yet. Contact the company to
                        register interest.
                      </p>
                    )}
                  </div>
                </div>
              </FadeReveal>

              <FadeReveal delay={0.05}>
                <div className="glass-panel h-full rounded-lg p-7">
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    <BookOpen className="h-4 w-4" />
                    <span>Documentation</span>
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-4" />
                  <p className="text-sm leading-relaxed text-muted">
                    {p.documentationSummary ||
                      'No public technical documentation is available for this product direction.'}
                  </p>
                  {p.relatedTechnology?.slug && (
                    <Link
                      href={`/technology/${p.relatedTechnology.slug}`}
                      className="editorial-link mt-4 inline-block font-mono text-[10px] uppercase tracking-[0.16em] text-champagne"
                    >
                      Related Pillar: {p.relatedTechnology.name} &rarr;
                    </Link>
                  )}
                </div>
              </FadeReveal>

              <FadeReveal delay={0.1}>
                <div className="glass-panel h-full rounded-lg p-7">
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    Development Status &amp; Release Info
                  </div>
                  <div aria-hidden="true" className="editorial-rule my-4" />
                  <div className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-gold/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
                    {formatStatus(p.developmentStatus)}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-muted">
                    {p.releaseInfo ||
                      'Lifecycle status is shown as confirmed by the company; no launch date is assumed.'}
                  </p>
                </div>
              </FadeReveal>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
