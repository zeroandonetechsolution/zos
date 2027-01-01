import React, { isValidElement, type ReactNode } from 'react';
import type { Metadata } from 'next';
import { describe, expect, it } from 'vitest';
import { JsonLd } from '@/components/seo/JsonLd';
import { InsightsExplorer, filterInsightItems } from '@/components/newsroom/InsightsExplorer';
import { CANONICAL_SITE_URL, COMPANY } from '@/lib/seo';
import { getSiteSettings } from '@/lib/site-content';
import {
  generateMetadata as homeMetadata,
} from '@/app/(frontend)/page';
import {
  generateMetadata as aboutMetadata,
} from '@/app/(frontend)/about/page';
import AboutSectionPage from '@/app/(frontend)/about/[section]/page';
import {
  generateMetadata as privacyMetadata,
  default as PrivacyPolicyPage,
} from '@/app/(frontend)/privacy-policy/page';
import {
  generateMetadata as termsMetadata,
  default as TermsPage,
} from '@/app/(frontend)/terms-and-conditions/page';
import {
  generateMetadata as cookieMetadata,
  default as CookiePolicyPage,
} from '@/app/(frontend)/cookie-policy/page';
import {
  generateMetadata as newsMetadata,
  default as NewsDetailPage,
} from '@/app/(frontend)/newsroom/[slug]/page';
import {
  generateMetadata as careerMetadata,
  default as CareerDetailPage,
} from '@/app/(frontend)/careers/[slug]/page';
import InsightsPage from '@/app/(frontend)/insights/page';

type JsonNode = Record<string, unknown>;

function collectJsonLd(node: ReactNode, out: JsonNode[] = []): JsonNode[] {
  if (Array.isArray(node)) {
    for (const child of node) collectJsonLd(child, out);
    return out;
  }
  if (!isValidElement(node)) return out;
  const props = node.props as { data?: unknown; children?: ReactNode };
  if (node.type === JsonLd) {
    const items = Array.isArray(props.data) ? props.data : [props.data];
    for (const item of items) {
      if (item && typeof item === 'object') out.push(item as JsonNode);
    }
    return out;
  }
  if (props.children !== undefined) collectJsonLd(props.children, out);
  return out;
}

function findElement(
  node: ReactNode,
  type: unknown,
): React.ReactElement | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, type);
      if (found) return found;
    }
    return null;
  }
  if (!isValidElement(node)) return null;
  if (node.type === type) return node;
  const children = (node.props as { children?: ReactNode }).children;
  return children === undefined ? null : findElement(children, type);
}

function absoluteTitle(meta: Metadata): string | undefined {
  const title = meta.title;
  if (title && typeof title === 'object' && 'absolute' in title) {
    return String(title.absolute);
  }
  return typeof title === 'string' ? title : undefined;
}

const legalPages = [
  {
    path: '/privacy-policy',
    metadata: privacyMetadata,
    Page: PrivacyPolicyPage,
  },
  {
    path: '/terms-and-conditions',
    metadata: termsMetadata,
    Page: TermsPage,
  },
  {
    path: '/cookie-policy',
    metadata: cookieMetadata,
    Page: CookiePolicyPage,
  },
];

describe('legal page metadata and JSON-LD', () => {
  for (const legal of legalPages) {
    it(`resolves canonical metadata, Open Graph, Twitter and WebPage schema for ${legal.path}`, async () => {
      const meta = await legal.metadata();
      const title = absoluteTitle(meta);

      expect(title).toBeTruthy();
      expect(title).toContain('| ZERO & ONE');
      expect(String(meta.alternates?.canonical)).toBe(legal.path);
      expect(String(meta.openGraph?.url)).toBe(legal.path);
      expect(String(meta.openGraph?.title)).toBe(title);
      expect(meta.twitter?.title).toBe(title);
      expect((meta.twitter as { card?: string } | null | undefined)?.card).toBe(
        'summary_large_image',
      );
      expect(meta.description).toBeTruthy();
      expect(String(meta.description).length).toBeLessThanOrEqual(160);
      expect(meta.robots).toMatchObject({ index: true, follow: true });
      expect(JSON.stringify(meta)).not.toContain('vercel.app');

      const page = await legal.Page();
      const data = collectJsonLd(page);
      const webPage = data.find((item) => item['@type'] === 'WebPage');
      const breadcrumb = data.find((item) => item['@type'] === 'BreadcrumbList');

      expect(webPage?.url).toBe(`${CANONICAL_SITE_URL}${legal.path}`);
      expect(webPage?.['@id']).toBe(`${CANONICAL_SITE_URL}${legal.path}#webpage`);
      expect(webPage?.isPartOf).toEqual({ '@id': `${CANONICAL_SITE_URL}/#website` });
      expect(breadcrumb).toBeTruthy();
      expect(JSON.stringify(data)).not.toContain('vercel.app');
    });
  }
});

