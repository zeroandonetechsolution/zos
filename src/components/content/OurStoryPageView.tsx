import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { AboutSectionNav } from './AboutSectionNav';
import type { CorporatePageData } from './CorporatePageView';
import { MarkdownProse } from './MarkdownProse';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialSectionHeader,
} from './Editorial';
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';

/**
 * Our Story uses the same compact editorial hero and full-width rectangular
 * rows as the other institutional pages. Copy is still drawn from the
 * published page fields; no history is authored here.
 */

const PRODUCT_DOMAINS = [
  { label: 'Software Products', href: '/technology/software' },
  { label: 'Artificial Intelligence', href: '/technology/artificial-intelligence' },
  { label: 'Large Language Models', href: '/technology/large-language-models' },
  { label: 'Intelligent Automation', href: '/technology/automation' },
  { label: 'FinTech & Decision Intelligence', href: '/technology/fintech' },
  { label: 'Research & Development', href: '/technology/research-and-development' },
  { label: 'Technology Platforms', href: '/technology/technology-platforms' },
  { label: 'Technology Education & Academic Collaboration', href: '/technology/technology-education' },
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
 * can be distributed across the story rows without editing or extending it.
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

interface StoryRow {
  label: string;
  title: string;
  content: string;
  domains?: boolean;
}

export function OurStoryPageView({ page }: { page: CorporatePageData }) {
  const headline = page.heroHeadline || 'Every Meaningful Creation Begins Somewhere. Ours Begins at ZERO.';
  const subheadline =
    page.heroSubheadline ||
    'How an independent conviction in first-principles engineering shaped ZERO & ONE.';
  const sentences = narrativeSentences(page.bodyMarkdown);
  const originsCopy = sentences[0];
  const institutionalCopy = sentences[1];
  const philosophyCopy = sentences.slice(2).join(' ');
  const domainIntro =
    'Product development and applied technology research span eight technology domains.';

  const rows: StoryRow[] = [
    {
      label: 'Origins & Ethos',
      title: 'Intellectual Curiosity, Disciplined Engineering.',
      content:
        originsCopy ||
        'Every meaningful system begins at zero—with an unanswered question and the discipline to examine assumptions from the ground up.',
    },
    {
      label: 'Our Story',
      title: 'A Permanent Home for Independent Inquiry.',
      content:
        institutionalCopy ||
        'ZERO & ONE was established as an institutional home for independent technological inquiry and multi-product technology development.',
    },
    {
      label: 'First-Principles Thinking',
      title: 'Precision Engineering, Human Insight.',
      content:
        philosophyCopy ||
        'Rather than chasing short-term trends or superficial hype, our focus remains anchored in creating proprietary systems where precision engineering and human insight converge.',
    },
    {
      label: 'Product & Technology Directions',
      title: 'Eight Domains of Technology & Product Development.',
      content: domainIntro,
      domains: true,
    },
  ];

  return (
    <div className="bg-midnight text-ivory" data-page-identity="origin">
      <EditorialHero
        identity="origin"
        compact
        kicker={page.kicker || 'Origins & Ethos'}
        title={headline}
        deck={subheadline}
        indexLabel="02 / Origins & Ethos"
        atmosphere={{ intensity: 'subtle', geometry: null }}
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-teal">Institutional Record</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>ZERO &amp; ONE</span>
          </div>
        }
      >
        <AboutSectionNav activePath={page.routePath || '/about/our-story'} />
      </EditorialHero>

      <SectionTransition tone="gold" ornament={false} className="my-0 border-0" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="02"
          kicker="Origins & Ethos"
          title="Our Story."
          description={page.excerpt || page.heroSubheadline}
          action={
            <Link
              href="/contact"
              className="editorial-link inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne"
            >
              <span>Institutional Desk</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          {rows.map((row, index) => (
            <StaggerItem key={row.title}>
              <EditorialRow
                index={`${String(index + 1).padStart(2, '0')} / ${String(
                  rows.length,
                ).padStart(2, '0')}`}
                eyebrow={row.label}
                title={row.title}
                titleAs="h2"
                align="start"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                    ZERO &amp; ONE
                  </span>
                }
              >
                <MarkdownProse content={row.content} className="max-w-3xl" />
                {row.domains && (
                  <ul className="mt-6 divide-y divide-gold/10 border-y border-gold/10">
                    {PRODUCT_DOMAINS.map((domain, domainIndex) => (
                      <li key={domain.href}>
                        <Link
                          href={domain.href}
                          className="group/link flex items-center justify-between gap-4 py-3 text-sm text-ivory/80 transition-colors hover:text-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                        >
                          <span className="inline-flex items-center gap-3">
                            <span className="font-mono text-[10px] tracking-[0.16em] text-teal">
                              {String(domainIndex + 1).padStart(2, '0')}
                            </span>
                            <span>{domain.label}</span>
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-gold/70 transition-transform duration-300 group-hover/link:translate-x-1" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </EditorialRow>
            </StaggerItem>
          ))}
        </StaggerGroup>

        <EditorialPageFooter
          note="Corporate information is published with source notes, lifecycle labels, and governance notes where confirmation is pending."
          links={RELATED_SECTIONS}
        />
      </EditorialPageSection>
    </div>
  );
}
