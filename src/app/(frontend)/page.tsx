import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Globe2,
  Infinity as InfinityIcon,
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
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ZERO & ONE | Product-Based Technology Company Building AI Products & LLM Solutions',
  description: COMPANY.defaultDescription,
  alternates: { canonical: '/' },
  openGraph: {
    title: 'ZERO & ONE | Product-Based Technology Company',
    description: COMPANY.defaultDescription,
    url: '/',
    type: 'website',
    images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE logo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ZERO & ONE | Product-Based Technology Company',
    description: COMPANY.defaultDescription,
    images: ['/brand/logo-mark.png'],
  },
};

const RESEARCH_DOMAINS = [
  { label: 'Artificial Intelligence Research', area: 'ai' },
  { label: 'LLM Research', area: 'llm' },
  { label: 'Software Engineering', area: 'software' },
  { label: 'Intelligent Automation', area: 'automation' },
  { label: 'Decision Intelligence', area: 'decision_intelligence' },
  { label: 'Emerging Technologies', area: 'emerging' },
];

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
    case 'discontinued':
      return 'Discontinued';
    default:
      return 'In Development';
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

  const primaryTechnologies = technologies.filter(
    (t) => (t as { slug?: string }).slug !== 'research-and-development',
  ).slice(0, 5);

  const flagshipProduct =
    products.find((p) => (p as { slug?: string }).slug === 'miracle-lamp') ||
    products[0];

  return (
    <div className="relative bg-midnight text-ivory">
      <JsonLd data={[
        { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${COMPANY.siteUrl}/#webpage-home`, url: COMPANY.siteUrl, name: 'ZERO & ONE | Product-Based Technology Company', description: COMPANY.defaultDescription, isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
        breadcrumbJsonLd([{ name: 'Home', path: '/' }]),
      ]} />
      <ReadingProgressBar />
      {/* ====================================================================
          SECTION 1 — CINEMATIC HERO
      ==================================================================== */}
      <section className="relative min-h-[680px] overflow-hidden border-b border-gold/25">
        <PageAtmosphere identity="universe" />
        <ParallaxBackdrop offset={48} className="absolute inset-0">
          <img
            src="/images/hero-scene.jpg"
            alt="Classical architectural colonnade under geometric orbital night sky"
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

        <div className="relative mx-auto flex min-h-[680px] max-w-[1440px] items-center justify-between px-4 py-20 sm:px-8 lg:py-24">
          <div className="max-w-2xl">
            <FadeReveal delay={0.04} y={16}>
              <div className="mb-6 flex items-center gap-4 sm:gap-5">
                <CinematicLogoReveal size="lg" halo />
                <div className="hidden h-12 w-px bg-gradient-to-b from-transparent via-gold/45 to-transparent sm:block" aria-hidden="true" />
                <div className="hidden sm:block">
                  <p className="font-heading text-sm font-semibold tracking-[0.12em] text-ivory/95">
                    ZERO <span className="text-gold">&amp;</span> ONE
                  </p>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-gold/80 uppercase">
                    Product-Based Technology Company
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
              before="Engineering the intelligence for a better"
              emphasis="tomorrow."
              delay={0.32}
              className="mt-6 font-display text-5xl font-normal leading-[1.03] tracking-tight text-ivory sm:text-6xl lg:text-[4.4rem]"
            />

            <FadeReveal delay={0.4} y={28}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/80 sm:text-lg">
                {settings.heroSupportingText}
              </p>
            </FadeReveal>

            <FadeReveal delay={0.55} y={20}>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <MagneticButton>
                <Link
                  href="/about/vision-and-mission"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-gold px-7 py-3.5 text-sm font-medium text-midnight shadow-[0_0_0_1px_rgba(198,161,91,0.2),0_12px_28px_rgba(198,161,91,0.18)] transition-all duration-300 hover:bg-champagne hover:shadow-[0_0_0_1px_rgba(229,196,122,0.4),0_16px_36px_rgba(198,161,91,0.28)] active:scale-[0.98]"
                >
                  <span>Discover Our Vision</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                </MagneticButton>
                <WatchStoryButton />
              </div>
            </FadeReveal>

            <FadeReveal delay={0.7} y={12}>
              <div className="mt-12 flex items-center gap-4 text-gold/60">
                <InfinityLightTrail size="sm" />
                <span className="font-mono text-[10px] uppercase tracking-[0.24em]">Foundational Intelligence</span>
              </div>
            </FadeReveal>
          </div>

          {/* Right Vertical Architectural Motto (from Attachment 02) */}
          <div
            aria-hidden="true"
            className="hidden xl:flex flex-col items-end justify-end self-end pb-4 text-right font-mono text-[11px] tracking-[0.28em] text-gold/85 uppercase"
          >
            <span>Question.</span>
            <span className="mt-1">Explore.</span>
            <span className="mt-1 text-champagne">Discover.</span>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2 — CORPORATE ECOSYSTEM ("A Convergence of Technology.")
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/60 via-midnight to-navy/50">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 py-12 sm:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left Intro */}
            <FadeReveal className="lg:col-span-3 space-y-4">
              <div className="kicker-line">Our Ecosystem</div>
              <h2 className="font-display text-3xl sm:text-4xl leading-tight text-ivory">
                A Convergence of Technology.
              </h2>
              <p className="text-sm leading-relaxed text-muted">
                From intelligent software to advanced AI, ZERO &amp; ONE builds a unified ecosystem of innovation.
              </p>
              <Link
                href="/technology"
                className="group inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-champagne transition-colors hover:text-ivory"
              >
                <span>Explore Our Technologies</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </FadeReveal>

            {/* Luminous Infinity Visual + Travelling Light Trail */}
            <div className="lg:col-span-3 flex flex-col items-center justify-center gap-3">
              <ImageReveal className="relative w-full max-w-[300px] overflow-hidden rounded-lg border border-gold/15 bg-midnight">
                <img
                  src="/images/ecosystem-infinity.jpg"
                  alt="Electric teal and antique gold luminous infinity convergence"
                  className="h-44 w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-midnight/70 via-transparent to-midnight/70"
                />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <InfinityLightTrail size="md" />
                </div>
              </ImageReveal>
            </div>

            {/* 5 Connected Technology Columns */}
            <div className="lg:col-span-6">
              <StaggerGroup
                staggerDelay={0.06}
                className="grid grid-cols-1 divide-y divide-gold/20 border border-gold/20 bg-midnight/60 sm:grid-cols-5 sm:divide-x sm:divide-y-0"
              >
                {(primaryTechnologies.length > 0
                  ? primaryTechnologies
                  : [
                      { name: 'Software Products', slug: 'software', shortTagline: 'Build. Scale. Transform.', iconKey: 'cpu' },
                      { name: 'Artificial Intelligence', slug: 'artificial-intelligence', shortTagline: 'Think Deeper.', iconKey: 'brain' },
                      { name: 'Large Language Models', slug: 'large-language-models', shortTagline: 'Understand More.', iconKey: 'cube' },
                      { name: 'Intelligent Automation', slug: 'automation', shortTagline: 'Achieve More.', iconKey: 'cog' },
                      { name: 'FinTech & Decision Intelligence', slug: 'fintech', shortTagline: 'Decide Smarter.', iconKey: 'chart' },
                    ]
                ).map((tech) => {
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
                        className="group flex w-full flex-col items-center justify-between p-5 text-center transition-colors hover:bg-navy/80"
                      >
                        <TechEcosystemIcon
                          iconKey={t.iconKey}
                          className="h-7 w-7 text-gold transition-transform duration-300 group-hover:scale-110 group-hover:text-champagne"
                        />
                        <div className="mt-4">
                          <h3 className="font-heading text-sm font-normal leading-snug text-ivory group-hover:text-champagne">
                            {t.name}
                          </h3>
                          <div className="mx-auto my-2.5 h-px w-8 bg-gold/40 transition-all duration-300 group-hover:w-12 group-hover:bg-champagne/70" />
                          <p className="font-mono text-[11px] text-muted">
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
          SECTION 3 — WHO WE ARE ("A Product-Based Technology Company.")
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Architectural Rotunda Visual + Quote */}
          <ImageReveal className="relative min-h-[420px] lg:col-span-5 border-b lg:border-b-0 lg:border-r border-gold/20">
            <img
              src="/images/who-we-are-rotunda.jpg"
              alt="Classical marble rotunda with circular glass oculus overlooking skyline"
              className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-midnight/80 via-midnight/35 to-midnight/75"
            />
            <FadeReveal delay={0.2} y={20} className="absolute bottom-8 left-6 right-6 max-w-sm sm:left-8">
              <blockquote className="border-l-2 border-gold pl-4">
                <p className="font-display italic text-2xl sm:text-3xl leading-snug text-ivory">
                  &ldquo;The more you know, the more you realize what you don&rsquo;t know.&rdquo;
                </p>
                <cite className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-gold not-italic">
                  Institutional Inquiry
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
                className="h-full w-full object-cover object-bottom"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-midnight via-midnight/60 to-transparent" />
            </div>

            <div className="relative px-6 py-12 sm:px-12 lg:py-14">
              <FadeReveal>
                <div className="kicker-line">Who We Are</div>
                <h2 className="mt-4 font-display text-4xl sm:text-5xl text-ivory">
                  A Product-Based Technology Company.
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-ivory/80">
                  We are a technology company with a long-term vision to build, own and deliver innovative products that empower individuals, businesses and industries worldwide.
                </p>
                <div className="mt-6">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 text-sm font-medium text-champagne hover:underline"
                  >
                    <span>About ZERO &amp; ONE</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </FadeReveal>
            </div>

            <StaggerGroup staggerDelay={0.12} className="glass-surface relative grid grid-cols-1 divide-y divide-gold/25 border-t border-gold/25 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <StaggerItem className="p-6 sm:p-8 text-center">
                <div className="font-display text-4xl text-champagne">
                  <AnimatedCounter value={1} padZero />
                </div>
                <div className="mt-1 font-heading text-sm text-ivory">Mission</div>
                <p className="mt-1 text-xs text-muted">To innovate with purpose.</p>
              </StaggerItem>
              <StaggerItem className="p-6 sm:p-8 text-center">
                <div className="flex justify-center text-champagne">
                  <InfinityIcon className="h-9 w-9" strokeWidth={1.35} />
                </div>
                <div className="mt-1 font-heading text-sm text-ivory">Possibilities</div>
                <p className="mt-1 text-xs text-muted">Without limits.</p>
              </StaggerItem>
              <StaggerItem className="p-6 sm:p-8 text-center">
                <div className="flex justify-center text-champagne">
                  <Globe2 className="h-9 w-9" strokeWidth={1.35} />
                </div>
                <div className="mt-1 font-heading text-sm text-ivory">Global</div>
                <p className="mt-1 text-xs text-muted">For a smarter world.</p>
              </StaggerItem>
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 4 — CORPORATE PHILOSOPHY ("Question. Explore. Discover.")
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25 bg-charcoal/40 py-20">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="kicker-line">Corporate Philosophy</div>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl leading-tight text-ivory">
                Question. Explore.{' '}
                <span className="italic text-champagne">Discover.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Intellectual independence is the prerequisite of original engineering. Select any principle below to see how starting from zero guides our platforms.
              </p>
            </div>
            <Link
              href="/about/values"
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-champagne hover:underline"
            >
              <span>Examine Our Values</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <InteractivePhilosophy />
        </div>
      </section>

      {/* ====================================================================
          SECTION 5 — PRODUCTS ("Technology Designed to Make a Difference.")
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-midnight via-navy/45 to-midnight py-20">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="kicker-line">Product Ecosystem</div>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl text-ivory">
                Technology Designed to Make a Difference.
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-champagne hover:border-champagne hover:bg-gold/10"
            >
              <span>All Products</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {flagshipProduct && (
            <FadeReveal>
              <InteractiveCard className="group mt-12">
              <div className="glass-card grid grid-cols-1 overflow-hidden rounded-lg lg:grid-cols-12">
                <div className="relative min-h-[340px] overflow-hidden border-b border-gold/20 bg-midnight lg:col-span-5 lg:border-b-0 lg:border-r">
                  <img
                    src="/images/miracle-lamp-visual.jpg"
                    alt="MIRACLE LAMP sculptural obsidian and gold analytical prism"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-teal/50 bg-midnight/85 px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-teal">
                  <Sparkles className="h-3 w-3" />
                  <span>Flagship Initiative</span>
                </div>
              </div>

              <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                      {(flagshipProduct as { category?: string }).category ||
                        'AI-Powered Decision Intelligence'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/45 bg-gold/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-champagne">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {formatDevStatus(
                        (flagshipProduct as { developmentStatus?: string })
                          .developmentStatus,
                      )}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-4xl sm:text-5xl text-ivory">
                    {(flagshipProduct as { name?: string }).name || 'MIRACLE LAMP'}
                  </h3>

                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-ivory/85">
                    {(flagshipProduct as { introduction?: string }).introduction ||
                      'An intelligent technology platform focused on financial decision intelligence, market analysis and risk management.'}
                  </p>

                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
                    {(flagshipProduct as { vision?: string }).vision}
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-gold/20 pt-6">
                  <span className="font-mono text-xs text-muted">
                    Status governed by institutional release authorization.
                  </span>
                  <Link
                    href={`/products/${(flagshipProduct as { slug?: string }).slug || 'miracle-lamp'}`}
                    className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-medium text-midnight transition-colors hover:bg-champagne"
                  >
                    <span>Explore Architecture</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
              </div>
              </InteractiveCard>
            </FadeReveal>
          )}
        </div>
      </section>

      {/* ====================================================================
          SECTION 6 — RESEARCH & INNOVATION
      ==================================================================== */}
      <section className="relative overflow-hidden border-b border-gold/25 py-20">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="kicker-line">Research &amp; Innovation</div>
              <h2 className="mt-4 font-display text-4xl sm:text-5xl leading-tight text-ivory">
                Beyond What Exists. Into What Is Possible.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Our research groups examine foundational intelligence, language reasoning, autonomous orchestration, and risk geometry before advancing architectures into products.
              </p>

              <div className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {RESEARCH_DOMAINS.map((domain) => (
                  <Link
                    key={domain.area}
                    href={`/research?area=${domain.area}`}
                    className="rounded border border-gold/20 bg-navy/50 px-4 py-3 text-xs font-mono tracking-wide text-ivory/90 transition-colors hover:border-gold hover:text-champagne"
                  >
                    {domain.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                  Published Technical Notes
                </h3>
                <Link
                  href="/research"
                  className="text-xs font-mono text-champagne hover:underline"
                >
                  View All Publications &rarr;
                </Link>
              </div>

              {researchDocs.length === 0 ? (
                <div className="glass-panel rounded-lg p-6 text-sm text-muted">
                  Published research notes appear here once approved for release.
                </div>
              ) : (
                <StaggerGroup staggerDelay={0.1} className="space-y-4">
                  {researchDocs.map((doc) => {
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
                          className="glass-panel group block rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-teal">
                              <FileText className="h-3.5 w-3.5" />
                              {r.researchArea?.replace(/_/g, ' ')}
                            </span>
                            <ArrowRight className="h-4 w-4 text-gold transition-transform duration-300 group-hover:translate-x-1 group-hover:text-champagne" />
                          </div>
                          <h4 className="mt-2 font-heading text-xl text-ivory transition-colors group-hover:text-champagne">
                            {r.title}
                          </h4>
                          {r.abstract && (
                            <p className="mt-2 line-clamp-2 text-sm text-muted">
                              {r.abstract}
                            </p>
                          )}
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
      <section className="relative overflow-hidden border-b border-gold/25 bg-charcoal/30 py-20">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            {/* Editorial Insights */}
            <div>
              <div className="flex items-center justify-between border-b border-gold/25 pb-4">
                <div>
                  <div className="kicker-line">Insights</div>
                  <h2 className="mt-2 font-display text-3xl text-ivory">
                    Engineering Perspectives
                  </h2>
                </div>
                <Link
                  href="/insights"
                  className="group font-mono text-xs uppercase tracking-wider text-champagne transition-colors hover:text-ivory"
                >
                  <span className="inline-flex items-center gap-1">All Insights <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1" /></span>
                </Link>
              </div>
              <StaggerGroup staggerDelay={0.1} className="mt-6 space-y-5">
                {articles.map((item) => {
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
                        className="glass-card group block rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1"
                      >
                        <div className="font-mono text-[11px] uppercase tracking-wider text-gold">
                          {a.authorName || 'ZERO & ONE Editorial'} &middot;{' '}
                          {a.readingTimeMinutes || 5} min read
                        </div>
                        <h3 className="mt-2 font-heading text-lg text-ivory transition-colors group-hover:text-champagne">
                          {a.title}
                        </h3>
                        {a.summary && (
                          <p className="mt-2 line-clamp-2 text-sm text-muted">
                            {a.summary}
                          </p>
                        )}
                      </Link>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            </div>

            {/* Corporate Newsroom */}
            <div>
              <div className="flex items-center justify-between border-b border-gold/25 pb-4">
                <div>
                  <div className="kicker-line">Newsroom</div>
                  <h2 className="mt-2 font-display text-3xl text-ivory">
                    Institutional Announcements
                  </h2>
                </div>
                <Link
                  href="/newsroom"
                  className="font-mono text-xs uppercase tracking-wider text-champagne hover:underline"
                >
                  All News &rarr;
                </Link>
              </div>
              <StaggerGroup staggerDelay={0.1} className="mt-6 space-y-5">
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
                        className="glass-card group block rounded-lg p-6 transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider">
                          <span className="inline-flex items-center gap-2 text-teal">
                            <Newspaper className="h-3.5 w-3.5" />
                            {n.announcementType?.replace(/_/g, ' ')}
                          </span>
                          {n.publishedDate && (
                            <span className="text-muted">
                              {new Date(n.publishedDate).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 font-heading text-lg text-ivory transition-colors group-hover:text-champagne">
                          {n.title}
                        </h3>
                        {n.summary && (
                          <p className="mt-2 line-clamp-2 text-sm text-muted">
                            {n.summary}
                          </p>
                        )}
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
      <section className="relative overflow-hidden py-24">
        <PageAtmosphere identity="universe" intensity="subtle" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
        >
          <img
            src="/images/global-horizon.jpg"
            alt=""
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
          <div className="font-mono text-xs uppercase tracking-[0.26em] text-gold">
            {settings.slogan}
          </div>
          <h2 className="mt-5 font-display text-4xl sm:text-6xl leading-tight text-ivory">
            {settings.closingHeadline}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted">
            Discover how ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED architects independent software, artificial intelligence, and decision intelligence platforms.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/about"
              className="inline-flex items-center gap-2.5 rounded-full bg-gold px-8 py-3.5 text-sm font-medium text-midnight transition-colors hover:bg-champagne"
            >
              <span>Discover ZERO &amp; ONE</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-gold/45 px-7 py-3.5 text-sm font-medium text-ivory transition-colors hover:border-champagne hover:bg-navy"
            >
              <span>Institutional Enquiries</span>
            </Link>
            <Link
              href="/donate"
              className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-7 py-3.5 text-sm font-medium text-champagne transition-colors hover:border-champagne hover:bg-gold/20"
            >
              <span>Support Our Mission</span>
            </Link>
          </div>
        </FadeReveal>
      </section>
    </div>
  );
}