describe('homepage and about metadata', () => {
  it('reads concise homepage defaults from site settings consistently', async () => {
    const settings = await getSiteSettings();
    const meta = await homeMetadata();
    const expectedTitle = settings.seoDefaults?.defaultTitle || COMPANY.defaultTitle;
    const expectedDescription =
      settings.seoDefaults?.defaultDescription || COMPANY.defaultDescription;

    expect(absoluteTitle(meta)).toBe(expectedTitle);
    expect(meta.description).toBe(expectedDescription);
    expect(String(meta.description).length).toBeLessThanOrEqual(160);
    expect(String(meta.alternates?.canonical)).toBe('/');
    expect(String(meta.openGraph?.url)).toBe('/');
    expect(String(meta.openGraph?.title)).toBe(expectedTitle);
    expect(meta.twitter?.title).toBe(expectedTitle);
    expect(JSON.stringify(meta)).not.toContain('vercel.app');
  });

  it('avoids duplicate brand suffixes and resolves canonical about metadata', async () => {
    const meta = await aboutMetadata();
    expect(absoluteTitle(meta)).toBe(
      'About ZERO & ONE | Multi-Product Technology Company',
    );
    expect(String(meta.alternates?.canonical)).toBe('/about');
    expect(String(meta.openGraph?.url)).toBe('/about');
    expect(String(meta.openGraph?.title)).toBe(absoluteTitle(meta));
    expect(meta.twitter?.title).toBe(absoluteTitle(meta));
    expect(String(meta.description).length).toBeLessThanOrEqual(160);
    expect(meta.robots).toMatchObject({ index: true, follow: true });
  });

  it('emits leadership Person entities only on the leadership about section', async () => {
    const leadership = await AboutSectionPage({
      params: Promise.resolve({ section: 'leadership' }),
    });
    const leadershipData = collectJsonLd(leadership);
    const profilePage = leadershipData.find((item) => item['@type'] === 'ProfilePage');
    const people = leadershipData.filter((item) => item['@type'] === 'Person');
    const mainEntity = profilePage?.mainEntity;

    expect(profilePage?.url).toBe(`${CANONICAL_SITE_URL}/about/leadership`);
    expect(people).toHaveLength(7);
    const expectedLeaders = [
      {
        name: 'Jegatheeshwar S',
        jobTitle: 'Founder, Chief Executive Officer & Chairman',
      },
      {
        name: 'Hema Sri M',
        jobTitle: 'Co-Founder, Chief Financial Officer & Vice Chairman',
      },
      {
        name: 'Angel Rubi A',
        jobTitle: 'Managing Director',
      },
      {
        name: 'Thanunadhan K',
        jobTitle: 'Executive Director',
      },
      {
        name: 'Mani Bharthi P',
        jobTitle: 'Chief Strategy Officer & Non-Executive Director',
      },
      {
        name: 'Jai Surya S',
        jobTitle: 'Chief Technical Officer & Independent Director',
      },
      {
        name: 'Sham Prathik T',
        jobTitle: 'Chief Operating Officer & Director – Operations',
      },
    ];
    expect(people.map((person) => person.name)).toEqual(
      expectedLeaders.map((leader) => leader.name),
    );
    expect(people.map((person) => person.jobTitle)).toEqual(
      expectedLeaders.map((leader) => leader.jobTitle),
    );
    for (const person of people) {
      expect(person.description).toMatch(/founder-provided proposed designation/i);
      expect(person.description).toMatch(/not been independently verified/i);
    }
    expect(people.find((person) => person.name === 'Jai Surya S')?.description).toMatch(
      /Independent Director/i,
    );
    expect(Array.isArray(mainEntity)).toBe(true);
    const personIds = people.map((person) => person['@id']);
    expect((mainEntity as JsonNode[]).map((reference) => reference['@id'])).toEqual(
      personIds,
    );

    const values = await AboutSectionPage({
      params: Promise.resolve({ section: 'values' }),
    });
    const valuesData = collectJsonLd(values);
    expect(valuesData.some((item) => item['@type'] === 'Person')).toBe(false);
    expect(JSON.stringify(valuesData)).not.toContain('"@type":"Person"');
    expect(JSON.stringify(leadershipData)).not.toContain('vercel.app');
  });
});

