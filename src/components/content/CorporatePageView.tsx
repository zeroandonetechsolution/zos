import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { MarkdownProse } from './MarkdownProse';
import { AboutSectionNav } from './AboutSectionNav';
import { EditorialHero, EditorialMediaPlate } from './Editorial';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { FadeReveal } from '@/components/motion/CinematicReveal';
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

const ROUTE_EDITORIAL: Record<
  string,
  {
    index: string;
    sectionLabel: string;
    mediaLabel: string;
    mediaCaption: string;
    image: string;
  }
> = {
  '/about': {
    index: '01',
    sectionLabel: 'Corporate Overview',
    mediaLabel: 'The Origin',
    mediaCaption: 'Institutional identity and a long-horizon product mandate.',
    image: '/images/who-we-are-rotunda.jpg',
  },
  '/about/our-story': {
    index: '02',
    sectionLabel: 'Origins & Ethos',
    mediaLabel: 'Our Story',
    mediaCaption: 'First-principles inquiry and independent engineering.',
    image: '/images/hero-scene.jpg',
  },
  '/about/vision-and-mission': {
    index: '03',
    sectionLabel: 'Long-Term Direction',
    mediaLabel: 'Vision & Mission',
    mediaCaption: 'Building from zero for clearer thinking and stronger organizations.',
    image: '/images/global-horizon.jpg',
  },
  '/about/values': {
    index: '04',
    sectionLabel: 'Institutional Principles',
    mediaLabel: 'Core Values',
    mediaCaption: 'Five commitments governing engineering, AI and governance.',
    image: '/images/ecosystem-infinity.jpg',
  },
  '/about/company-profile': {
    index: '06',
    sectionLabel: 'Corporate Identity',
    mediaLabel: 'Company Profile',
    mediaCaption: 'Official identity and technology domain summary.',
    image: '/images/who-we-are-rotunda.jpg',
  },
};

const LEGAL_DOCUMENTS = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/terms-and-conditions', label: 'Terms & Conditions' },
  { href: '/cookie-policy', label: 'Cookie Policy' },
] as const;

function parseDefinitionRows(markdown?: string | null) {
  if (!markdown) return null;
  const lines = markdown
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return null;

  const rows: Array<{ label: string; value: string }> = [];
  for (const line of lines) {
    const match = line.match(/^-\s+\*\*(.+?):\*\*\s*(.*)$/);
    if (!match) return null;
    rows.push({ label: match[1], value: match[2] });
  }
  return rows;
}

