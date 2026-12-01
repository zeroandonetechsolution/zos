import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { getPublishedProducts } from '@/lib/cms-queries';
import { FadeReveal } from '@/components/motion/CinematicReveal';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Product Ecosystem',
  description:
    'Proprietary software and AI platforms engineered by ZERO & ONE, including MIRACLE LAMP (In Development).',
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
    case 'discontinued':
      return 'Discontinued';
    default:
      return 'In Development';
  }
}

export default async function ProductsPage() {
  const products = await getPublishedProducts(50);

  return (
    <div className="bg-midnight text-ivory">
      <section className="border-b border-gold/25 bg-gradient-to-b from-navy/60 to-midnight py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal>
            <div className="max-w-3xl">
              <div className="kicker-line">Product Ecosystem</div>
              <h1 className="mt-5 font-display text-4xl sm:text-6xl text-ivory">
                Technology Designed to Make a Difference.
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-ivory/80">
                ZERO &amp; ONE builds and owns original technology platforms. Product lifecycle stages are transparently governed and updated solely through authorized CMS releases.
              </p>
            </div>
          </FadeReveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 space-y-10">
        {products.length === 0 ? (
          <div className="institutional-panel rounded-lg p-10 text-center text-muted">
            No products are currently published in the CMS.
          </div>
        ) : (
          products.map((item) => {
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
            return (
              <div
                key={product.slug}
                className="grid grid-cols-1 overflow-hidden rounded-lg border border-gold/30 bg-navy/60 lg:grid-cols-12"
              >
                <div className="relative min-h-[280px] border-b border-gold/20 bg-midnight lg:col-span-5 lg:border-b-0 lg:border-r">
                  <img
                    src="/images/miracle-lamp-visual.jpg"
                    alt={`${product.name} architectural visualization`}
                    className="h-full w-full object-cover"
                  />
                  {product.featured && (
                    <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-teal/50 bg-midnight/85 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-teal">
                      <Sparkles className="h-3 w-3" />
                      <span>Flagship Platform</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-7">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                        {product.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/45 bg-gold/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-champagne">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {statusLabel(product.developmentStatus)}
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-4xl text-ivory">
                      {product.name}
                    </h2>
                    {product.tagline && (
                      <p className="mt-1 font-heading italic text-base text-champagne/90">
                        {product.tagline}
                      </p>
                    )}

                    <p className="mt-4 text-base leading-relaxed text-ivory/85">
                      {product.introduction}
                    </p>
                    {product.vision && (
                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {product.vision}
                      </p>
                    )}
                  </div>

                  <div className="mt-8 border-t border-gold/20 pt-5">
                    <Link
                      href={`/products/${product.slug}`}
                      className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-medium text-midnight transition-colors hover:bg-champagne"
                    >
                      <span>View Full Product Dossier</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
