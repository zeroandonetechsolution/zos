import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import {
  getPublishedTechnologies,
  getPublishedTechnologyBySlug,
} from '@/lib/site-content';
import { TechEcosystemIcon } from '@/components/home/TechEcosystemIcon';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { StaggerGroup, StaggerItem } from '@/components/motion/CinematicReveal';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  COMPANY,
  absoluteUrl,
  breadcrumbJsonLd,
  canonicalPath,
  withBrandTitle,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tech = await getPublishedTechnologyBySlug(slug);
  const title = withBrandTitle(tech?.seo?.title || tech?.name || 'Technology');
  const description = tech?.seo?.description || tech?.summary || undefined;
  const canonical = canonicalPath(tech?.seo?.canonicalUrl, `/technology/${slug}`);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website', images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE logo' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/logo-mark.png'] },
    robots: tech?.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function TechnologyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [tech, allTechnologies] = await Promise.all([
    getPublishedTechnologyBySlug(slug),
    getPublishedTechnologies(),
  ]);

  if (!tech) {
    notFound();
  }

  const typed = (tech as unknown) as {
    name: string;
    slug: string;
    shortTagline?: string;
    iconKey?: string;
    summary?: string;
    overviewMarkdown?: string;
    capabilities?: Array<{ title: string; description: string }>;
    researchFocus?: string;
    relatedProducts?: Array<{ slug: string; name: string; category?: string }>;
    seo?: { canonicalUrl?: string };
  };

  const canonical = canonicalPath(typed.seo?.canonicalUrl, `/technology/${typed.slug}`);
  const pageUrl = absoluteUrl(canonical);
  const breadcrumbPath = canonical;

  const activeIndex = allTechnologies.findIndex(
    (item) => ((item as unknown) as { slug: string }).slug === typed.slug,
  );
  const indexLabel = `${String(activeIndex >= 0 ? activeIndex + 1 : 1).padStart(2, '0')} / ${String(
    allTechnologies.length,
  ).padStart(2, '0')}`;
  const capabilityCount = typed.capabilities?.length ?? 0;
  const detailRowTotal = capabilityCount + 3;
  const detailRowIndex = (position: number) =>
    `${String(position).padStart(2, '0')} / ${String(detailRowTotal).padStart(2, '0')}`;

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${pageUrl}#webpage`, url: pageUrl, name: typed.name, description: typed.summary || undefined, isPartOf: { '@id': `${COMPANY.siteUrl}/#website` }, about: { '@id': `${COMPANY.siteUrl}/#organization` } },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Technology', path: '/technology' }, { name: typed.name, path: breadcrumbPath }]),
  ];

  return (
    <div className="bg-midnight text-ivory" data-page-identity="intelligence">
      <JsonLd data={jsonLd} />

      <EditorialHero
        identity="intelligence"
        compact
        backLink={{ href: '/technology', label: 'Back to Ecosystem' }}
        kicker={
          <span className="inline-flex items-center gap-2 text-teal">
            <TechEcosystemIcon iconKey={typed.iconKey} className="h-4 w-4 text-gold" />
            {typed.shortTagline || 'Technology Domain'}
          </span>
        }
        title={typed.name}
        deck={typed.summary}
        indexLabel={indexLabel}
        backdropImage="/images/ecosystem-infinity.jpg"
        backdropOpacity={0.16}
        atmosphere={{ intensity: 'subtle', geometry: null }}
        meta={
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
            <span className="text-gold">Technology Domain</span>
            <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
            <span>ZERO &amp; ONE</span>
          </div>
        }
      />

      <SectionTransition tone="teal" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Domain Overview"
          title="Architecture & Mandate."
          description={typed.shortTagline}
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          <StaggerItem>
            <EditorialRow
              index={detailRowIndex(1)}
              eyebrow="Domain Overview"
              title="Engineering Discipline."
              titleAs="h2"
              align="start"
              aside={
                typed.researchFocus ? (
                  <div className="max-w-xs">
                    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">
                      Active Research Focus
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ivory/75">
                      {typed.researchFocus}
                    </p>
                  </div>
                ) : undefined
              }
            >
              <MarkdownProse
                content={typed.overviewMarkdown}
                className="editorial-lede max-w-3xl"
              />
            </EditorialRow>
          </StaggerItem>

          {typed.capabilities && typed.capabilities.length > 0 && (
            <StaggerItem>
              <EditorialSectionHeader
                index="02"
                kicker="Capabilities"
                title="Core Engineering Capabilities."
                description="The applied engineering capabilities that define this technology domain."
                className="mt-10"
              />
            </StaggerItem>
          )}

          {typed.capabilities?.map((cap, idx) => (
            <StaggerItem key={cap.title}>
              <EditorialRow
                index={detailRowIndex(idx + 2)}
                eyebrow="Capability"
                title={cap.title}
                titleAs="h2"
                description={cap.description}
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-champagne">
                    Capability
                  </span>
                }
              />
            </StaggerItem>
          ))}

          <StaggerItem>
            <EditorialRow
              index={detailRowIndex(capabilityCount + 2)}
              eyebrow="Technology Domains"
              title="Continue Through the Ecosystem."
              titleAs="h2"
              align="start"
              aside={
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                  {String(allTechnologies.length).padStart(2, '0')} Domains
                </span>
              }
            >
              <ul className="divide-y divide-gold/10">
                {allTechnologies.map((item) => {
                  const t = (item as unknown) as { slug: string; name: string };
                  const active = t.slug === typed.slug;
                  return (
                    <li key={t.slug}>
                      <Link
                        href={`/technology/${t.slug}`}
                        aria-current={active ? 'page' : undefined}
                        className={`flex items-center justify-between gap-4 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne ${
                          active
                            ? 'text-champagne'
                            : 'text-ivory/75 hover:text-champagne'
                        }`}
                      >
                        <span>{t.name}</span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
                          {active ? 'Current' : 'Inspect'}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </EditorialRow>
          </StaggerItem>

          <StaggerItem>
            <EditorialRow
              index={detailRowIndex(capabilityCount + 3)}
              eyebrow="Institutional Desk"
              title="Discuss Technology & Product Enquiries."
              titleAs="h2"
              description="Contact ZERO & ONE with questions about its technology domains, product directions, or research notes."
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
        </StaggerGroup>

        <EditorialPageFooter
          note="Technology domain information is published as part of the ZERO & ONE institutional record."
          links={[
            { label: 'All Technology', href: '/technology' },
            { label: 'Research', href: '/research' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </EditorialPageSection>
    </div>
  );
}
