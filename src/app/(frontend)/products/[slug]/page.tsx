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
} from '@/components/motion/CinematicReveal';
import { CinematicBackground } from '@/components/motion/CinematicBackground';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { ProductHero } from '@/components/products/ProductHero';
import { getProductAtmosphere } from '@/lib/productAtmosphere';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd, absoluteUrl } from '@/lib/seo';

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
    case 'discontinued':
      return 'Discontinued';
    default:
      return 'In Development';
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  const title = product?.seo?.title || product?.name || 'Product';
  const description = product?.seo?.description || product?.introduction || undefined;
  const canonical = product?.seo?.canonicalUrl || `/products/${slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: `${title} | ZERO & ONE` }],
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
    relatedTechnology?: { name?: string; slug?: string } | null;
  };

  const atmosphere = getProductAtmosphere(p.slug, p.category);
  const isMiracleLamp = p.slug.toLowerCase() === 'miracle-lamp';

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: p.name,
      applicationCategory: 'BusinessApplication',
      description: p.introduction,
      url: absoluteUrl(`/products/${p.slug}`),
      image: absoluteUrl('/brand/logo-mark.png'),
      author: { '@id': `${COMPANY.siteUrl}/#organization` },
      publisher: { '@id': `${COMPANY.siteUrl}/#organization` },
      brand: { '@id': `${COMPANY.siteUrl}/#organization` },
      operatingSystem: 'Web',
    },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }, { name: p.name, path: `/products/${p.slug}` }]),
  ];

  return (
    <div className="bg-midnight text-ivory" data-page-identity="creation-detail">
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-gold/25 py-20">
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
              <span className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: atmosphere.accentColor }}>
                {p.category}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-mono text-xs uppercase tracking-wider" style={{ borderColor: atmosphere.accentSoft, color: atmosphere.accentColor, background: atmosphere.accentSoft }}>
                <ShieldCheck className="h-3.5 w-3.5" />
                Status: {formatStatus(p.developmentStatus)}
              </span>
            </>
          }
          title={p.name}
          subtitle={p.tagline}
          intro={p.introduction}
          imageSrc="/images/miracle-lamp-visual.jpg"
          imageAlt={`${p.name} conceptual geometry`}
        />
      </section>

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 space-y-16">
        {/* Problem Statement & Vision */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {p.problemStatement && (
            <div className="glass-card rounded-lg p-8">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-gold">
                <Compass className="h-4 w-4" />
                <span>Problem Statement</span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-ivory/85">
                {p.problemStatement}
              </p>
            </div>
          )}
          {p.vision && (
            <div className="glass-card rounded-lg p-8">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-teal">
                <Info className="h-4 w-4" />
                <span>Product Vision</span>
              </div>
              <p className="mt-4 text-base leading-relaxed text-ivory/85">
                {p.vision}
              </p>
            </div>
          )}
        </div>

        {/* Capabilities */}
        {p.features && p.features.length > 0 && (
          <div>
            <div className="kicker-line">
              {p.developmentStatus === 'released' ? 'Capabilities' : 'Planned Capabilities'}
            </div>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl text-ivory">
              Core Architectural Focus
            </h2>
            {p.developmentStatus !== 'released' && (
              <p className="mt-2 max-w-3xl text-sm text-muted">
                The capabilities and architectural layers below represent active engineering tracks currently in{' '}
                <span className="text-champagne">{formatStatus(p.developmentStatus)}</span>. Analytical outputs are designed for structured decision support and risk visibility—never as guaranteed returns or financial advice.
              </p>
            )}
            <StaggerGroup staggerDelay={0.07} className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {p.features.map((f) => (
                <StaggerItem key={f.title} className="glass-panel rounded-lg p-6">
                  <h3 className="font-heading text-xl text-champagne">{f.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {f.description}
                  </p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        )}

        {/* Technology Architecture */}
        {(p.architectureSummary || (p.architectureLayers && p.architectureLayers.length > 0)) && (
          <div className="glass-panel rounded-lg p-8 sm:p-10">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-gold">
              <Layers className="h-4 w-4" />
              <span>Technology Architecture</span>
            </div>
            {p.architectureSummary && (
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-ivory/85">
                {p.architectureSummary}
              </p>
            )}
            {p.architectureLayers && p.architectureLayers.length > 0 && (
              <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
                {p.architectureLayers.map((layer) => (
                  <div
                    key={layer.layer}
                    className="rounded border border-gold/20 bg-midnight/80 p-5"
                  >
                    <div className="font-mono text-xs uppercase tracking-wider text-teal">
                      {layer.layer}
                    </div>
                    <p className="mt-2 text-sm text-ivory/80">{layer.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Demonstrations, Documentation & Release Info */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="glass-panel rounded-lg p-7">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
              Demonstrations
            </div>
            <div className="mt-4 space-y-4">
              {p.demonstrations && p.demonstrations.length > 0 ? (
                p.demonstrations.map((d) => (
                  <div key={d.title}>
                    <h3 className="font-heading text-base text-ivory">{d.title}</h3>
                    {d.description && (
                      <p className="mt-1 text-sm text-muted">{d.description}</p>
                    )}
                    {d.url && (
                      <Link
                        href={d.url}
                        className="mt-2 inline-block font-mono text-xs text-champagne hover:underline"
                      >
                        Request Briefing &rarr;
                      </Link>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted">
                  Interactive demonstrations will be published upon beta readiness.
                </p>
              )}
            </div>
          </div>

          <div className="glass-panel rounded-lg p-7">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-gold">
              <BookOpen className="h-4 w-4" />
              <span>Documentation</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {p.documentationSummary ||
                'Technical specifications are maintained internally during active development.'}
            </p>
            {p.relatedTechnology?.slug && (
              <Link
                href={`/technology/${p.relatedTechnology.slug}`}
                className="mt-4 inline-block font-mono text-xs text-champagne hover:underline"
              >
                Related Pillar: {p.relatedTechnology.name} &rarr;
              </Link>
            )}
          </div>

          <div className="glass-panel rounded-lg p-7">
            <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
              Development Status &amp; Release Info
            </div>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-gold/10 px-3 py-1 font-mono text-xs text-champagne">
              {formatStatus(p.developmentStatus)}
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {p.releaseInfo ||
                'Status is updated strictly upon passing formal internal validation.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
