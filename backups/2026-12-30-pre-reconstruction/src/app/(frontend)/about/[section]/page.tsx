import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CorporatePageView } from '@/components/content/CorporatePageView';
import { LeadershipPageView } from '@/components/content/LeadershipPageView';
import { OurStoryPageView } from '@/components/content/OurStoryPageView';
import { getPublishedPageByPath } from '@/lib/site-content';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  COMPANY,
  absoluteUrl,
  breadcrumbJsonLd,
  canonicalPath,
  leadershipPersonJsonLd,
  withBrandTitle,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

const ABOUT_FALLBACKS: Record<
  string,
  { title: string; kicker: string; heroHeadline: string; heroSubheadline: string; bodyMarkdown: string }
> = {
  'our-story': {
    title: 'Our Story',
    kicker: 'ORIGINS & ETHOS',
    heroHeadline: 'Question. Explore. Discover.',
    heroSubheadline:
      'How an independent conviction in first-principles engineering shaped ZERO & ONE as an independent multi-product technology company.',
    bodyMarkdown:
      'Every meaningful system begins at zero—with an unanswered question and the discipline to examine assumptions from the ground up. Zero & One Tech Solution Pvt., Ltd. was established to build and own technology products across software, applications, AI products, LLM solutions, automation systems, and digital platforms.\n\nRather than chasing short-term trends or superficial hype, our focus is on product development and long-term technology research, with transparent lifecycle labels and a commitment to build from first principles.',
  },
  'vision-and-mission': {
    title: 'Vision & Mission',
    kicker: 'LONG-TERM DIRECTION',
    heroHeadline: 'Engineering the Intelligence for a Better Tomorrow.',
    heroSubheadline:
      'Our vision and mission define how we research, architect, and build multi-product technology.',
    bodyMarkdown:
      '## Corporate Vision\nTo become a respected independent multi-product technology company whose software, artificial intelligence, and decision intelligence products support clearer thinking and stronger organizations.\n\n## Corporate Mission\nTo build from zero—combining disciplined software engineering, applied AI research, and responsible governance to create proprietary products that address real-world challenges.\n\n_These statements describe long-term direction and do not represent verified market position, revenue, or scale._',
  },
  values: {
    title: 'Core Values',
    kicker: 'COMPANY PRINCIPLES',
    heroHeadline: 'A Mindset. A Mission. A Movement.',
    heroSubheadline:
      'Zero. One. Tech. Solution. Mindset. Five principles shaping how we build from zero, power through technology, and turn commitment into meaningful answers.',
    bodyMarkdown:
      '1. **Zero — Build From Zero** — The courage to begin.\n2. **One — Be the One in a Million** — The ambition to be extraordinary.\n3. **Tech — Power Through Technology** — Empowering technology through intelligence & innovation.\n4. **Solution — Solutions for Every Challenge** — Turning technology into meaningful answers.\n5. **Mindset — Do or Die** — Unbreakable commitment to our vision.',
  },
  leadership: {
    title: 'Leadership & Governance',
    kicker: 'STEWARDSHIP',
    heroHeadline: 'Leadership Driving Product Innovation.',
    heroSubheadline:
      'Founder-provided leadership of Zero & One Tech Solution Pvt., Ltd., responsible for product vision, company direction, and technology execution.',
    bodyMarkdown:
      'Zero & One Tech Solution Pvt., Ltd. is led by a founder-provided leadership team responsible for product vision, company direction, and technology execution.\n\n## Jegatheeshwar S\n**Founder & CEO; Chairman of the Board of Directors (founder-provided role)**\n\nLeads ZERO & ONE as Founder & CEO and is identified by the founder as Chairman of the Board of Directors. Directorship status is founder-provided and has not been independently verified against statutory records.\n\n## Angel Rubi\n**President & Managing Director (founder-provided role)**\n\nServes as President & Managing Director of ZERO & ONE, supporting organizational direction and the company’s mission to build technology products.\n\n## Thanunathan\n**Executive Director (founder-provided role)**\n\nServes as Executive Director of ZERO & ONE, contributing to company leadership and product initiatives.\n\n## Mani Bharathi\n**Non-Executive Director & Chief Strategy Officer (founder-provided role)**\n\nServes as Non-Executive Director & Chief Strategy Officer of ZERO & ONE, contributing to strategy and company direction.\n\n## Jai Surya\n**Chief Technology Officer; Proposed Independent Director**\n\nServes as Chief Technology Officer of ZERO & ONE. The Independent Director role is proposed and is not a confirmed legal appointment.\n\n## Sham Prathick\n**Chief Operating Officer; Vice Chairman (founder-provided role)**\n\nServes as Chief Operating Officer and Vice Chairman of ZERO & ONE, contributing to operational leadership and company direction.\n\n---\n\nGovernance note: leadership titles are founder-provided and have not been independently verified against statutory corporate records. Proposed board positions, including Jai Surya’s proposed Independent Director role, are not confirmed legal appointments. Biographies, qualifications, and prior experience are intentionally omitted pending founder confirmation.',
  },
  'company-profile': {
    title: 'Company Profile',
    kicker: 'CORPORATE IDENTITY',
    heroHeadline: 'Zero & One Tech Solution Pvt., Ltd.',
    heroSubheadline:
      'An independent multi-product technology company developing software, applications, AI products, LLM solutions, automation systems, and digital platforms.',
    bodyMarkdown:
      '- **Brand Name:** ZERO & ONE\n- **Legal Entity:** Zero & One Tech Solution Pvt., Ltd.\n- **Official Slogan:** Build From Zero, Powered By Innovation.\n- **Business Identity:** Independent Multi-Product Technology Company\n- **Core Domains:** Software, Applications, AI Products, LLM Solutions, Automation Systems, Digital Platforms, Technology Research & Development\n- **Leadership (Founder-Provided):** Jegatheeshwar S (Founder & CEO; Chairman of the Board of Directors), Angel Rubi (President & Managing Director), Thanunathan (Executive Director), Mani Bharathi (Non-Executive Director & Chief Strategy Officer), Jai Surya (CTO; proposed Independent Director), Sham Prathick (COO; Vice Chairman)\n- **Governance Status:** Leadership roles are founder-provided and have not been independently verified against statutory corporate records; proposed board roles are not confirmed legal appointments.\n- **Product Directions:** MIRACLE LAMP (In Development), HUMANITY LINK (Planned; integrates PROJECT VOICE), ZERO & ONE PLANNER & MONITOR (Planned)\n- **Featured Product Direction (In Development):** MIRACLE LAMP',
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const page = await getPublishedPageByPath(`/about/${section}`);
  const fb = ABOUT_FALLBACKS[section];
  const rawTitle = page?.seo?.title || (section === 'leadership'
    ? 'Leadership | ZERO & ONE'
    : fb?.title ? `${fb.title} | ZERO & ONE` : 'About | ZERO & ONE');
  const title = withBrandTitle(rawTitle);
  const description =
    page?.seo?.description ||
    (section === 'leadership'
      ? 'Founder-provided leadership of Zero and One Tech Solution Pvt., Ltd., with governance notes on proposed board roles and unverified records.'
      : page?.excerpt || fb?.heroSubheadline || COMPANY.defaultDescription);
  const canonical = canonicalPath(page?.seo?.canonicalUrl, `/about/${section}`);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website', images: [{ url: '/brand/logo-mark.png', alt: 'ZERO & ONE' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/brand/logo-mark.png'] },
    robots: page?.seo?.noIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export default async function AboutSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const routePath = `/about/${section}`;
  const page = await getPublishedPageByPath(routePath);
  const fallback = ABOUT_FALLBACKS[section];

  if (!page && !fallback) {
    notFound();
  }

  const isLeadership = section === 'leadership';
  const isOurStory = section === 'our-story';
  const pageTitle = page?.title || fallback?.title || section;
  const pageDesc = page?.excerpt || fallback?.heroSubheadline || COMPANY.defaultDescription;
  const canonical = canonicalPath(page?.seo?.canonicalUrl, routePath);
  const pageUrl = absoluteUrl(canonical);
  const breadcrumbPath = canonical;
  const jsonLd: unknown[] = [
    {
      '@context': 'https://schema.org',
      '@type': isLeadership ? 'ProfilePage' : 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: pageTitle,
      description: pageDesc,
      isPartOf: { '@id': `${COMPANY.siteUrl}/#website` },
      about: { '@id': `${COMPANY.siteUrl}/#organization` },
      ...(isLeadership ? { mainEntity: [{ '@id': `${COMPANY.siteUrl}/#person-jegatheeshwar` }, { '@id': `${COMPANY.siteUrl}/#person-angel-rubi` }, { '@id': `${COMPANY.siteUrl}/#person-thanunathan` }, { '@id': `${COMPANY.siteUrl}/#person-mani-bharathi` }, { '@id': `${COMPANY.siteUrl}/#person-jai-surya` }, { '@id': `${COMPANY.siteUrl}/#person-sham-prathick` }] } : {}),
    },
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
      { name: pageTitle, path: breadcrumbPath },
    ]),
    // Person entities are only emitted on the leadership page where they are
    // referenced by ProfilePage.mainEntity, avoiding duplicate global nodes.
    ...(isLeadership ? leadershipPersonJsonLd() : []),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      {isLeadership ? (
        <LeadershipPageView
          page={
            (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
              ...fallback,
              routePath,
            }
          }
        />
      ) : isOurStory ? (
        <OurStoryPageView
          page={
            (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
              ...fallback,
              routePath,
            }
          }
        />
      ) : (
        <CorporatePageView
          showAboutNav
          showStackedLogo={section === 'company-profile'}
          page={
            (page as unknown as import('@/components/content/CorporatePageView').CorporatePageData) ?? {
              ...fallback,
              routePath,
            }
          }
        />
      )}
    </>
  );
}
