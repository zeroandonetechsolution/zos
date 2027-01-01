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
    heroHeadline: 'Every Meaningful Creation Begins Somewhere. Ours Begins at ZERO.',
    heroSubheadline:
      'The founding perspective behind ZERO & ONE — independence, first-principles thinking, and a commitment to building practical technology.',
    bodyMarkdown:
      'Every meaningful creation begins somewhere. Ours begins at ZERO.\\n\\nZERO & ONE is an emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products. Rather than starting with no legacy systems or pre-existing assumptions, we began from first principles to identify modern technological challenges and transform ideas into practical, scalable technology products.\\n\\nOur ambition is to build an independent technology ecosystem of multiple products serving individuals, businesses, educational institutions and industries across international markets.\\n\\n## Product Directions\\n\\n- MIRACLE LAMP — AI-powered Financial Decision Intelligence (In Development)\\n- HUMANITY LINK — Human Connection and Communication Technology (Planned)\\n- ZOS PLANNER & MONITOR — AI-powered Planning and Monitoring Platform (Planned)\\n\\nProduct concepts are published with transparent lifecycle labels and are not presented as launched unless verified.',
  },
  'vision-and-mission': {
    title: 'Vision & Mission',
    kicker: 'LONG-TERM DIRECTION',
    heroHeadline: 'A Recognised Multi-Product Technology Company.',
    heroSubheadline:
      'Our vision and mission set the direction for what we build, how we build it, and the value we intend to create.',
    bodyMarkdown:
      '## Vision\nTo establish ZERO & ONE as a recognised multi-product technology company, creating innovative products that contribute to technological advancement and solve meaningful real-world challenges.\n\n## Mission\nTo transform ideas into practical technology products through innovation, engineering, research, and responsible application of emerging technologies.\n\nThese statements describe long-term direction and do not represent verified market position, revenue, or scale.',
  },
  values: {
    title: 'Core Values',
    kicker: 'COMPANY PRINCIPLES',
    heroHeadline: 'A Mindset. A Mission. A Movement.',
    heroSubheadline:
      'Five principles drawn from the ZERO & ONE name — the courage to begin, the ambition to be among the best, the binary foundation of technology, and a Do or Die commitment to meaningful work.',
    bodyMarkdown:
      '1. **Zero — Start From Zero** — The courage to begin, build independently, and create opportunities from first principles.\n2. **One — Aim for the Best** — The ambition to be among the best — built on ZERO and ONE, the binary foundation from which complex systems are built.\n3. **Tech — Power Through Technology** — Developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products.\n4. **Solution — Meaningful Real-World Impact** — Creating practical technology that solves meaningful real-world challenges.\n5. **Mindset — Do or Die** — An unbreakable commitment to building from zero and powering through innovation.',
  },
  leadership: {
    title: 'Leadership & Governance',
    kicker: 'STEWARDSHIP',
    heroHeadline: 'Leadership Across Product, Technology and Operations.',
    heroSubheadline:
      'Founder-provided leadership of ZERO & ONE, guiding product direction, engineering, strategy and operations.',
    bodyMarkdown:
      'ZERO & ONE is guided by a founder-provided leadership team responsible for product direction, engineering, strategy and operations.\n\n## Jegatheeshwar S\n**Founder, Chief Executive Officer & Chairman**\n\nLeads ZERO & ONE as Founder, Chief Executive Officer & Chairman, guiding the company’s product direction and long-term development.\n\n## Hema Sri M\n**Co-Founder, Chief Financial Officer & Vice Chairman**\n\nServes as Co-Founder, Chief Financial Officer & Vice Chairman, contributing to company direction and governance.\n\n## Angel Rubi A\n**Managing Director**\n\nServes as Managing Director, contributing to organisational direction and the company’s product mission.\n\n## Thanunadhan K\n**Executive Director**\n\nServes as Executive Director of ZERO & ONE, contributing to company leadership and product initiatives.\n\n## Mani Bharthi P\n**Chief Strategy Officer & Non-Executive Director**\n\nServes as Chief Strategy Officer & Non-Executive Director, contributing to strategy, governance and company direction.\n\n## Jai Surya S\n**Chief Technical Officer & Independent Director**\n\nServes as Chief Technical Officer & Independent Director, contributing to technology leadership and product engineering.\n\n## Sham Prathik T\n**Chief Operating Officer & Director – Operations**\n\nServes as Chief Operating Officer & Director – Operations, contributing to operational leadership and company execution.\n\n---\n\nGovernance note: corporate designations are founder-provided proposed designations; board and statutory appointments have not been independently verified against corporate records. Statutory corporate records are not published on this website. Personal biographies, qualifications, and prior experience are omitted pending founder confirmation.',
  },
  'company-profile': {
    title: 'Company Profile',
    kicker: 'CORPORATE IDENTITY',
    heroHeadline: 'ZERO & ONE.',
    heroSubheadline:
      'ZERO & ONE is an emerging multi-product technology company developing software products, AI applications, LLM-based systems, intelligent automation platforms, fintech and other innovative digital products.',
    bodyMarkdown:
      '- **Brand Name:** ZERO & ONE\n- **Proposed Legal Name:** ZERO & ONE Tech Solution Private Limited (proposed; subject to confirmation and not asserted as a registered legal entity on this website)\n- **Official Slogan:** Build From Zero, Powered By Innovation.\n- **Company Category:** Multi-Product Technology Company\n- **Business Model:** Product-Based Technology Company\n- **Core Domains:** Software Products and Applications, Artificial Intelligence, Large Language Models, Intelligent Automation, FinTech and Decision Intelligence, Technology Platforms, Research and Development, Technology Education and Academic Collaboration\n- **Leadership (Founder-Provided):** Jegatheeshwar S (Founder, Chief Executive Officer & Chairman), Hema Sri M (Co-Founder, Chief Financial Officer & Vice Chairman), Angel Rubi A (Managing Director), Thanunadhan K (Executive Director), Mani Bharthi P (Chief Strategy Officer & Non-Executive Director), Jai Surya S (Chief Technical Officer & Independent Director), Sham Prathik T (Chief Operating Officer & Director – Operations)\n- **Governance Status:** Corporate designations are founder-provided proposed designations; board and statutory appointments have not been independently verified against corporate records. Statutory corporate records are not published on this website.\n- **Product Directions:** MIRACLE LAMP (In Development), HUMANITY LINK (Planned), ZOS PLANNER & MONITOR (Planned)\n- **Contact:** info@zeroandonetechsolution.com | +91 9514518197 | https://zeroandonetechsolution.com',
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
      ? 'Founder-provided leadership of ZERO & ONE across product direction, engineering, strategy and operations.'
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
  const leaderJsonLd = isLeadership ? leadershipPersonJsonLd() : [];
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
      ...(isLeadership
        ? {
            mainEntity: leaderJsonLd.map((person) => ({
              '@id': person['@id'],
            })),
          }
        : {}),
    },
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
      { name: pageTitle, path: breadcrumbPath },
    ]),
    // Person entities are only emitted on the leadership page where they are
    // referenced by ProfilePage.mainEntity, avoiding duplicate global nodes.
    ...leaderJsonLd,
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