describe('dynamic newsroom and career detail SEO', () => {
  const newsSlug = 'miracle-lamp-development-architecture-update';
  const careerSlug = 'applied-ai-decision-intelligence-engineer';

  it('aligns newsroom canonical metadata and NewsArticle schema', async () => {
    const meta = await newsMetadata({ params: Promise.resolve({ slug: newsSlug }) });
    const title = absoluteTitle(meta);
    const canonical = `/newsroom/${newsSlug}`;

    expect(title).toBe('MIRACLE LAMP Development Status | ZERO & ONE');
    expect(String(meta.alternates?.canonical)).toBe(canonical);
    expect(String(meta.openGraph?.url)).toBe(canonical);
    expect(String(meta.openGraph?.title)).toBe(title);
    expect(meta.twitter?.title).toBe(title);
    expect((meta.twitter as { card?: string } | null | undefined)?.card).toBe(
      'summary_large_image',
    );
    expect(meta.robots).toMatchObject({ index: true, follow: true });

    const page = await NewsDetailPage({ params: Promise.resolve({ slug: newsSlug }) });
    const data = collectJsonLd(page);
    const article = data.find((item) => item['@type'] === 'NewsArticle');
    const pageUrl = `${CANONICAL_SITE_URL}${canonical}`;

    expect(article?.url).toBe(pageUrl);
    expect(article?.mainEntityOfPage).toBe(pageUrl);
    expect(article?.datePublished).toBeTruthy();
    expect(article?.dateModified).toBeTruthy();
    expect(article?.image).toBe(`${CANONICAL_SITE_URL}/brand/logo-mark.png`);
    expect(JSON.stringify(data)).not.toContain('vercel.app');
  });

  it('keeps unconfirmed career roles unpublished and out of public detail routes', async () => {
    const meta = await careerMetadata({ params: Promise.resolve({ slug: careerSlug }) });
    const canonical = `/careers/${careerSlug}`;

    // The founder list no longer confirms active vacancies, so draft rows are hidden.
    expect(meta.title).toBeTruthy();
    expect(String(meta.alternates?.canonical)).toBe(canonical);
    expect(String(meta.openGraph?.url)).toBe(canonical);
    expect(JSON.stringify(meta)).not.toContain('vercel.app');

    const { getPublishedCareerBySlug } = await import('@/lib/site-content');
    expect(await getPublishedCareerBySlug(careerSlug)).toBeNull();
    await expect(
      CareerDetailPage({ params: Promise.resolve({ slug: careerSlug }) }),
    ).rejects.toThrow();
  });
});

describe('insights search and SSR initial query support', () => {
  it('passes sanitized server search parameters to InsightsExplorer', async () => {
    const element = await InsightsPage({
      searchParams: Promise.resolve({ search: '  quantitative  ' }),
    });
    const explorer = findElement(element, InsightsExplorer);
    expect(explorer).toBeTruthy();
    expect((explorer?.props as { initialSearch?: string }).initialSearch).toBe(
      'quantitative',
    );

    const arrayParam = await InsightsPage({
      searchParams: Promise.resolve({ search: ['  llm ', 'ignored'] }),
    });
    const arrayExplorer = findElement(arrayParam, InsightsExplorer);
    expect((arrayExplorer?.props as { initialSearch?: string }).initialSearch).toBe(
      'llm',
    );

    const noneParam = await InsightsPage({
      searchParams: Promise.resolve({}),
    });
    const noneExplorer = findElement(noneParam, InsightsExplorer);
    expect((noneExplorer?.props as { initialSearch?: string }).initialSearch).toBe('');
  });

  it('filters insight items by category and search query', () => {
    const items = [
      {
        slug: 'grounded-llm',
        title: 'Grounded LLM Workflows',
        summary: 'Auditable execution boundaries.',
        categorySlug: 'ai',
        categoryName: 'AI',
      },
      {
        slug: 'software-architecture',
        title: 'Software Architecture',
        summary: 'Long-lived systems.',
        categorySlug: 'software',
        categoryName: 'Software',
      },
    ];
    expect(filterInsightItems(items, 'all', 'llm').map((item) => item.slug)).toEqual([
      'grounded-llm',
    ]);
    expect(filterInsightItems(items, 'software', '').map((item) => item.slug)).toEqual([
      'software-architecture',
    ]);
  });
});
