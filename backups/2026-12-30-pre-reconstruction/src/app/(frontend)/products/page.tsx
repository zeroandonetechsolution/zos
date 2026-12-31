import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { getPublishedProducts } from '@/lib/site-content';
import { FadeReveal, StaggerGroup, StaggerItem } from '@/components/motion/CinematicReveal';
import { InteractiveCard } from '@/components/motion/InteractiveCard';
import {
  EditorialHero,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { getProductAtmosphere } from '@/lib/productAtmosphere';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: 'Product Directions | ZERO & ONE' },
  description:
    'Explore ZERO & ONE product directions: MIRACLE LAMP (In Development), HUMANITY LINK (Planned), and ZERO & ONE PLANNER & MONITOR (Planned).',
  alternates: { canonical: '/products' },
  openGraph: {
    title: 'Product Directions | ZERO & ONE',
    description:
      'Explore ZERO & ONE product directions: MIRACLE LAMP (In Development), HUMANITY LINK (Planned), and ZERO & ONE PLANNER & MONITOR (Planned).',
    url: '/products',
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE products' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Product Directions | ZERO & ONE',
    description:
      'Explore ZERO & ONE product directions: MIRACLE LAMP (In Development), HUMANITY LINK (Planned), and ZERO & ONE PLANNER & MONITOR (Planned).',
    images: ['/brand/logo-mark.png'],
  },
};

function statusLabel(status?: string) {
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

export default async function ProductsPage() {
  const products = await getPublishedProducts(50);

  return (
    <div className="bg-midnight text-ivory" data-page-identity="creations">
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${COMPANY.siteUrl}/products#webpage`, url: `${COMPANY.siteUrl}/products`, name: 'Product Directions | ZERO & ONE', description: 'Product directions by ZERO & ONE across software, AI, and automation.', isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
        breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Products', path: '/products' }]),
      ]} />

      <EditorialHero
        identity="creations"
        kicker="The Creations"
        title="Technology Designed to Make a Difference."
        deck="ZERO & ONE develops multiple product directions at different lifecycle stages. Each direction is labelled Planned or In Development; none is presented as launched unless verified."
        indexLabel="Product Directions"
        backdropImage="/images/miracle-lamp-visual.jpg"
        backdropOpacity={0.16}
        atmosphere={{ intensity: 'subtle' }}
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-gold">Product Directions</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>Zero &amp; One Tech Solution Pvt., Ltd.</span>
          </div>
        }
      />

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        {products.length === 0 ? (
          <div className="editorial-surface rounded-lg p-10 text-center text-muted">
            No products are currently published.
          </div>
        ) : (
          <>
            <EditorialSectionHeader
              index="01"
              kicker="Product Records"
              title="Product Directions."
              description="Product direction records, lifecycle status, and summarized scope."
            />

            <StaggerGroup staggerDelay={0.08} className="mt-10 space-y-10">
              {products.map((item, index) => {
                const product = (item as unknown) as {
                  slug: string;
                  name: string;
                  tagline?: string;
                  category: string;
                  developmentStatus: string;
                  featured?: boolean;
                  introduction: string;
                  vision?: string;
                };
                const atmosphere = getProductAtmosphere(product.slug, product.category);
                const hasProductVisual = product.slug === 'miracle-lamp';
                return (
                  <StaggerItem key={product.slug}>
                    <InteractiveCard className="group" intensity={4}>
                      <article
                        aria-labelledby={`product-${product.slug}`}
                        className="glass-card grid grid-cols-1 overflow-hidden rounded-lg lg:grid-cols-12"
                        style={{ borderColor: atmosphere.accentSoft }}
                      >
                        <div
                          className="relative min-h-[320px] overflow-hidden border-b border-gold/20 bg-midnight lg:col-span-5 lg:min-h-[520px] lg:border-b-0 lg:border-r"
                          style={{
                            backgroundImage: `radial-gradient(ellipse at 30% 20%, ${atmosphere.glowColor}, transparent 60%)`,
                          }}
                        >
                          {hasProductVisual ? (
                            <img
                              src="/images/miracle-lamp-visual.jpg"
                              alt={`${product.name} official product artwork`}
                              width={1200}
                              height={1200}
                              loading="lazy"
                              decoding="async"
                              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">
                              <Sparkles className="h-7 w-7 text-gold/80" aria-hidden="true" />
                              <span className="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/55">
                                Product Direction
                              </span>
                              <span className="mt-4 max-w-[16ch] font-display text-4xl leading-none tracking-[-0.02em] text-ivory/85 sm:text-5xl">
                                {product.name}
                              </span>
                              <span className="mt-5 h-px w-12 bg-gold/45" aria-hidden="true" />
                              <span className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-gold/75">
                                ZERO &amp; ONE
                              </span>
                            </div>
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/10 to-transparent"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5"
                          />
                          {product.featured && (
                            <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-teal/50 bg-midnight/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-teal backdrop-blur-sm">
                              <Sparkles className="h-3 w-3" />
                              <span>Featured Direction</span>
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-5 pb-5 sm:px-6">
                            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/70">
                              ZERO &amp; ONE
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7 lg:p-12">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <span className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                                {product.category}
                              </span>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/45 bg-gold/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                {statusLabel(product.developmentStatus)}
                              </span>
                            </div>

                            <h2
                              id={`product-${product.slug}`}
                              className="mt-6 font-display text-4xl font-normal leading-none tracking-[-0.025em] text-ivory sm:text-5xl lg:text-6xl"
                            >
                              {product.name}
                            </h2>
                            {product.tagline && (
                              <p className="mt-3 font-heading italic text-base text-champagne/90">
                                {product.tagline}
                              </p>
                            )}

                            <div aria-hidden="true" className="mt-7 h-px w-16 bg-gold/45" />

                            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/85">
                              {product.introduction}
                            </p>
                            {product.vision && (
                              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
                                {product.vision}
                              </p>
                            )}
                          </div>

                          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-gold/20 pt-5">
                            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                              Product Direction Dossier
                            </span>
                            <Link
                              href={`/products/${product.slug}`}
                              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-medium text-midnight transition-all duration-300 hover:bg-champagne hover:shadow-[0_0_0_1px_rgba(229,196,122,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
                            >
                              <span>View Product Direction</span>
                              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>
                          </div>
                        </div>
                      </article>
                    </InteractiveCard>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          </>
        )}

        <FadeReveal delay={0.1}>
          <div className="mt-14 flex flex-col gap-4 border-t border-gold/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-xs leading-relaxed text-muted">
              Product directions labelled Planned, Research, or In Development represent
              proposed or ongoing activities and do not constitute commercial offerings,
              available products, or financial advice.
            </p>
            <div className="flex flex-wrap gap-6 font-mono text-[10px] uppercase tracking-[0.18em]">
              <Link
                href="/technology"
                className="rounded-sm text-gold/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
              >
                Technology Ecosystem
              </Link>
              <Link
                href="/contact"
                className="rounded-sm text-gold/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
              >
                Product Enquiries
              </Link>
            </div>
          </div>
        </FadeReveal>
      </section>
    </div>
  );
}
