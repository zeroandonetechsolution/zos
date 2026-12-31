import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedNews } from '@/lib/site-content';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, absoluteUrl, breadcrumbJsonLd, canonicalPath, withBrandTitle } from '@/lib/seo';
import { StaggerGroup, StaggerItem } from '@/components/motion/CinematicReveal';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import {
  EditorialHero,
  EditorialPageSection,
  EditorialRow,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { Newspaper } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const title = withBrandTitle('Company Announcements | ZERO & ONE');
  const description =
    'Company announcements from ZERO & ONE. Only actual announcements are published; no placeholder or speculative news.';
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: '/announcements' },
    openGraph: {
      title,
      description,
      url: canonicalPath('/announcements'),
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/brand/logo-mark.png'],
    },
  };
}

export default async function AnnouncementsPage() {
  const newsItems = await getPublishedNews(20);
  const canonical = canonicalPath('/announcements');
  const pageUrl = absoluteUrl(canonical);
  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            '@id': `${pageUrl}#webpage`,
            url: pageUrl,
            name: 'Company Announcements | ZERO & ONE',
            description:
              'Company announcements from ZERO & ONE. Only actual announcements are published.',
            isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
            about: { '@id': `${COMPANY.siteUrl}/#organization` },
          },
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Insights', path: '/insights' },
            { name: 'Company Announcements', path: canonical },
          ]),
        ]}
      />
      <div className="bg-midnight text-ivory">
        <EditorialHero
          identity="origin"
          compact
          kicker="INSIGHTS / COMPANY ANNOUNCEMENTS"
          title="Company Announcements."
          deck="Only actual announcements are published; no placeholder or speculative news."
          indexLabel="Company Announcements"
          atmosphere={{ intensity: 'subtle', geometry: null }}
          meta={
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ivory/50">
              <span className="text-teal">Institutional Record</span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-gold/30 sm:block" />
              <span>ZERO &amp; ONE</span>
            </div>
          }
        />
        <SectionTransition tone="gold" ornament={false} className="my-0 border-0" />
        <EditorialPageSection>
          <EditorialSectionHeader
            index="01"
            kicker="Company Announcements"
            title="Institutional Announcements."
            description={
              <>
                Company announcements from ZERO & ONE appear here once approved for release. Only actual announcements are published; no placeholder or speculative news.
              </>
            }
          />
          <div className="mt-10">
            {newsItems.length === 0 ? (
              <StaggerGroup className="mt-6 space-y-4">
                <StaggerItem>
                  <EditorialRow
                    index="01 / 01"
                    eyebrow="Company Announcements"
                    title="No Announcements Published."
                    titleAs="h2"
                    align="start"
                    aside={
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                        ZERO &amp; ONE
                      </span>
                    }
                  >
                    <p className="max-w-2xl text-base leading-relaxed text-muted">
                      No company announcements have been approved for release.
                      Announcements will appear here as they are published.
                    </p>
                  </EditorialRow>
                </StaggerItem>
              </StaggerGroup>
            ) : (
              <StaggerGroup staggerDelay={0.08} className="mt-6 space-y-4">
                {newsItems.map((item, index) => {
                  const n = (item as unknown) as {
                    slug: string;
                    title: string;
                    summary?: string;
                    announcementType?: string;
                    publishedDate?: string;
                  };
                  return (
                    <StaggerItem key={n.slug}>
                      <EditorialRow
                        index={
                          `${String(index + 1).padStart(2, '0')} / ${String(
                            newsItems.length,
                          ).padStart(2, '0')}`
                        }
                        eyebrow="Company Announcement"
                        title={n.title}
                        titleAs="h2"
                        align="start"
                        aside={
                          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                            ZERO &amp; ONE
                          </span>
                        }
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.18em] mt-4">
                          <span className="inline-flex items-center gap-2 text-teal">
                            <Newspaper className="h-3.5 w-3.5" />
                            {n.announcementType?.replace(/_/g, ' ')}
                          </span>
                          {n.publishedDate && (
                            <span className="text-ivory/45">
                              {new Date(n.publishedDate).toLocaleDateString(
                                'en-US',
                                {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                },
                              )}
                            </span>
                          )}
                        </div>
                        {n.summary && (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ivory/85">
                            {n.summary}
                          </p>
                        )}
                        <Link
                          href={`/newsroom/${n.slug}`}
                          className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne transition-colors hover:text-ivory"
                        >
                          <span>Read Announcement</span>
                          <span className="h-3.5 w-3.5" />
                        </Link>
                      </EditorialRow>
                    </StaggerItem>
                  );
                })}
              </StaggerGroup>
            )}
          </div>
        </EditorialPageSection>
      </div>
    </>
  );
}
