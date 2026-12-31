import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Layers,
  ShieldCheck,
  Sparkles,
  FileText,
  Newspaper,
} from 'lucide-react';
import {
  getPublishedArticles,
  getPublishedNews,
  getPublishedProducts,
  getPublishedResearch,
  getPublishedTechnologies,
  getSiteSettings,
} from '@/lib/site-content';
import { CinematicLogoReveal } from '@/components/brand/CinematicLogoReveal';
import { CosmicGeometry } from '@/components/brand/CosmicGeometry';
import { GeometricAstrolabe } from '@/components/brand/GeometricAstrolabe';
import { InfinityLightTrail } from '@/components/brand/InfinityLightTrail';
import { AtmosphericParticles } from '@/components/motion/AtmosphericParticles';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { CinematicHeadline } from '@/components/motion/CinematicHeadline';
import { InteractiveCard } from '@/components/motion/InteractiveCard';
import { MagneticButton } from '@/components/motion/MagneticButton';
import { ReadingProgressBar } from '@/components/motion/CinematicReveal';
import { InteractivePhilosophy } from '@/components/home/InteractivePhilosophy';
import {
  AmbientOrb,
  AnimatedCounter,
  FadeReveal,
  ImageReveal,
  ParallaxBackdrop,
  StaggerGroup,
  StaggerItem,
  TypewriterText,
} from '@/components/motion/CinematicReveal';
import { WatchStoryButton } from '@/components/home/WatchStoryButton';
import { TechEcosystemIcon } from '@/components/home/TechEcosystemIcon';
import {
  EditorialLegendLink,
  EditorialMediaPlate,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings.seoDefaults?.defaultTitle || COMPANY.defaultTitle;
  const description =
    settings.seoDefaults?.defaultDescription || COMPANY.defaultDescription;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/' },
    openGraph: {
      title,
      description,
      url: '/',
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE logo' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/logo-mark.png'],
    },
  };
}

