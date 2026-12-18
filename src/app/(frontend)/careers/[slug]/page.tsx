import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, MapPin, Briefcase } from 'lucide-react';
import { getPublishedCareerBySlug } from '@/lib/site-content';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import {
  EditorialHero,
  EditorialPageFooter,
  EditorialPageSection,
  EditorialRow,
  EditorialSectionHeader,
} from '@/components/content/Editorial';
import { StaggerGroup, StaggerItem } from '@/components/motion/CinematicReveal';
import { IlluminatedPath } from '@/components/brand/IlluminatedPath';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  breadcrumbJsonLd,
  canonicalPath,
  jobPostingJsonLd,
  withBrandTitle,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const career = await getPublishedCareerBySlug(slug);
  const title = withBrandTitle(career?.seo?.title || career?.title || 'Career Opportunity');
  const description = career?.seo?.description || career?.summary || undefined;
  const canonical = canonicalPath(career?.seo?.canonicalUrl, `/careers/${slug}`);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE logo' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/logo-mark.png'] },
    robots: career?.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function CareerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const career = await getPublishedCareerBySlug(slug);

  if (!career) notFound();

  const c = (career as unknown) as {
    slug: string;
    title: string;
    department: string;
    location: string;
    employmentType: string;
    summary: string;
    responsibilitiesMarkdown?: string;
    requirementsMarkdown?: string;
    publishedAt?: string;
    updatedAt?: string;
    seo?: { canonicalUrl?: string };
  };

  const employmentLabel = c.employmentType.replace(/_/g, ' ');
  const canonical = canonicalPath(c.seo?.canonicalUrl, `/careers/${slug}`);
  const breadcrumbPath = canonical;

  const jsonLd = [
    jobPostingJsonLd({
      title: c.title,
      description: c.summary,
      urlPath: canonical,
      employmentType: c.employmentType,
      datePosted: c.publishedAt,
      dateModified: c.updatedAt,
      location: c.location,
    }),
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }, { name: c.title, path: breadcrumbPath }]),
  ];

  return (
    <article className="bg-midnight text-ivory" data-page-identity="possibilities">
      <JsonLd data={jsonLd} />

      <EditorialHero
        identity="possibilities"
        compact
        backLink={{ href: '/careers', label: 'Back to Careers' }}
        kicker={
          <span className="inline-flex items-center gap-2 text-gold">
            <Briefcase className="h-3.5 w-3.5" />
            {c.department}
          </span>
        }
        title={c.title}
        deck={c.summary}
        indexLabel="Open Position"
        atmosphere={{ intensity: 'subtle', geometry: null }}
        decor={
          <IlluminatedPath className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[130px] w-full opacity-50 lg:block" />
        }
        meta={
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.18em]">
            <span className="inline-flex items-center gap-1.5 text-ivory/65">
              <MapPin className="h-3.5 w-3.5 text-gold" />
              {c.location}
            </span>
            <span className="rounded-full border border-teal/40 px-2.5 py-0.5 text-teal">
              {employmentLabel}
            </span>
          </div>
        }
      />

      <SectionTransition tone="gold" />

      <EditorialPageSection>
        <EditorialSectionHeader
          index="01"
          kicker="Role Scope"
          title="Role Specification."
          description={c.summary}
        />

        <StaggerGroup staggerDelay={0.06} className="mt-10 space-y-5">
          {c.responsibilitiesMarkdown && (
            <StaggerItem>
              <EditorialRow
                index="01 / 04"
                eyebrow="Role Scope"
                title="Responsibilities."
                titleAs="h2"
                align="start"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                    ZERO &amp; ONE
                  </span>
                }
              >
                <MarkdownProse content={c.responsibilitiesMarkdown} />
              </EditorialRow>
            </StaggerItem>
          )}

          {c.requirementsMarkdown && (
            <StaggerItem>
              <EditorialRow
                index="02 / 04"
                eyebrow="Candidate Profile"
                title="Requirements."
                titleAs="h2"
                align="start"
                aside={
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-teal">
                    Candidate Profile
                  </span>
                }
              >
                <MarkdownProse content={c.requirementsMarkdown} />
              </EditorialRow>
            </StaggerItem>
          )}

          <StaggerItem>
            <EditorialRow
              index="03 / 04"
              eyebrow="Role Summary"
              title="Position Details."
              titleAs="h2"
              align="start"
              aside={
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold/80">
                  ZERO &amp; ONE
                </span>
              }
            >
              <dl className="divide-y divide-gold/10">
                <div className="grid grid-cols-1 gap-2 py-4 first:pt-0 sm:grid-cols-12 sm:gap-6">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40 sm:col-span-3">
                    Department
                  </dt>
                  <dd className="text-ivory/85 sm:col-span-9">{c.department}</dd>
                </div>
                <div className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:gap-6">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40 sm:col-span-3">
                    Location
                  </dt>
                  <dd className="text-ivory/85 sm:col-span-9">{c.location}</dd>
                </div>
                <div className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:gap-6">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ivory/40 sm:col-span-3">
                    Employment Type
                  </dt>
                  <dd className="capitalize text-ivory/85 sm:col-span-9">{employmentLabel}</dd>
                </div>
              </dl>
            </EditorialRow>
          </StaggerItem>

          <StaggerItem>
            <EditorialRow
              index="04 / 04"
              eyebrow="Application"
              title="Apply for This Position."
              titleAs="h2"
              description="To apply, send your CV and a brief architectural statement to our careers team. We respond to every serious application within our review cycle."
              aside={
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-midnight transition-colors hover:bg-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
                >
                  <span>Submit Application</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              }
            />
          </StaggerItem>
        </StaggerGroup>

        <EditorialPageFooter
          note="ZERO & ONE TECH SOLUTION PRIVATE LIMITED · Product-Based Technology Company."
          links={[
            { label: 'All Open Roles', href: '/careers' },
            { label: 'Leadership', href: '/about/leadership' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </EditorialPageSection>
    </article>
  );
}
