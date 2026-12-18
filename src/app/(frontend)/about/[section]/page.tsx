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
      'How an independent conviction in first-principles engineering shaped ZERO & ONE as a product-based technology company.',
    bodyMarkdown:
      'Every meaningful system begins at zero—with an unanswered question and the discipline to examine assumptions from the ground up. ZERO & ONE TECH SOLUTION PRIVATE LIMITED was established to build and own technology products: software products, AI-powered applications, large language model (LLM) solutions, technology platforms, and intelligent automation systems.\n\nZERO & ONE focuses on product development and long-term digital innovation, building proprietary technology that solves real-world challenges.',
  },
  'vision-and-mission': {
    title: 'Vision & Mission',
    kicker: 'LONG-TERM DIRECTION',
    heroHeadline: 'Engineering the Intelligence for a Better Tomorrow.',
    heroSubheadline:
      'Our vision and mission define how we research, architect, and deliver product-based technology.',
    bodyMarkdown:
      '## Corporate Vision\nTo become a globally respected product-based technology company whose software products, artificial intelligence products, LLM solutions, and intelligent automation systems empower clearer thinking and stronger organizations worldwide.\n\n## Corporate Mission\nTo build from zero—combining disciplined software product development, independent AI research, and responsible governance to create proprietary technology platforms and AI-powered applications that solve consequential real-world challenges.',
  },
  values: {
    title: 'Core Values',
    kicker: 'INSTITUTIONAL PRINCIPLES',
    heroHeadline: 'Principles That Outlast Cycles.',
    heroSubheadline:
      'Five foundational commitments governing every line of code and every product decision.',
    bodyMarkdown:
      '1. **Build From Zero** — We refuse intellectual shortcuts and superficial wrappers.\n2. **Think Independently** — True innovation requires questioning consensus with empirical rigor.\n3. **Engineer Intelligently** — Clean architecture, security, and maintainability are non-negotiable.\n4. **Innovate Responsibly** — AI and automation must amplify human accountability and transparency.\n5. **Create Lasting Impact** — We measure progress by enduring utility rather than transient attention.',
  },
  leadership: {
    title: 'Leadership & Governance',
    kicker: 'STEWARDSHIP',
    heroHeadline: 'Leadership Driving Product Innovation.',
    heroSubheadline:
      'The leadership team of ZERO & ONE TECH SOLUTION PRIVATE LIMITED, responsible for product vision, company direction, and technology execution.',
    bodyMarkdown:
      'ZERO & ONE TECH SOLUTION PRIVATE LIMITED is led by a leadership team responsible for company direction, product vision, and technology execution.\n\n## Jegatheeshwar\n**Founder & CEO of ZERO & ONE TECH SOLUTION PRIVATE LIMITED**\n\nJegatheeshwar is the Founder & CEO of ZERO & ONE (ZERO & ONE Tech Solution Private Limited). He leads the company’s product-based technology vision across software product development, artificial intelligence products, AI-powered applications, large language model (LLM) solutions, technology platforms, and intelligent automation systems.\n\n## Angel Rubi\n**Managing Director (MD) of ZERO & ONE TECH SOLUTION PRIVATE LIMITED**\n\nAngel Rubi is the Managing Director (MD) of ZERO & ONE (ZERO & ONE Tech Solution Private Limited). She supports organizational direction and the company’s mission to build impactful digital technology products and enterprise software products.\n\n## Thanunathan\n**Director of ZERO & ONE TECH SOLUTION PRIVATE LIMITED**\n\nThanunathan is a Director of ZERO & ONE (ZERO & ONE Tech Solution Private Limited). He contributes to company leadership and the advancement of ZERO & ONE’s product-based technology initiatives in AI product development, software products, and digital innovation.\n\n---\n\nOnly verified, officially authorized leadership information is published on this page. ZERO & ONE does not publish unverified personal biographies or claims.',
  },
  'company-profile': {
    title: 'Company Profile',
    kicker: 'CORPORATE IDENTITY',
    heroHeadline: 'ZERO & ONE TECH SOLUTION PRIVATE LIMITED.',
    heroSubheadline:
      'An independent global product-based technology company building software products, AI products, LLM solutions, and intelligent automation systems.',
    bodyMarkdown:
      '- **Brand Name:** ZERO & ONE (ZERO AND ONE)\n- **Legal Entity:** ZERO & ONE TECH SOLUTION PRIVATE LIMITED\n- **Business Identity:** Global Product-Based Technology Company / Product Development Company\n- **Official Slogan:** Build From Zero, Powered By Innovation.\n- **Core Domains:** Software Product Development, AI Product Development, Artificial Intelligence Products, AI-Powered Applications, LLM Development, Large Language Model Solutions, Technology Platforms, Intelligent Automation, Enterprise Software Products, Digital Innovation\n- **Leadership:** Jegatheeshwar (Founder & CEO), Angel Rubi (Managing Director / MD), Thanunathan (Director)\n- **Flagship Product (In Development):** MIRACLE LAMP',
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
      ? 'Leadership of ZERO & ONE Tech Solution Private Limited: Jegatheeshwar (Founder & CEO), Angel Rubi (Managing Director), and Thanunathan (Director).'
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
      ...(isLeadership ? { mainEntity: [{ '@id': `${COMPANY.siteUrl}/#person-jegatheeshwar` }, { '@id': `${COMPANY.siteUrl}/#person-angel-rubi` }, { '@id': `${COMPANY.siteUrl}/#person-thanunathan` }] } : {}),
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
