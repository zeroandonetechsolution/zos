import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { MarkdownProse } from './MarkdownProse';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { FadeReveal } from '@/components/motion/CinematicReveal';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import type { PageIdentity } from '@/components/atmosphere/atmospheres';

interface HighlightItem {
  label: string;
  title: string;
  description: string;
}

export interface CorporatePageData {
  title: string;
  kicker?: string | null;
  heroHeadline?: string | null;
  heroSubheadline?: string | null;
  excerpt?: string | null;
  bodyMarkdown?: string | null;
  highlights?: HighlightItem[] | null;
  routePath?: string | null;
}

export type CorporateIdentity = Extract<PageIdentity, 'origin' | 'legal'>;

export function CorporatePageView({
  page,
  showAboutNav = false,
  showStackedLogo = false,
  backdropImage = '/images/who-we-are-rotunda.jpg',
  identity = 'origin',
}: {
  page: CorporatePageData;
  showAboutNav?: boolean;
  showStackedLogo?: boolean;
  backdropImage?: string;
  /** 'origin' = The Origin atmosphere; 'legal' = restrained document atmosphere. */
  identity?: CorporateIdentity;
}) {
  const aboutLinks = [
    { label: 'Overview', href: '/about' },
    { label: 'Our Story', href: '/about/our-story' },
    { label: 'Vision & Mission', href: '/about/vision-and-mission' },
    { label: 'Values', href: '/about/values' },
    { label: 'Leadership', href: '/about/leadership' },
    { label: 'Company Profile', href: '/about/company-profile' },
  ];

  const isLegal = identity === 'legal';

  return (
    <div className="bg-midnight text-ivory">
      <section
        className={`relative overflow-hidden border-b border-gold/25 ${isLegal ? 'py-16 sm:py-20' : 'py-20 sm:py-24'}`}
        data-page-identity={identity}
      >
        <PageAtmosphere identity={identity} />
        {!isLegal && (
          <div className="absolute inset-0">
            <img
              src={backdropImage}
              alt=""
              className="h-full w-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-midnight/75 via-midnight/90 to-midnight" />
          </div>
        )}

        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal>
            <div className={isLegal ? 'max-w-3xl' : 'max-w-3xl'}>
              <div className="kicker-line">{page.kicker || 'ZERO & ONE'}</div>
              <h1 className="mt-5 font-display text-4xl sm:text-6xl leading-[1.06] text-ivory">
                {page.heroHeadline || page.title}
              </h1>
              {page.heroSubheadline && (
                <p className="mt-5 text-lg leading-relaxed text-ivory/80">
                  {page.heroSubheadline}
                </p>
              )}
            </div>
          </FadeReveal>

          {showAboutNav && (
            <nav
              aria-label="Corporate Section Navigation"
              className="mt-10 flex flex-wrap gap-2 border-t border-gold/20 pt-6"
            >
              {aboutLinks.map((link) => {
                const active = page.routePath === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-full border px-4 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors ${
                      active
                        ? 'border-gold bg-gold text-midnight font-medium'
                        : 'border-gold/25 text-ivory/80 hover:border-gold hover:text-champagne'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>
      </section>

      <SectionTransition tone={isLegal ? 'gold' : 'gold'} ornament={!isLegal} className="my-0 border-0" />

      <section className={`mx-auto max-w-[1440px] px-4 sm:px-8 ${isLegal ? 'py-14' : 'py-16'}`}>
        <div className={`grid grid-cols-1 gap-12 ${isLegal ? '' : 'lg:grid-cols-12'}`}>
          <FadeReveal className={isLegal ? '' : 'lg:col-span-8'}>
            <MarkdownProse content={page.bodyMarkdown || page.excerpt} />
          </FadeReveal>

          {!isLegal && (
            <aside className="lg:col-span-4 space-y-6">
              {showStackedLogo && (
                <div className="glass-panel flex flex-col items-center rounded-lg p-8 text-center">
                  <BrandLogo variant="stacked" href="" />
                  <p className="mt-4 font-heading italic text-sm text-champagne">
                    Build From Zero, Powered By Innovation.
                  </p>
                </div>
              )}

              {page.highlights && page.highlights.length > 0 && (
                <FadeReveal delay={0.05}>
                  <div className="glass-panel rounded-lg p-6 space-y-5">
                    <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                      Institutional Pillars
                    </div>
                    {page.highlights.map((item) => (
                      <div
                        key={item.label}
                        className="border-t border-gold/15 pt-4 first:border-t-0 first:pt-0"
                      >
                        <div className="font-mono text-[11px] uppercase tracking-wider text-teal">
                          {item.label}
                        </div>
                        <h2 className="mt-1 font-heading text-lg text-ivory">
                          {item.title}
                        </h2>
                        <p className="mt-1 text-sm text-muted">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </FadeReveal>
              )}

              <div className="glass-panel rounded-lg p-6">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                  Institutional Desk
                </div>
                <p className="mt-2 text-sm text-muted">
                  Connect with ZERO &amp; ONE regarding corporate governance, product architecture, or research collaboration.
                </p>
                <Link
                  href="/contact"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-champagne hover:underline"
                >
                  <span>Contact ZERO &amp; ONE</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          )}
        </div>
      </section>
    </div>
  );
}