export function CorporatePageView({
  page,
  showAboutNav = false,
  showStackedLogo = false,
  backdropImage,
  identity = 'origin',
}: {
  page: CorporatePageData;
  showAboutNav?: boolean;
  showStackedLogo?: boolean;
  backdropImage?: string;
  /** 'origin' = The Origin atmosphere; 'legal' = restrained document atmosphere. */
  identity?: CorporateIdentity;
}) {
  const isLegal = identity === 'legal';
  const routePath = page.routePath || '/about';
  const editorial = ROUTE_EDITORIAL[routePath];
  const mediaImage = editorial?.image || backdropImage || '/images/who-we-are-rotunda.jpg';
  const definitionRows = !isLegal ? parseDefinitionRows(page.bodyMarkdown) : null;
  const headline = page.heroHeadline || page.title;

  if (isLegal) {
    return (
      <div className="bg-midnight text-ivory" data-page-identity="legal">
        <EditorialHero
          identity="legal"
          kicker={page.kicker || 'LEGAL & COMPLIANCE'}
          title={headline}
          deck={page.heroSubheadline}
          indexLabel="Official Corporate Document"
          compact
          meta={
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/45">
              <span className="inline-flex items-center gap-2 text-gold/80">
                <FileText className="h-3.5 w-3.5" />
                ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED
              </span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-gold/25 sm:block" />
              <span>Legal &amp; Compliance</span>
            </div>
          }
        />

        <SectionTransition tone="gold" ornament={false} className="my-0 border-0" />

        <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 sm:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <FadeReveal className="lg:col-span-9 lg:order-2">
              <div className="reading-surface rounded-lg p-7 sm:p-10 lg:p-12">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-gold/20 pb-5">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                    {page.title}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/40">
                    Corporate Legal Record
                  </span>
                </div>
                <MarkdownProse
                  content={page.bodyMarkdown || page.excerpt}
                  className="editorial-lede max-w-3xl"
                />
              </div>
            </FadeReveal>

            <aside className="space-y-6 lg:col-span-3 lg:order-1">
              <div className="lg:sticky lg:top-28 space-y-6">
                <FadeReveal>
                  <div className="editorial-surface rounded-lg p-6">
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                      Document Registry
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ivory/75">
                      Official legal and compliance documentation for ZERO &amp; ONE TECH
                      SOLUTION PRIVATE LIMITED.
                    </p>
                    <div aria-hidden="true" className="editorial-rule my-5" />
                    <ul className="space-y-1">
                      {LEGAL_DOCUMENTS.map((doc) => {
                        const active = routePath === doc.href;
                        return (
                          <li key={doc.href}>
                            <Link
                              href={doc.href}
                              aria-current={active ? 'page' : undefined}
                              className={`flex items-center justify-between gap-3 rounded-sm px-2 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne ${
                                active
                                  ? 'bg-gold/10 text-champagne'
                                  : 'text-muted hover:text-ivory'
                              }`}
                            >
                              <span>{doc.label}</span>
                              <ArrowRight className="h-3 w-3 opacity-60" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </FadeReveal>

                <FadeReveal delay={0.06}>
                  <div className="rounded-lg border border-gold/20 bg-navy/35 p-6">
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                      Formal Enquiries
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      Questions regarding privacy, data handling or platform terms may be
                      directed to the institutional desk.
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

  return (
    <div className="bg-midnight text-ivory" data-page-identity={identity}>
      <EditorialHero
        identity={identity}
        kicker={page.kicker || 'ZERO & ONE'}
        title={headline}
        deck={page.heroSubheadline}
        indexLabel={editorial ? `${editorial.index} / ${editorial.sectionLabel}` : undefined}
        atmosphere={{ intensity: 'subtle' }}
        media={
          <EditorialMediaPlate
            src={mediaImage}
            alt=""
            priority
            label={editorial?.mediaLabel || 'ZERO & ONE'}
            index={editorial?.index ? String(editorial.index).padStart(2, '0') : undefined}
            caption={editorial?.mediaCaption}
            aspectClassName="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[4/5]"
            className="min-h-[300px] lg:min-h-[480px]"
          />
        }
      >
        {showAboutNav && <AboutSectionNav activePath={page.routePath} />}
      </EditorialHero>

      <SectionTransition tone="gold" ornament={!isLegal} className="my-0 border-0" />

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8 sm:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <FadeReveal className="lg:col-span-8">
            <div className="editorial-surface rounded-lg p-7 sm:p-10 lg:p-12">
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-gold/15 pb-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                  {page.title}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/35">
                  ZERO &amp; ONE
                </span>
              </div>

              {definitionRows ? (
                <dl className="divide-y divide-gold/10">
                  {definitionRows.map((row) => (
                    <div key={row.label} className="editorial-definition-row">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold/85 sm:pt-1">
                        {row.label}
                      </dt>
                      <dd className="text-[0.975rem] leading-relaxed text-ivory/85">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <MarkdownProse
                  content={page.bodyMarkdown || page.excerpt}
                  className="editorial-lede max-w-3xl"
                />
              )}
            </div>
          </FadeReveal>

          <aside className="space-y-6 lg:col-span-4">
            {showStackedLogo && (
              <FadeReveal>
                <div className="glass-panel flex flex-col items-center rounded-lg p-8 text-center">
                  <BrandLogo variant="stacked" href="" />
                  <div aria-hidden="true" className="editorial-rule my-5 w-full" />
                  <p className="font-heading italic text-sm text-champagne">
                    Build From Zero, Powered By Innovation.
                  </p>
                </div>
              </FadeReveal>
            )}

            {page.highlights && page.highlights.length > 0 && (
              <FadeReveal delay={0.05}>
                <div className="glass-panel rounded-lg p-6 sm:p-7">
                  <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                    Institutional Pillars
                  </div>
                  <div className="mt-5 space-y-5">
                    {page.highlights.map((item, idx) => (
                      <div
                        key={item.label}
                        className="border-t border-gold/15 pt-4 first:border-t-0 first:pt-0"
                      >
                        <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-wider">
                          <span className="text-teal">{item.label}</span>
                          <span className="text-ivory/30">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <h2 className="mt-1.5 font-heading text-lg text-ivory">
                          {item.title}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </FadeReveal>
            )}

            <FadeReveal delay={0.1}>
              <div className="glass-panel rounded-lg p-6 sm:p-7">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                  Institutional Desk
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Connect with ZERO &amp; ONE regarding corporate governance, product
                  architecture, or research collaboration.
                </p>
                <Link
                  href="/contact"
                  className="editorial-link mt-5 inline-flex items-center gap-2 text-sm font-medium text-champagne"
                >
                  <span>Contact ZERO &amp; ONE</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </FadeReveal>

            <FadeReveal delay={0.15}>
              <div className="rounded-lg border border-gold/20 bg-navy/35 p-6 sm:p-7">
                <div className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                  Continue Exploring
                </div>
                <div className="mt-4 space-y-2.5 font-mono text-[11px] uppercase tracking-[0.16em]">
                  <Link
                    href="/about/leadership"
                    className="flex items-center justify-between text-ivory/75 transition-colors hover:text-champagne"
                  >
                    <span>Leadership &amp; Governance</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Link
                    href="/technology"
                    className="flex items-center justify-between text-ivory/75 transition-colors hover:text-champagne"
                  >
                    <span>Technology Ecosystem</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Link
                    href="/products"
                    className="flex items-center justify-between text-ivory/75 transition-colors hover:text-champagne"
                  >
                    <span>Product Ecosystem</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </FadeReveal>
          </aside>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-gold/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            Only verified, officially authorized corporate information is published on this
            site.
          </p>
          <div className="flex flex-wrap gap-6 font-mono text-[10px] uppercase tracking-[0.18em]">
            <Link
              href="/about/company-profile"
              className="rounded-sm text-gold/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              Company Profile
            </Link>
            <Link
              href="/contact"
              className="rounded-sm text-gold/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              Contact
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
