import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MapPin, Briefcase } from 'lucide-react';
import { getPublishedCareerBySlug } from '@/lib/site-content';
import { MarkdownProse } from '@/components/content/MarkdownProse';
import { PageAtmosphere } from '@/components/atmosphere/PageAtmosphere';
import { IlluminatedPath } from '@/components/brand/IlluminatedPath';
import { SectionTransition } from '@/components/atmosphere/SectionTransition';
import { JsonLd } from '@/components/seo/JsonLd';
import { COMPANY, breadcrumbJsonLd, absoluteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const career = await getPublishedCareerBySlug(slug);
  const title = career?.seo?.title || career?.title || 'Career Opportunity';
  const description = career?.seo?.description || career?.summary || undefined;
  const canonical = career?.seo?.canonicalUrl || `/careers/${slug}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website', images: [{ url: '/brand/logo-mark.png', alt: `${title} | ZERO & ONE` }] },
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
    title: string;
    department: string;
    location: string;
    employmentType: string;
    summary: string;
    responsibilitiesMarkdown?: string;
    requirementsMarkdown?: string;
  };

  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'JobPosting', title: c.title, description: c.summary, hiringOrganization: { '@id': `${COMPANY.siteUrl}/#organization`, name: COMPANY.legalName, sameAs: COMPANY.siteUrl }, employmentType: c.employmentType?.toUpperCase().replace(/[^A-Z_]/g,'_') || undefined, jobLocation: c.location ? { '@type': 'Place', address: c.location } : undefined, url: absoluteUrl(`/careers/${slug}`) },
    breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Careers', path: '/careers' }, { name: c.title, path: `/careers/${slug}` }]),
  ];
  return (
    <article className="bg-midnight text-ivory" data-page-identity="possibilities">
      <JsonLd data={jsonLd} />
      <section className="relative overflow-hidden border-b border-gold/25 bg-navy/40 py-20">
        <PageAtmosphere identity="possibilities" intensity="subtle" geometry={null} />
        <IlluminatedPath className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[130px] w-full opacity-50 lg:block" />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-8">
          <Link
            href="/careers"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-gold hover:text-champagne"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Careers</span>
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider">
            <span className="inline-flex items-center gap-1.5 text-gold">
              <Briefcase className="h-3.5 w-3.5" />
              {c.department}
            </span>
            <span className="inline-flex items-center gap-1.5 text-muted">
              <MapPin className="h-3.5 w-3.5" />
              {c.location}
            </span>
            <span className="rounded-full border border-teal/40 px-2.5 py-0.5 text-teal">
              {c.employmentType.replace(/_/g, ' ')}
            </span>
          </div>

          <h1 className="mt-4 font-display text-4xl sm:text-5xl text-ivory">{c.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-ivory/80">{c.summary}</p>
        </div>
      </section>

      <SectionTransition tone="gold" />

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-8 space-y-10">
        {c.responsibilitiesMarkdown && (
          <div>
            <h2 className="font-heading text-2xl text-champagne">Responsibilities</h2>
            <div className="mt-4">
              <MarkdownProse content={c.responsibilitiesMarkdown} />
            </div>
          </div>
        )}
        {c.requirementsMarkdown && (
          <div>
            <h2 className="font-heading text-2xl text-champagne">Requirements</h2>
            <div className="mt-4">
              <MarkdownProse content={c.requirementsMarkdown} />
            </div>
          </div>
        )}

        <div className="glass-panel rounded-lg p-8">
          <h2 className="font-heading text-xl text-ivory">Apply for This Position</h2>
          <p className="mt-3 text-sm text-muted">
            To apply, send your CV and a brief architectural statement to our careers team. We respond to every serious application within our review cycle.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-2.5 text-sm font-medium text-midnight hover:bg-champagne"
          >
            Submit Application
            <ArrowLeft className="h-4 w-4 rotate-180" />
          </Link>
        </div>
      </section>
    </article>
  );
}
