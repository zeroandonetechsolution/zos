import Link from 'next/link';
import { ArrowRight, FileText } from 'lucide-react';
import { MarkdownProse } from './MarkdownProse';
import { AboutSectionNav } from './AboutSectionNav';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialSectionHeader,
} from './Editorial';
import { BrandLogo } from '@/components/brand/BrandLogo';
import {
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/CinematicReveal';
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

const ABOUT_FOOTER_LINKS = [
  { label: 'Leadership', href: '/about/leadership' },
  { label: 'Company Profile', href: '/about/company-profile' },
  { label: 'Technology', href: '/technology' },
  { label: 'Contact', href: '/contact' },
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

function parseNumberedValues(markdown?: string | null) {
  if (!markdown) return null;
  const lines = markdown
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length === 0) return null;

  const rows: Array<{ title: string; description: string }> = [];
  for (const line of lines) {
    const match = line.match(/^\d+\.\s+\*\*(.+?)\*\*\s*(?:—|-)\s*(.+)$/);
    if (!match) return null;
    rows.push({ title: match[1], description: match[2] });
  }
  return rows;
}

function parseMarkdownSections(markdown?: string | null) {
  if (!markdown?.trim()) return [];

  const sections: Array<{ title: string | null; content: string }> = [];
  let current: { title: string | null; lines: string[] } = {
    title: null,
    lines: [],
  };

  for (const line of markdown.split('\n')) {
    const heading = line.match(/^##\s+(.+)$/);
    if (heading) {
      if (current.title !== null || current.lines.join('\n').trim()) {
        sections.push({
          title: current.title,
          content: current.lines.join('\n').trim(),
        });
      }
      current = { title: heading[1].trim(), lines: [] };
    } else {
      current.lines.push(line);
    }
  }

  if (current.title !== null || current.lines.join('\n').trim()) {
    sections.push({
      title: current.title,
      content: current.lines.join('\n').trim(),
    });
  }

  return sections.filter((section) => section.title || section.content);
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
  const legalRoute = page.title.includes('Terms')
    ? '/terms-and-conditions'
    : page.title.includes('Cookie')
      ? '/cookie-policy'
      : '/privacy-policy';
  const routePath = page.routePath || (isLegal ? legalRoute : '/about');
  const editorial = ROUTE_EDITORIAL[routePath];
  const headline = page.heroHeadline || page.title;
  const kicker = page.kicker || (isLegal ? 'LEGAL & COMPLIANCE' : 'ZERO & ONE');
  const definitionRows = !isLegal ? parseDefinitionRows(page.bodyMarkdown) : null;
  const valueRows =
    !isLegal && !definitionRows ? parseNumberedValues(page.bodyMarkdown) : null;
  const sections =
    !isLegal && !definitionRows && !valueRows
      ? parseMarkdownSections(page.bodyMarkdown || page.excerpt)
      : [];
  const sectionIndex = editorial?.index || (isLegal ? '05' : '01');

  const footerLinks = isLegal
    ? LEGAL_DOCUMENTS
    : ABOUT_FOOTER_LINKS;

  return (
    <div className="bg-midnight text-ivory" data-page-identity={identity}>
      <EditorialHero
        identity={identity}
        compact
        kicker={kicker}
        title={headline}
        deck={page.heroSubheadline}
        indexLabel={
          isLegal
            ? 'Official Corporate Document'
            : editorial
              ? `${editorial.index} / ${editorial.sectionLabel}`
              : undefined
        }
        backdropImage={backdropImage}
        backdropOpacity={0.16}
        atmosphere={{ intensity: 'subtle', geometry: null }}
        meta={
          isLegal ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em] text-ivory/45">
              <span className="inline-flex items-center gap-2 text-gold/80">
                <FileText className="h-3.5 w-3.5" />
                ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED
              </span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-gold/25 sm:block" />
              <span>Legal &amp; Compliance</span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
              <span className="text-teal">Institutional Record</span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
              <span>ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED</span>
            </div>
          )
        }
      >
        {showAboutNav && <AboutSectionNav activePath={page.routePath} />}
      </EditorialHero>

      <SectionTransition tone="gold" ornament={false} className="my-0 border-0" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index={sectionIndex}
          kicker={isLegal ? 'Legal Record' : editorial?.sectionLabel || 'Institutional Record'}
          title={isLegal ? 'Official Legal Record.' : page.title.endsWith('.') ? page.title : `${page.title}.`}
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
          {showStackedLogo && (
            <StaggerItem>
              <EditorialRow
                index="—"
                eyebrow="Brand Identity"
                title="Build From Zero, Powered By Innovation."
                titleAs="h2"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                    Official Wordmark
                  </span>
                }
              >
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                  <BrandLogo variant="stacked" href="" />
                  <p className="max-w-md text-sm leading-relaxed text-muted">
                    The official identity of ZERO &amp; ONE TECH SOLUTION PRIVATE LIMITED.
                  </p>
                </div>
              </EditorialRow>
            </StaggerItem>
          )}

          {definitionRows ? (
            <StaggerItem>
              <EditorialRow
                index={`${sectionIndex}.01`}
                eyebrow="Corporate Record"
                title="Official Corporate Identity."
                titleAs="h2"
                align="start"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                    {definitionRows.length} Registered Fields
                  </span>
                }
              >
                <dl className="divide-y divide-gold/10">
                  {definitionRows.map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-12 sm:gap-6"
                    >
                      <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold/85 sm:col-span-3 sm:pt-1">
                        {row.label}
                      </dt>
                      <dd className="text-[0.975rem] leading-relaxed text-ivory/85 sm:col-span-9">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </EditorialRow>
            </StaggerItem>
          ) : valueRows ? (
            valueRows.map((row, index) => (
              <StaggerItem key={row.title}>
                <EditorialRow
                  index={`${String(index + 1).padStart(2, '0')} / ${String(valueRows.length).padStart(2, '0')}`}
                  eyebrow="Institutional Principle"
                  title={row.title}
                  titleAs="h2"
                  description={row.description}
                  aside={
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-champagne">
                      Principle
                    </span>
                  }
                />
              </StaggerItem>
            ))
          ) : (
            (sections.length > 0
              ? sections
              : [
                  {
                    title:
                      routePath === '/about'
                        ? 'Institutional Overview.'
                        : page.title,
                    content: page.bodyMarkdown || page.excerpt || '',
                  },
                ]
            ).map((section, index) => (
              <StaggerItem key={`${section.title || 'section'}-${index}`}>
                <EditorialRow
                  index={`${String(index + 1).padStart(2, '0')} / ${String(
                    Math.max(sections.length, 1),
                  ).padStart(2, '0')}`}
                  eyebrow={section.title ? 'Institutional Section' : 'Overview'}
                  title={
                    section.title ||
                    (routePath === '/about'
                      ? 'Institutional Overview.'
                      : page.title)
                  }
                  titleAs="h2"
                  align="start"
                  aside={
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                      ZERO &amp; ONE
                    </span>
                  }
                >
                  <MarkdownProse
                    content={section.content}
                    className="editorial-lede max-w-3xl"
                  />
                </EditorialRow>
              </StaggerItem>
            ))
          )}

          {page.highlights && page.highlights.length > 0 && (
            <StaggerItem>
              <EditorialRow
                index={`${sectionIndex}.02`}
                eyebrow="Institutional Pillars"
                title="Enduring Commitments."
                titleAs="h2"
                align="start"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                    {page.highlights.length} Pillars
                  </span>
                }
              >
                <div className="divide-y divide-gold/10">
                  {page.highlights.map((item, idx) => (
                    <div key={item.label} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.18em]">
                        <span className="text-teal">{item.label}</span>
                        <span className="text-ivory/30">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-2xl font-normal text-ivory">
                        {item.title}
                      </h3>
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </EditorialRow>
            </StaggerItem>
          )}

          {isLegal && (
            <StaggerItem>
              <EditorialRow
                index={`${sectionIndex}.02`}
                eyebrow="Formal Enquiries"
                title="Contact the Institutional Desk."
                titleAs="h2"
                description="Questions regarding privacy, data handling, or platform terms may be directed to the ZERO & ONE institutional desk."
                aside={
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                  >
                    <span>Contact</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                }
              />
            </StaggerItem>
          )}

          {isLegal && (
            <StaggerItem>
              <EditorialRow
                index={`${sectionIndex}.03`}
                eyebrow="Document Registry"
                title="Corporate Legal Records."
                titleAs="h2"
                align="start"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                    {LEGAL_DOCUMENTS.length} Documents
                  </span>
                }
              >
                <ul className="divide-y divide-gold/10">
                  {LEGAL_DOCUMENTS.map((doc) => {
                    const active = routePath === doc.href;
                    return (
                      <li key={doc.href}>
                        <Link
                          href={doc.href}
                          aria-current={active ? 'page' : undefined}
                          className={`flex items-center justify-between gap-4 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne ${
                            active
                              ? 'text-champagne'
                              : 'text-ivory/75 hover:text-champagne'
                          }`}
                        >
                          <span>{doc.label}</span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                            {active ? 'Current' : 'Open'}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </EditorialRow>
            </StaggerItem>
          )}
        </StaggerGroup>

        <EditorialPageFooter
          note={
            isLegal
              ? 'Official legal and compliance documentation for ZERO & ONE TECH SOLUTION PRIVATE LIMITED.'
              : 'Only verified, officially authorized corporate information is published on this site.'
          }
          links={footerLinks}
        />
      </EditorialPageSection>
    </div>
  );
}
