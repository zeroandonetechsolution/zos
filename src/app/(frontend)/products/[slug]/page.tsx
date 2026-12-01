import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ShieldCheck,
  Layers,
  BookOpen,
  Compass,
  Info,
} from 'lucide-react';
import { getPublishedProductBySlug } from '@/lib/cms-queries';
import {
  FadeReveal,
  ImageReveal,
  MiracleLampGrid,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';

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
  return {
    title,
    description,
    alternates: {
      canonical: product?.seo?.canonicalUrl || `/products/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/products/${slug}`,
      type: 'website',
    },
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

  return (
    <div className="bg-midnight text-ivory">
      <section className="relative overflow-hidden border-b border-gold/25 py-20">
        <MiracleLampGrid />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-gold hover:text-champagne"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Product Ecosystem</span>
          </Link>

          <FadeReveal>
            <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                  {p.category}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/50 bg-gold/10 px-3.5 py-1 font-mono text-xs uppercase tracking-wider text-champagne">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Status: {formatStatus(p.developmentStatus)}
                </span>
              </div>

              <h1 className="mt-5 font-display text-5xl sm:text-6xl text-ivory">
                {p.name}
              </h1>
              {p.tagline && (
                <p className="mt-2 font-heading italic text-xl text-champagne/90">
                  {p.tagline}
                </p>
              )}
              <p className="mt-6 text-lg leading-relaxed text-ivory/85">
                {p.introduction}
              </p>
            </div>

            <div className="lg:col-span-5">
              <ImageReveal className="overflow-hidden rounded-lg border border-gold/30 bg-navy">
                <img
                  src="/images/miracle-lamp-visual.jpg"
                  alt={`${p.name} conceptual geometry`}
                  className="aspect-[4/3] w-full object-cover"
                />
              </ImageReveal>
            </div>
          </div>
          </FadeReveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 space-y-16">
        {/* Problem Statement & Vision */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {p.problemStatement && (
            <div className="institutional-panel rounded-lg p-8">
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
            <div className="institutional-panel rounded-lg p-8">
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
                <StaggerItem key={f.title} className="institutional-panel institutional-panel-interactive rounded-lg p-6">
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
          <div className="institutional-panel rounded-lg p-8 sm:p-10">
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
          <div className="institutional-panel rounded-lg p-7">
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

          <div className="institutional-panel rounded-lg p-7">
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

          <div className="institutional-panel rounded-lg p-7">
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
