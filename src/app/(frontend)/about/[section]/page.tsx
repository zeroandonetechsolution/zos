import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CorporatePageView } from '@/components/content/CorporatePageView';
import { getPublishedPageByPath } from '@/lib/site-content';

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
      'How an independent conviction in first-principles engineering shaped ZERO & ONE.',
    bodyMarkdown:
      'Every meaningful system begins at zero—with an unanswered question and the discipline to examine assumptions from the ground up. ZERO & ONE TECH SOLUTION PRIVATE LIMITED was established to serve as a permanent home for independent technological inquiry and multi-product software engineering.',
  },
  'vision-and-mission': {
    title: 'Vision & Mission',
    kicker: 'LONG-TERM DIRECTION',
    heroHeadline: 'Engineering the Intelligence for a Better Tomorrow.',
    heroSubheadline:
      'Our vision and mission define how we research, architect, and deliver lasting technology.',
    bodyMarkdown:
      '## Corporate Vision\nTo become a globally respected multi-product technology institution whose software, artificial intelligence, and decision intelligence platforms empower clearer thinking and stronger organizations worldwide.\n\n## Corporate Mission\nTo build from zero—combining disciplined software engineering, independent AI research, and ethical governance to create proprietary products that solve consequential real-world challenges.',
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
    heroHeadline: 'Governed by Engineering Discipline.',
    heroSubheadline:
      'Institutional stewardship dedicated to technical integrity, security, and long-horizon product execution.',
    bodyMarkdown:
      'ZERO & ONE TECH SOLUTION PRIVATE LIMITED maintains strict separation between public corporate disclosures and internal governance records. Individual leadership profiles are published only when formally verified and authorized.',
  },
  'company-profile': {
    title: 'Company Profile',
    kicker: 'CORPORATE IDENTITY',
    heroHeadline: 'ZERO & ONE TECH SOLUTION PRIVATE LIMITED.',
    heroSubheadline:
      'An independent multi-product technology company focused on software, AI, LLMs, intelligent automation, and decision intelligence.',
    bodyMarkdown:
      '- **Brand Name:** ZERO & ONE\n- **Legal Entity:** ZERO & ONE TECH SOLUTION PRIVATE LIMITED\n- **Official Slogan:** Build From Zero, Powered By Innovation.\n- **Flagship Product (In Development):** MIRACLE LAMP',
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
  return {
    title: page?.seo?.title || page?.title || fb?.title || 'About',
    description: page?.seo?.description || page?.excerpt || fb?.heroSubheadline,
    alternates: page?.seo?.canonicalUrl ? { canonical: page.seo.canonicalUrl } : undefined,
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

  return (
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
  );
}