function formatDevStatus(status?: string) {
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

export default async function HomePage() {
  const [settings, technologies, products, researchDocs, articles, newsItems] =
    await Promise.all([
      getSiteSettings(),
      getPublishedTechnologies(),
      getPublishedProducts(4),
      getPublishedResearch(3),
      getPublishedArticles(3),
      getPublishedNews(3),
    ]);

  const featuredProduct =
    products.find((p) => (p as { slug?: string }).slug === 'miracle-lamp') ||
    products[0];
  const otherProducts = products.filter(
    (p) => (p as { slug?: string }).slug !== (featuredProduct as { slug?: string } | undefined)?.slug,
  );

  return (
    <div
      className="relative bg-midnight text-ivory"
      data-page-identity="universe"
    >
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${COMPANY.siteUrl}/#webpage-home`, url: COMPANY.siteUrl, name: 'ZERO & ONE | Multi-Product Technology Company', description: COMPANY.defaultDescription, isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
        breadcrumbJsonLd([{ name: 'Home', path: '/' }]),
      ]} />
      <ReadingProgressBar />

      {/* ====================================================================
          SECTION 1 — CINEMATIC HERO
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25">
        <PageAtmosphere identity="universe" />
        <ParallaxBackdrop offset={48} className="absolute inset-0">
          <img
            src="/images/hero-scene.jpg"
            alt="Classical architectural colonnade under geometric orbital night sky"
            width={1376}
            height={768}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center opacity-85"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-midnight via-midnight/85 to-midnight/25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-midnight via-transparent to-midnight/55"
          />
        </ParallaxBackdrop>

        <GeometricAstrolabe className="pointer-events-none absolute -right-24 top-1/2 hidden h-[680px] w-[680px] -translate-y-1/2 lg:block" />
        <div className="pointer-events-none absolute bottom-[8%] right-[4%] hidden opacity-70 mix-blend-screen lg:block">
          <InfinityLightTrail size="lg" />
        </div>
        <AmbientOrb className="absolute -left-24 top-20 h-96 w-96" />
        <AtmosphericParticles />

        <div className="relative mx-auto flex min-h-[620px] max-w-[1440px] flex-col px-4 py-6 sm:px-8 sm:py-8 lg:min-h-[720px]">
          <FadeReveal y={12}>
            <div className="flex items-center justify-between gap-6 border-b border-gold/15 pb-4 font-mono text-[10px] uppercase tracking-[0.24em] text-ivory/45">
              <span className="inline-flex items-center gap-3 text-gold/85">
                <span aria-hidden="true" className="h-px w-7 bg-gold/50" />
                The Universe
              </span>
              <span className="hidden sm:inline">Institutional Home</span>
            </div>
          </FadeReveal>

          <div className="flex flex-1 items-center justify-between gap-10 py-6 lg:py-8">
            <div className="max-w-2xl">
              <FadeReveal delay={0.04} y={16}>
                <div className="mb-5 flex items-center gap-4 sm:gap-5">
                  <CinematicLogoReveal size="lg" halo />
                  <div className="hidden h-12 w-px bg-gradient-to-b from-transparent via-gold/45 to-transparent sm:block" aria-hidden="true" />
                  <div className="hidden sm:block">
                    <p className="font-heading text-sm font-semibold tracking-[0.12em] text-ivory/95">
                      ZERO <span className="text-gold">&amp;</span> ONE
                    </p>
                    <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-gold/80 uppercase">
                      Independent Multi-Product Technology Company
                    </p>
                  </div>
                </div>
              </FadeReveal>

              <FadeReveal delay={0.18} y={24}>
                <div className="kicker-line">
                  <TypewriterText text={settings.slogan} speedMs={28} delayMs={850} />
                </div>
              </FadeReveal>

              <CinematicHeadline
                before="Building from"
                emphasis="zero."
                delay={0.32}
                className="mt-6 font-display text-5xl font-normal leading-[1.03] tracking-[-0.025em] text-ivory sm:text-6xl lg:text-[4.4rem]"
              />

              <FadeReveal delay={0.4} y={28}>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/80 sm:text-lg">
                  {settings.heroSupportingText}
                </p>
              </FadeReveal>

              <FadeReveal delay={0.55} y={20}>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <MagneticButton>
                    <Link
                      href="/about/vision-and-mission"
                      className="group inline-flex items-center gap-2.5 rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-midnight shadow-[0_0_0_1px_rgba(198,161,91,0.2),0_12px_28px_rgba(198,161,91,0.18)] transition-all duration-300 hover:bg-champagne hover:shadow-[0_0_0_1px_rgba(229,196,122,0.4),0_16px_36px_rgba(198,161,91,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight active:scale-[0.98]"
                    >
                      <span>Discover Our Vision</span>
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  </MagneticButton>
                  <WatchStoryButton />
                </div>
              </FadeReveal>

              <FadeReveal delay={0.7} y={12}>
                <div className="mt-8 flex items-center gap-4 text-gold/60">
                  <InfinityLightTrail size="sm" />
                  <span className="font-mono text-[10px] uppercase tracking-[0.24em]">Foundational Intelligence</span>
                </div>
              </FadeReveal>
            </div>

            {/* Right Vertical Architectural Motto */}
            <div
              aria-hidden="true"
              className="hidden flex-col items-end justify-end self-end pb-4 text-right font-mono text-[11px] uppercase tracking-[0.28em] text-gold/85 xl:flex"
            >
              <span>Begin.</span>
              <span className="mt-1">Build.</span>
              <span className="mt-1 text-champagne">Power.</span>
            </div>
          </div>

        </div>
      </section>

      {/* ====================================================================
          SECTION 2 — CORPORATE ECOSYSTEM ("A Convergence of Technology.")
      ==================================================================== */}
      <section
        id="ecosystem"
        className="relative scroll-mt-24 overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/60 via-midnight to-navy/50"
      >
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 py-14 sm:px-8 lg:py-20">
          <div className="flex items-center justify-between gap-4 border-b border-gold/15 pb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/40">
            <span>
              <span className="text-gold/80">01</span> / Ecosystem
            </span>
            <span className="hidden sm:inline">Connected Technology Domains</span>
          </div>

          <div className="mt-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Intro */}
            <FadeReveal className="space-y-5 lg:col-span-3">
              <div className="kicker-line">Our Ecosystem</div>
              <h2 className="font-display text-3xl leading-[1.08] tracking-[-0.02em] text-ivory sm:text-4xl">
                A Convergence of Technology.
              </h2>
              <div aria-hidden="true" className="editorial-rule" />
              <p className="text-sm leading-relaxed text-muted">
                From intelligent software to advanced AI, ZERO &amp; ONE builds a unified ecosystem of innovation.
              </p>
              <EditorialLegendLink href="/technology">
                Explore Our Technologies
              </EditorialLegendLink>
            </FadeReveal>

            {/* Luminous Convergence Visual */}
            <FadeReveal delay={0.08} className="lg:col-span-3">
              <div className="mx-auto w-full max-w-[360px] lg:max-w-none">
                <EditorialMediaPlate
                  src="/images/ecosystem-infinity.jpg"
                  alt="Antique gold and restrained blue luminous technology convergence"
                  label="Convergence"
                  index="Teal & Gold"
                  aspectClassName="aspect-[4/3]"
                  className="w-full"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center pb-8"
                  >
                    <InfinityLightTrail size="md" />
                  </div>
                </EditorialMediaPlate>
              </div>
            </FadeReveal>

            {/* 8 Connected Technology Columns */}
            <div className="lg:col-span-6">
              <StaggerGroup
                staggerDelay={0.06}
                className="editorial-surface grid grid-cols-1 divide-y divide-gold/15 overflow-hidden rounded-lg sm:grid-cols-8 sm:divide-x sm:divide-y-0"
              >
                {(technologies.length > 0
                  ? technologies
                  : [
                      { name: 'Software Products', slug: 'software', shortTagline: 'Build. Scale. Transform.', iconKey: 'cpu' },
                      { name: 'Artificial Intelligence', slug: 'artificial-intelligence', shortTagline: 'Think Deeper.', iconKey: 'brain' },
                      { name: 'Large Language Models', slug: 'large-language-models', shortTagline: 'Understand More.', iconKey: 'cube' },
                      { name: 'Intelligent Automation', slug: 'automation', shortTagline: 'Achieve More.', iconKey: 'cog' },
                      { name: 'FinTech & Decision Intelligence', slug: 'fintech', shortTagline: 'Decide Smarter.', iconKey: 'chart' },
                      { name: 'Research & Development', slug: 'research-and-development', shortTagline: 'Explore Further.', iconKey: 'flask' },
                      { name: 'Technology Platforms', slug: 'technology-platforms', shortTagline: 'Scale Together.', iconKey: 'layers' },
                      { name: 'Technology Education & Academic Collaboration', slug: 'technology-education', shortTagline: 'Learn & Share.', iconKey: 'graduation-cap' },
                    ]
                ).map((tech, index) => {
                  const t = tech as {
                    name: string;
                    slug: string;
                    shortTagline?: string;
                    iconKey?: string;
                  };
                  return (
                    <StaggerItem key={t.slug} y={12} className="flex">
                      <Link
                        href={`/technology/${t.slug}`}
                        className="group flex w-full flex-col items-center justify-between p-5 text-center transition-colors hover:bg-navy/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-champagne"
                      >
                        <div className="flex w-full items-center justify-between font-mono text-[9px] uppercase tracking-[0.18em] text-ivory/30">
                          <span>{String(index + 1).padStart(2, '0')}</span>
                          <span className="h-px flex-1 max-w-[1.5rem] ml-2 bg-gold/25" aria-hidden="true" />
                        </div>
                        <TechEcosystemIcon
                          iconKey={t.iconKey}
                          className="mt-4 h-7 w-7 text-gold transition-transform duration-300 group-hover:scale-110 group-hover:text-champagne"
                        />
                        <div className="mt-4">
                          <h3 className="font-display text-[1.1rem] font-normal leading-tight text-ivory transition-colors group-hover:text-champagne">
                            {t.name}
                          </h3>
                          <div className="mx-auto my-2.5 h-px w-8 bg-gold/40 transition-all duration-300 group-hover:w-12 group-hover:bg-champagne/70" />
                          <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                            {t.shortTagline}
                          </p>
                        </div>
                      </Link>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3 — WHO WE ARE ("An Independent Multi-Product Technology Company.")
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Architectural Rotunda Visual + Quote */}
          <ImageReveal className="relative min-h-[460px] border-b border-gold/20 lg:col-span-5 lg:min-h-[640px] lg:border-b-0 lg:border-r">
            <img
              src="/images/institutional-inquiry.jpg"
              alt="Vintage engraving-style illustration of a scholar gazing at a ringed planet through an arched observatory window, beside a brass telescope, armillary sphere, and old library books"
              width={1400}
              height={1400}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-midnight/80 via-midnight/35 to-midnight/75"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-6 pt-6 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/65 sm:px-8"
            >
              <span>Origin</span>
              <span className="text-gold/80">02</span>
            </div>
            <FadeReveal delay={0.2} y={20} className="absolute bottom-8 left-6 right-6 max-w-sm sm:left-8">
              <blockquote className="border-l-2 border-gold pl-4">
                <p className="font-display italic text-2xl leading-snug text-ivory sm:text-3xl">
                  &ldquo;Every meaningful creation begins somewhere. Ours begins at ZERO.&rdquo;
                </p>
                <cite className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-gold not-italic">
                  ZERO &amp; ONE Founding Perspective
                </cite>
              </blockquote>
            </FadeReveal>
          </ImageReveal>

          {/* Right Identity + Orbital Horizon Metrics */}
          <div className="relative flex flex-col justify-between lg:col-span-7">
            <PageAtmosphere identity="universe" intensity="subtle" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-64 opacity-70"
            >
              <img
                src="/images/global-horizon.jpg"
                alt=""
                width={1376}
                height={768}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-bottom"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-midnight via-midnight/60 to-transparent" />
            </div>

            <div className="relative px-6 py-12 sm:px-12 lg:px-14 lg:py-16">
              <FadeReveal>
                <div className="flex items-center justify-between gap-4 border-b border-gold/15 pb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/40">
                  <span className="inline-flex items-center gap-3 text-gold/85">
                    <span aria-hidden="true" className="h-px w-7 bg-gold/50" />
                    Who We Are
                  </span>
                  <span>Institutional Profile</span>
                </div>
                <h2 className="mt-7 font-display text-4xl leading-[1.05] tracking-[-0.02em] text-ivory sm:text-5xl">
                  An Independent Multi-Product Technology Company.
                </h2>
                <div aria-hidden="true" className="editorial-rule mt-6 max-w-md" />
                <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/80">
                  ZERO & ONE develops software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products. We build and own product directions at different lifecycle stages with transparent labels.
                </p>
                <div className="mt-7">
                  <Link
                    href="/about"
                    className="editorial-link group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                  >
                    <span>About ZERO &amp; ONE</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </FadeReveal>
            </div>

            <StaggerGroup
              staggerDelay={0.12}
              className="glass-surface relative grid grid-cols-1 divide-y divide-gold/25 border-t border-gold/25 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
            >
              <StaggerItem className="p-6 text-center sm:p-8">
                <div className="font-display text-4xl text-champagne">
                  <AnimatedCounter value={1} padZero />
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                  Mission
                </div>
                <p className="mt-2 text-xs text-muted">To innovate with purpose.</p>
              </StaggerItem>
              <StaggerItem className="p-6 text-center sm:p-8">
                <div className="flex justify-center text-champagne">
                  <Layers className="h-9 w-9" strokeWidth={1.35} />
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                  Multi-Product
                </div>
                <p className="mt-2 text-xs text-muted">Across software, AI &amp; automation.</p>
              </StaggerItem>
              <StaggerItem className="p-6 text-center sm:p-8">
                <div className="flex justify-center text-champagne">
                  <ShieldCheck className="h-9 w-9" strokeWidth={1.35} />
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                  Responsible
                </div>
                <p className="mt-2 text-xs text-muted">Emerging technologies applied with care.</p>
              </StaggerItem>
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 4 — CORPORATE PHILOSOPHY
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25 bg-charcoal/40 py-16 sm:py-20">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] space-y-10 px-4 sm:px-8">
          <EditorialSectionHeader
            index="03"
            kicker="Company Principles"
            title={
              <>
                A Mindset. A Mission.{' '}
                <em className="font-normal italic text-champagne">A Movement.</em>
              </>
            }
            description="Zero. One. Tech. Solution. Mindset. Five principles shaping how we build from zero, power through technology, and turn commitment into meaningful answers."
            action={
              <EditorialLegendLink href="/about/values">
                Explore Our Principles
              </EditorialLegendLink>
            }
          />

          <InteractivePhilosophy />
        </div>
      </section>

      {/* ====================================================================
          SECTION 5 — PRODUCTS ("Technology Designed to Make a Difference.")
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-midnight via-navy/45 to-midnight py-16 sm:py-20">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <EditorialSectionHeader
            index="04"
            kicker="Product Ecosystem"
            title="Technology Designed to Make a Difference."
            action={
              <EditorialLegendLink href="/products">All Products</EditorialLegendLink>
            }
          />

          {featuredProduct && (
            <FadeReveal className="mt-10">
              <InteractiveCard className="group">
                <div className="glass-card grid grid-cols-1 overflow-hidden rounded-lg lg:grid-cols-12">
                  <div className="relative min-h-[340px] overflow-hidden border-b border-gold/20 bg-midnight lg:col-span-5 lg:min-h-[520px] lg:border-b-0 lg:border-r">
                    <img
                      src="/images/miracle-lamp-visual.jpg"
                      alt="MIRACLE LAMP official product artwork"
                      width={1200}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/80 via-transparent to-midnight/35"
                    />
                    <div className="absolute inset-x-5 top-5 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 rounded-full border border-teal/50 bg-midnight/85 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                        <Sparkles className="h-3 w-3" />
                        <span>Featured Product Direction</span>
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">
                        01
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-7 lg:p-12">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
                          {(featuredProduct as { category?: string }).category ||
                            'AI-Powered Decision Intelligence'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/45 bg-gold/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {formatDevStatus(
                            (featuredProduct as { developmentStatus?: string })
                              .developmentStatus,
                          )}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-4xl leading-none tracking-[-0.025em] text-ivory sm:text-5xl">
                        {(featuredProduct as { name?: string }).name || 'MIRACLE LAMP'}
                      </h3>
                      <p className="mt-3 font-display text-xl italic leading-snug text-champagne/90 sm:text-2xl">
                        {(featuredProduct as { tagline?: string }).tagline}
                      </p>

                      <div aria-hidden="true" className="editorial-rule my-6" />

                      <p className="max-w-2xl text-base leading-relaxed text-ivory/85">
                        {(featuredProduct as { introduction?: string }).introduction ||
                          'An intelligent technology platform focused on financial decision intelligence, market analysis and risk management.'}
                      </p>

                      {(featuredProduct as { vision?: string }).vision && (
                        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
                          {(featuredProduct as { vision?: string }).vision}
                        </p>
                      )}
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gold/20 pt-6">
                      <span className="max-w-xs font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                        Product directions carry transparent lifecycle status labels.
                      </span>
                      <Link
                        href={`/products/${(featuredProduct as { slug?: string }).slug || 'miracle-lamp'}`}
                        className="group/link inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-medium text-midnight transition-colors hover:bg-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
                      >
                        <span>Explore Architecture</span>
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </InteractiveCard>
            </FadeReveal>
          )}

          {otherProducts.length > 0 && (
            <div className="mt-10">
              <div className="flex items-end justify-between gap-4 border-b border-gold/20 pb-4">
                <div>
                  <div className="kicker-line">Product Directions</div>
                  <h3 className="mt-3 font-display text-2xl text-ivory sm:text-3xl">
                    Planned Directions.
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/40">
                  Not launched
                </span>
              </div>
              <StaggerGroup staggerDelay={0.08} className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                {otherProducts.map((item) => {
                  const product = (item as unknown) as {
                    slug: string;
                    name: string;
                    tagline?: string;
                    category: string;
                    developmentStatus: string;
                    introduction: string;
                  };
                  return (
                    <StaggerItem key={product.slug} className="h-full">
                      <Link
                        href={`/products/${product.slug}`}
                        className="glass-card group flex h-full flex-col justify-between rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne sm:p-8"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                              {product.category}
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/45 bg-gold/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              {formatDevStatus(product.developmentStatus)}
                            </span>
                          </div>
                          <h4 className="mt-5 font-display text-3xl leading-none tracking-[-0.02em] text-ivory transition-colors group-hover:text-champagne">
                            {product.name}
                          </h4>
                          {product.tagline && (
                            <p className="mt-3 font-heading italic text-base text-champagne/90">
                              {product.tagline}
                            </p>
                          )}
                          <p className="mt-4 text-sm leading-relaxed text-muted">
                            {product.introduction}
                          </p>
                        </div>
                        <div className="mt-6 flex items-center justify-between border-t border-gold/15 pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                          <span>Product Direction</span>
                          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </div>
                      </Link>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          SECTION 6 — RESEARCH & INNOVATION
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25 py-16 sm:py-20">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <EditorialSectionHeader
            index="05"
            kicker="Research & Technical Notes"
            title="Beyond What Exists. Into What Is Possible."
            description="Exploratory technical notes examine language systems, decision intelligence, software architecture, and automation before directions advance into product engineering."
            action={
              <EditorialLegendLink href="/research">
                View All Research Notes
              </EditorialLegendLink>
            }
          />

          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">
                Research Domains
              </div>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {[
                  { label: 'Artificial Intelligence Research', area: 'ai' },
                  { label: 'LLM Research', area: 'llm' },
                  { label: 'Software Engineering', area: 'software' },
                  { label: 'Intelligent Automation', area: 'automation' },
                  { label: 'Decision Intelligence', area: 'decision_intelligence' },
                  { label: 'Emerging Technologies', area: 'emerging' },
                ].map((domain, index) => (
                  <Link
                    key={domain.area}
                    href={`/research?area=${domain.area}`}
                    className="group flex items-center justify-between gap-3 rounded-md border border-gold/15 bg-navy/35 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ivory/85 transition-colors hover:border-gold/50 hover:bg-navy/60 hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                  >
                    <span className="inline-flex items-center gap-3">
                      <span className="text-[10px] text-gold/55">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{domain.label}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold/50 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-champagne" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="flex items-center justify-between gap-4 border-b border-gold/15 pb-4">
                <h3 className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                  Published Technical Notes
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/35">
                  {String(researchDocs.length).padStart(2, '0')} Notes
                </span>
              </div>

              {researchDocs.length === 0 ? (
                <div className="editorial-surface mt-5 rounded-lg p-6 text-sm text-muted">
                  Published research notes appear here once approved for release.
                </div>
              ) : (
                <StaggerGroup staggerDelay={0.1} className="mt-5 space-y-4">
                  {researchDocs.map((doc, index) => {
                    const r = (doc as unknown) as {
                      slug: string;
                      title: string;
                      abstract?: string;
                      researchArea?: string;
                    };
                    return (
                      <StaggerItem key={r.slug}>
                        <Link
                          href={`/research/${r.slug}`}
                          className="glass-card group block rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne sm:p-7"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                              <FileText className="h-3.5 w-3.5" />
                              {r.researchArea?.replace(/_/g, ' ')}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold/70">
                              {String(index + 1).padStart(2, '0')} / Note
                            </span>
                          </div>
                          <h4 className="mt-3 font-display text-2xl leading-snug tracking-[-0.015em] text-ivory transition-colors group-hover:text-champagne sm:text-3xl">
                            {r.title}
                          </h4>
                          {r.abstract && (
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                              {r.abstract}
                            </p>
                          )}
                          <div className="mt-4 flex items-center justify-end border-t border-gold/10 pt-4">
                            <ArrowRight className="h-4 w-4 text-gold transition-transform duration-300 group-hover:translate-x-1 group-hover:text-champagne" />
                          </div>
                        </Link>
                      </StaggerItem>
                    );
                  })}
                </StaggerGroup>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 7 — INSIGHTS & NEWSROOM
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25 bg-charcoal/30 py-16 sm:py-20">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="flex items-center justify-between gap-4 border-b border-gold/15 pb-4 font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/40">
            <span>
              <span className="text-gold/80">06</span> / Journal
            </span>
            <span className="hidden sm:inline">Insights &amp; Newsroom</span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-2">
            {/* Editorial Insights */}
            <div>
              <div className="flex items-end justify-between gap-4 border-b border-gold/20 pb-5">
                <div>
                  <div className="kicker-line">Insights</div>
                  <h2 className="mt-3 font-display text-3xl leading-[1.08] tracking-[-0.02em] text-ivory sm:text-4xl">
                    Engineering Perspectives
                  </h2>
                </div>
                <EditorialLegendLink href="/insights">All Insights</EditorialLegendLink>
              </div>
              <StaggerGroup staggerDelay={0.1} className="mt-6 space-y-4">
                {articles.map((item, index) => {
                  const a = (item as unknown) as {
                    slug: string;
                    title: string;
                    summary?: string;
                    authorName?: string;
                    readingTimeMinutes?: number;
                  };
                  return (
                    <StaggerItem key={a.slug}>
                      <Link
                        href={`/insights/${a.slug}`}
                        className="glass-card group block rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne sm:p-7"
                      >
                        <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em]">
                          <span className="text-gold">
                            {String(index + 1).padStart(2, '0')} / Essay
                          </span>
                          <span className="text-ivory/45">
                            {a.readingTimeMinutes || 5} min read
                          </span>
                        </div>
                        <h3 className="mt-3 font-display text-2xl leading-snug tracking-[-0.015em] text-ivory transition-colors group-hover:text-champagne sm:text-3xl">
                          {a.title}
                        </h3>
                        {a.summary && (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                            {a.summary}
                          </p>
                        )}
                        <div className="mt-4 flex items-center justify-between gap-3 border-t border-gold/10 pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/45">
                          <span>{a.authorName || 'ZERO & ONE Editorial'}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-gold transition-transform duration-300 group-hover:translate-x-1 group-hover:text-champagne" />
                        </div>
                      </Link>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>

            {/* Corporate Newsroom */}
            <div>
              <div className="flex items-end justify-between gap-4 border-b border-gold/20 pb-5">
                <div>
                  <div className="kicker-line">Newsroom</div>
                  <h2 className="mt-3 font-display text-3xl leading-[1.08] tracking-[-0.02em] text-ivory sm:text-4xl">
                    Institutional Announcements
                  </h2>
                </div>
                <EditorialLegendLink href="/newsroom">All News</EditorialLegendLink>
              </div>
              <StaggerGroup staggerDelay={0.1} className="mt-6 space-y-4">
                {newsItems.map((item) => {
                  const n = (item as unknown) as {
                    slug: string;
                    title: string;
                    summary?: string;
                    announcementType?: string;
                    publishedDate?: string;
                  };
                  return (
                    <StaggerItem key={n.slug}>
                      <Link
                        href={`/newsroom/${n.slug}`}
                        className="glass-card group block rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne sm:p-7"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                          <span className="inline-flex items-center gap-2 text-teal">
                            <Newspaper className="h-3.5 w-3.5" />
                            {n.announcementType?.replace(/_/g, ' ')}
                          </span>
                          {n.publishedDate && (
                            <span className="text-ivory/45">
                              {new Date(n.publishedDate).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-3 font-display text-2xl leading-snug tracking-[-0.015em] text-ivory transition-colors group-hover:text-champagne sm:text-3xl">
                          {n.title}
                        </h3>
                        {n.summary && (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                            {n.summary}
                          </p>
                        )}
                        <div className="mt-4 flex items-center justify-between border-t border-gold/10 pt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/45">
                          <span>Corporate Dispatch</span>
                          <ArrowRight className="h-3.5 w-3.5 text-gold transition-transform duration-300 group-hover:translate-x-1 group-hover:text-champagne" />
                        </div>
                      </Link>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 8 — CORPORATE CLOSING STATEMENT
      ==================================================================== */}
      <section className="relative overflow-hidden py-20 sm:py-24">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
        >
          <img
            src="/images/global-horizon.jpg"
            alt=""
            width={1376}
            height={768}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-bottom"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/75 to-midnight" />
        </div>
        <CosmicGeometry
          variant="architecture"
          className="pointer-events-none absolute -left-16 bottom-0 hidden h-[420px] w-[520px] opacity-[0.4] lg:block"
        />

        <FadeReveal className="relative mx-auto max-w-4xl px-4 text-center sm:px-8">
          <div className="mb-4 flex justify-center">
            <InfinityLightTrail size="sm" />
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">
            {settings.slogan}
          </div>
          <div aria-hidden="true" className="mx-auto mt-5 h-px w-16 bg-gold/40" />
          <h2 className="mt-6 font-display text-4xl leading-[1.05] tracking-[-0.025em] text-ivory sm:text-6xl">
            {settings.closingHeadline}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted">
            ZERO & ONE develops software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/about"
              className="inline-flex items-center gap-2.5 rounded-full bg-gold px-8 py-3.5 text-sm font-medium text-midnight transition-colors hover:bg-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
            >
              <span>Discover ZERO &amp; ONE</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-gold/45 px-7 py-3.5 text-sm font-medium text-ivory transition-colors hover:border-champagne hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <span>Institutional Enquiries</span>
            </Link>
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-7 py-3.5 text-sm font-medium text-champagne transition-colors hover:border-champagne hover:bg-gold/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <span>Support Our Mission</span>
            </Link>
          </div>
          <div className="mx-auto mt-12 flex max-w-2xl flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-gold/15 pt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/40">
            <span>ZERO &amp; ONE</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/25 sm:block" />
            <span>Independent Multi-Product Technology Company</span>
          </div>
        </FadeReveal>
      </section>
    </div>
  );
}
