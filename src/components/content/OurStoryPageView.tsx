import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { AboutSectionNav } from './AboutSectionNav';
import type { CorporatePageData } from './CorporatePageView';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import {
  FadeReveal,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { InteractiveCard } from '@/components/motion/InteractiveCard';

/**
 * Our Story uses the same rectangular panel architecture as the Leadership
 * page: a thin-framed media plate beside a dense editorial column, mono
 * eyebrows, a serif heading, a hairline rule and a quiet institutional footer.
 * Copy is drawn from the published page fields; no history is authored here.
 */

const PANEL_ACCENTS = [
  {
    border: 'rgba(229,196,122,0.26)',
    glow: 'rgba(198,161,91,0.17)',
  },
  {
    border: 'rgba(0,166,166,0.24)',
    glow: 'rgba(0,166,166,0.14)',
  },
  {
    border: 'rgba(229,196,122,0.22)',
    glow: 'rgba(198,161,91,0.14)',
  },
  {
    border: 'rgba(0,166,166,0.22)',
    glow: 'rgba(0,166,166,0.13)',
  },
] as const;

const PRODUCT_DOMAINS = [
  { label: 'Software Products', href: '/technology/software' },
  { label: 'Artificial Intelligence', href: '/technology/artificial-intelligence' },
  { label: 'Large Language Models', href: '/technology/large-language-models' },
  { label: 'Intelligent Automation', href: '/technology/automation' },
] as const;

const RELATED_SECTIONS = [
  { label: 'Vision & Mission', href: '/about/vision-and-mission' },
  { label: 'Core Values', href: '/about/values' },
  { label: 'Leadership', href: '/about/leadership' },
  { label: 'Company Profile', href: '/about/company-profile' },
  { label: 'Products', href: '/products' },
  { label: 'Contact', href: '/contact' },
] as const;

/**
 * Split the published narrative into sentences so the existing approved copy
 * can be distributed across thematic panels without editing or extending it.
 */
function narrativeSentences(markdown?: string | null): string[] {
  if (!markdown) return [];

  return markdown
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .flatMap((paragraph) => {
      const matches = paragraph.match(/[^.!?]+[.!?]+(?:\s|$)/g);
      return matches ? matches.map((sentence) => sentence.trim()) : [paragraph];
    });
}

function StoryPanel({
  index,
  total,
  label,
  title,
  mediaLabel,
  image,
  imageAlt,
  imageClassName = 'object-cover object-center',
  minHeightClassName = 'md:min-h-[400px] lg:min-h-[440px]',
  footerNote,
  accent,
  priority = false,
  children,
}: {
  index: number;
  total: number;
  label: string;
  title: string;
  mediaLabel: string;
  image: string;
  imageAlt: string;
  imageClassName?: string;
  minHeightClassName?: string;
  footerNote: string;
  accent: (typeof PANEL_ACCENTS)[number];
  priority?: boolean;
  children: ReactNode;
}) {
  const headingId = `our-story-panel-${index}`;
  const indexLabel = String(index).padStart(2, '0');
  const totalLabel = String(total).padStart(2, '0');

  return (
    <StaggerItem>
      <InteractiveCard className="group" intensity={3}>
        <article
          aria-labelledby={headingId}
          className="glass-card grid grid-cols-1 overflow-hidden rounded-lg md:grid-cols-12"
          style={{ borderColor: accent.border }}
        >
          <div
            className={`relative aspect-[16/10] overflow-hidden border-b bg-midnight sm:aspect-[16/9] md:col-span-5 md:aspect-auto md:h-full md:border-b-0 md:border-r ${minHeightClassName}`}
            style={{
              borderColor: accent.border,
              backgroundImage: `radial-gradient(ellipse at 32% 18%, ${accent.glow}, transparent 62%)`,
            }}
          >
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority={priority}
              sizes="(min-width: 1024px) 40vw, (min-width: 768px) 42vw, 100vw"
              className={`transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${imageClassName}`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-midnight/90 via-midnight/30 to-transparent"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-5 pb-5 sm:px-6">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ivory/70">
                {mediaLabel}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/80">
                {indexLabel}
              </span>
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">
                  {label}
                </span>
                <span className="inline-flex items-center rounded-full border border-champagne/40 bg-gold/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-champagne">
                  {indexLabel} / {totalLabel}
                </span>
              </div>

              <h2
                id={headingId}
                className="mt-5 text-balance font-display text-3xl leading-[1.05] tracking-[-0.015em] text-ivory sm:text-4xl lg:text-[2.75rem]"
              >
                {title}
              </h2>

              <div aria-hidden="true" className="mt-6 h-px w-14 bg-gold/45" />

              <div className="mt-6 max-w-2xl space-y-4 text-pretty text-[0.95rem] leading-relaxed text-ivory/80 sm:text-base">
                {children}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between gap-4 border-t border-gold/20 pt-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                ZERO &amp; ONE
              </span>
              <span className="text-right font-mono text-[10px] uppercase tracking-[0.2em] text-gold/75">
                {footerNote}
              </span>
            </div>
          </div>
        </article>
      </InteractiveCard>
    </StaggerItem>
  );
}

export function OurStoryPageView({ page }: { page: CorporatePageData }) {
  const headline = page.heroHeadline || 'Question. Explore. Discover.';
  const subheadline =
    page.heroSubheadline ||
    'How an independent conviction in first-principles engineering shaped ZERO & ONE.';
  const sentences = narrativeSentences(page.bodyMarkdown);
  const originsCopy = sentences[0];
  const institutionalCopy = sentences[1];
  const philosophyCopy = sentences.slice(2).join(' ');
  const domainIntro =
    'Product-based technology development spans four technology domains.';

  return (
    <div className="bg-midnight text-ivory" data-page-identity="origin">
      <section className="relative overflow-hidden border-b border-gold/25 bg-gradient-to-b from-navy/60 to-midnight py-10 sm:py-12 lg:py-14">
        <PageAtmosphere identity="origin" intensity="subtle" />
        <div className="relative mx-auto max-w-[1440px] px-4 sm:px-8">
          <FadeReveal>
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
              <div className="lg:col-span-8">
                <div className="kicker-line">{page.kicker || 'Origins & Ethos'}</div>
                <h1 className="mt-4 text-balance font-display text-4xl font-normal leading-[1.02] tracking-[-0.025em] text-ivory sm:text-5xl lg:text-[3.5rem]">
                  {headline}
                </h1>
                <p className="mt-4 max-w-2xl text-balance text-base leading-relaxed text-ivory/80 sm:text-lg">
                  {subheadline}
                </p>
              </div>

              <div className="hidden border-l border-gold/20 pl-6 lg:col-span-4 lg:block">
                <div className="font-mono text-[10px] uppercase tracking-[0.24em] text-gold">
                  Institutional Record
                </div>
                <p className="mt-3 font-display text-2xl leading-snug text-ivory">
                  {page.title}
                </p>
                <div aria-hidden="true" className="editorial-rule my-4" />
                <dl className="space-y-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
                  <div className="flex items-center justify-between gap-6">
                    <dt className="text-ivory/40">Section</dt>
                    <dd className="text-ivory/75">About / 02</dd>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <dt className="text-ivory/40">Entity</dt>
                    <dd className="text-ivory/75">ZERO &amp; ONE</dd>
                  </div>
                  <div className="flex items-center justify-between gap-6">
                    <dt className="text-ivory/40">Focus</dt>
                    <dd className="text-right text-ivory/75">Origins &amp; Ethos</dd>
                  </div>
                </dl>
              </div>
            </div>
          </FadeReveal>

          <AboutSectionNav
            activePath={page.routePath || '/about/our-story'}
            className="mt-7 sm:mt-8"
          />
        </div>
      </section>

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 sm:py-12 lg:py-14">
        <StaggerGroup staggerDelay={0.07} className="space-y-6 sm:space-y-7">
          <StoryPanel
            index={1}
            total={4}
            label="Origins & Ethos"
            title="Intellectual Curiosity, Disciplined Engineering."
            mediaLabel="The Origin"
            image="/images/hero-scene.jpg"
            imageAlt="Masked figure beside classical columns, framed by a teal celestial halo and fine orbital lines."
            imageClassName="object-cover object-[68%_center]"
            minHeightClassName="md:min-h-[460px] lg:min-h-[480px]"
            footerNote="Origins & Ethos"
            accent={PANEL_ACCENTS[0]}
            priority
          >
            {page.excerpt && <p>{page.excerpt}</p>}
            {originsCopy && <p>{originsCopy}</p>}
          </StoryPanel>

          <StoryPanel
            index={2}
            total={4}
            label="Our Story"
            title="A Permanent Home for Independent Inquiry."
            mediaLabel="Institutional Home"
            image="/images/who-we-are-rotunda.jpg"
            imageAlt="Solitary figure in a grand rotunda facing a circular window onto a night city skyline."
            imageClassName="object-cover object-center"
            minHeightClassName="md:min-h-[420px] lg:min-h-[450px]"
            footerNote="Independent Inquiry"
            accent={PANEL_ACCENTS[1]}
          >
            <p>
              {institutionalCopy ||
                'ZERO & ONE TECH SOLUTION PRIVATE LIMITED was established to serve as a permanent home for independent technological inquiry and product-based technology development.'}
            </p>
          </StoryPanel>

          <StoryPanel
            index={3}
            total={4}
            label="First-Principles Thinking"
            title="Precision Engineering, Human Insight."
            mediaLabel="First Principles"
            image="/images/ecosystem-infinity.jpg"
            imageAlt="Interwoven gold and teal light forming an infinity symbol against a dark field."
            imageClassName="object-cover object-center"
            minHeightClassName="md:min-h-[380px] lg:min-h-[410px]"
            footerNote="Engineering Ethos"
            accent={PANEL_ACCENTS[2]}
          >
            <p className="font-display text-xl leading-snug text-ivory/90 sm:text-2xl">
              {philosophyCopy ||
                'Rather than chasing short-term trends or superficial hype, our focus remains anchored in creating proprietary systems where precision engineering and human insight converge.'}
            </p>
          </StoryPanel>

          <StoryPanel
            index={4}
            total={4}
            label="Product-Based Transformation"
            title="Four Domains of Product Development."
            mediaLabel="Product Domains"
            image="/images/global-horizon.jpg"
            imageAlt="Earth's night horizon with faint golden connection lines across continents."
            imageClassName="object-cover object-[50%_78%]"
            minHeightClassName="md:min-h-[420px] lg:min-h-[450px]"
            footerNote="Product Mandate"
            accent={PANEL_ACCENTS[3]}
          >
            <p>{domainIntro}</p>
            <ul className="border-t border-gold/15">
              {PRODUCT_DOMAINS.map((domain, index) => (
                <li key={domain.href} className="border-b border-gold/10 last:border-b-0">
                  <Link
                    href={domain.href}
                    className="group/link flex items-center justify-between gap-4 py-2.5 text-sm text-ivory/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                  >
                    <span className="inline-flex items-center gap-3">
                      <span className="font-mono text-[10px] tracking-[0.16em] text-teal">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{domain.label}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold/70 transition-transform duration-300 group-hover/link:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </StoryPanel>
        </StaggerGroup>

        <div className="mt-10 flex flex-col gap-5 border-t border-gold/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-xs leading-relaxed text-muted">
            Only verified, officially authorized corporate information is published on this
            site.
          </p>
          <nav
            aria-label="Related corporate sections"
            className="flex flex-wrap gap-x-6 gap-y-3 font-mono text-[10px] uppercase tracking-[0.18em]"
          >
            {RELATED_SECTIONS.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="rounded-sm text-gold/85 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
              >
                {section.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </div>
  );
}
