import { isValidElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { CANONICAL_SITE_URL } from '@/lib/seo';

const fixtures = vi.hoisted(() => ({
  pages: {
    '/about': {
      title: 'About ZERO & ONE',
      routePath: '/about',
      kicker: 'CORPORATE',
      heroHeadline: 'A Global Product-Based Technology Company.',
      heroSubheadline: 'Factual company overview.',
      excerpt: 'Factual company overview.',
      bodyMarkdown: 'ZERO & ONE TECH SOLUTION PRIVATE LIMITED.',
      seo: {
        title: 'About ZERO & ONE | Product-Based Technology Company',
        description: 'Factual company overview.',
        canonicalUrl: 'https://zeroone-phi.vercel.app/about-company/',
        noIndex: true,
      },
    },
    '/privacy-policy': {
      title: 'Privacy Notice',
      routePath: '/privacy-policy',
      kicker: 'LEGAL & COMPLIANCE',
      heroHeadline: 'Privacy Notice.',
      heroSubheadline: 'Privacy notice summary.',
      excerpt: 'Privacy notice summary.',
      bodyMarkdown: 'Privacy notice body text.',
      seo: {
        title: 'Privacy Notice',
        description: 'Privacy notice summary.',
        canonicalUrl: 'https://zeroandonetechsolution.com/privacy-notice/',
        noIndex: true,
      },
    },
  } as Record<string, unknown>,
  product: {
    slug: 'miracle-lamp',
    name: 'MIRACLE LAMP',
    introduction: 'A financial decision intelligence platform.',
    seo: {
      title: 'MIRACLE LAMP Overview',
      description: 'A financial decision intelligence platform.',
      canonicalUrl: 'https://zeroone-phi.vercel.app/products/miracle-lamp/',
      noIndex: true,
    },
  },
  tech: {
    slug: 'software',
    name: 'Software',
    summary: 'Software engineering discipline.',
    seo: {
      title: 'Software Engineering',
      description: 'Software engineering discipline.',
      canonicalUrl: 'https://zeroandonetechsolution.com/technology/software/',
      noIndex: true,
    },
  },
  research: {
    slug: 'grounded-llm',
    title: 'Grounded LLM Workflows',
    abstract: 'Auditable execution boundaries.',
    seo: {
      title: 'Grounded LLM Workflows',
      description: 'Auditable execution boundaries.',
      canonicalUrl: 'https://zeroone-phi.vercel.app/research/grounded-llm/',
      noIndex: true,
    },
  },
  article: {
    slug: 'why-we-build',
    title: 'Why We Build From Zero',
    summary: 'First-principles engineering.',
    publishedAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    seo: {
      title: 'Why We Build From Zero | ZERO & ONE',
      description: 'First-principles engineering.',
      canonicalUrl: 'https://zeroone-phi.vercel.app/insights/why-we-build/',
      noIndex: true,
    },
  },
  news: {
    slug: 'update',
    title: 'News Update',
    announcementType: 'product_update',
    summary: 'Product progress summary.',
    bodyMarkdown: 'Product progress body.',
    publishedDate: '2026-01-01',
    publishedAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    featuredImage: { url: '/images/example.jpg', alt: 'Example media' },
    seo: {
      title: 'News Update | ZERO & ONE',
      description: 'Product progress summary.',
      canonicalUrl: 'https://zeroone-phi.vercel.app/newsroom/update/',
      noIndex: true,
    },
  },
  career: {
    slug: 'engineer',
    title: 'Applied AI Engineer',
    summary: 'Build grounded systems.',
    seo: {
      title: 'Applied AI Engineer',
      description: 'Build grounded systems.',
      canonicalUrl: 'https://zeroone-phi.vercel.app/careers/engineer/',
      noIndex: true,
    },
  },
}));

vi.mock('@/lib/site-content', () => ({
  getPublishedPageByPath: vi.fn(async (path: string) =>
    (fixtures.pages as Record<string, unknown>)[path] ?? null,
  ),
  getPublishedProductBySlug: vi.fn(async (slug: string) =>
    slug === fixtures.product.slug ? fixtures.product : null,
  ),
  getPublishedTechnologies: vi.fn(async () => [fixtures.tech]),
  getPublishedTechnologyBySlug: vi.fn(async (slug: string) =>
    slug === fixtures.tech.slug ? fixtures.tech : null,
  ),
  getPublishedResearchBySlug: vi.fn(async (slug: string) =>
    slug === fixtures.research.slug ? fixtures.research : null,
  ),
  getPublishedArticleBySlug: vi.fn(async (slug: string) =>
    slug === fixtures.article.slug ? fixtures.article : null,
  ),
  getPublishedArticles: vi.fn(async () => [fixtures.article]),
  getPublishedNews: vi.fn(async () => []),
  getPublishedNewsBySlug: vi.fn(async (slug: string) =>
    slug === fixtures.news.slug ? fixtures.news : null,
  ),
  getPublishedCareerBySlug: vi.fn(async (slug: string) =>
    slug === fixtures.career.slug ? fixtures.career : null,
  ),
}));

import { generateMetadata as aboutMetadata, default as AboutPage } from '@/app/(frontend)/about/page';
import {
  generateMetadata as privacyMetadata,
  default as PrivacyPolicyPage,
} from '@/app/(frontend)/privacy-policy/page';
import {
  generateMetadata as productMetadata,
} from '@/app/(frontend)/products/[slug]/page';
import {
  generateMetadata as technologyMetadata,
} from '@/app/(frontend)/technology/[slug]/page';
import {
  generateMetadata as researchMetadata,
} from '@/app/(frontend)/research/[slug]/page';
import {
  generateMetadata as insightMetadata,
} from '@/app/(frontend)/insights/[slug]/page';
import {
  generateMetadata as newsMetadata,
  default as NewsDetailPage,
} from '@/app/(frontend)/newsroom/[slug]/page';
import {
  generateMetadata as careerMetadata,
} from '@/app/(frontend)/careers/[slug]/page';
import { JsonLd } from '@/components/seo/JsonLd';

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

describe('configured canonical and noindex overrides', () => {
  it('normalizes legacy-host about metadata and JSON-LD to the official origin', async () => {
    const meta = await aboutMetadata();
    expect(String(meta.alternates?.canonical)).toBe('/about-company');
    expect(String(meta.openGraph?.url)).toBe('/about-company');
    expect(meta.robots).toMatchObject({ index: false, follow: false });
    expect(JSON.stringify(meta)).not.toContain('vercel.app');

    const data = collectJsonLd(await AboutPage());
    const aboutPage = data.find((item) => item['@type'] === 'AboutPage');
    expect(aboutPage?.url).toBe(`${CANONICAL_SITE_URL}/about-company`);
    expect(JSON.stringify(data)).not.toContain('vercel.app');
  });

  it('normalizes legal metadata and JSON-LD canonical overrides and respects noindex', async () => {
    const meta = await privacyMetadata();
    expect(String(meta.alternates?.canonical)).toBe('/privacy-notice');
    expect(String(meta.openGraph?.url)).toBe('/privacy-notice');
    expect(meta.robots).toMatchObject({ index: false, follow: false });
    expect(JSON.stringify(meta)).not.toContain('zeroandonetechsolution.com/privacy');

    const data = collectJsonLd(await PrivacyPolicyPage());
    const webPage = data.find((item) => item['@type'] === 'WebPage');
    const breadcrumb = data.find((item) => item['@type'] === 'BreadcrumbList');
    expect(webPage?.url).toBe(`${CANONICAL_SITE_URL}/privacy-notice`);
    expect(JSON.stringify(breadcrumb)).toContain(
      `${CANONICAL_SITE_URL}/privacy-notice`,
    );
  });

  it('normalizes dynamic detail metadata from legacy-host canonical overrides', async () => {
    const cases = [
      {
        name: 'product',
        meta: await productMetadata({
          params: Promise.resolve({ slug: fixtures.product.slug }),
        }),
        canonical: '/products/miracle-lamp',
        title: 'MIRACLE LAMP Overview | ZERO & ONE',
      },
      {
        name: 'technology',
        meta: await technologyMetadata({
          params: Promise.resolve({ slug: fixtures.tech.slug }),
        }),
        canonical: '/technology/software',
        title: 'Software Engineering | ZERO & ONE',
      },
      {
        name: 'research',
        meta: await researchMetadata({
          params: Promise.resolve({ slug: fixtures.research.slug }),
        }),
        canonical: '/research/grounded-llm',
        title: 'Grounded LLM Workflows | ZERO & ONE',
      },
      {
        name: 'insight',
        meta: await insightMetadata({
          params: Promise.resolve({ slug: fixtures.article.slug }),
        }),
        canonical: '/insights/why-we-build',
        title: 'Why We Build From Zero | ZERO & ONE',
      },
      {
        name: 'career',
        meta: await careerMetadata({
          params: Promise.resolve({ slug: fixtures.career.slug }),
        }),
        canonical: '/careers/engineer',
        title: 'Applied AI Engineer | ZERO & ONE',
      },
    ];

    for (const item of cases) {
      expect(String(item.meta.alternates?.canonical), item.name).toBe(item.canonical);
      expect(String(item.meta.openGraph?.url), item.name).toBe(item.canonical);
      expect(item.meta.robots, item.name).toMatchObject({ index: false, follow: false });
      expect(JSON.stringify(item.meta), item.name).not.toContain('vercel.app');
      const title = item.meta.title;
      const absolute =
        title && typeof title === 'object' && 'absolute' in title
          ? String(title.absolute)
          : String(title);
      expect(absolute, item.name).toBe(item.title);
      expect(item.meta.openGraph?.title, item.name).toBe(absolute);
    }
  });

  it('uses the normalized canonical URL in newsroom metadata, JSON-LD and share links', async () => {
    const meta = await newsMetadata({
      params: Promise.resolve({ slug: fixtures.news.slug }),
    });
    const canonical = '/newsroom/update';
    expect(String(meta.alternates?.canonical)).toBe(canonical);
    expect(String(meta.openGraph?.url)).toBe(canonical);
    expect(meta.robots).toMatchObject({ index: false, follow: false });
    expect(JSON.stringify(meta)).not.toContain('vercel.app');

    const data = collectJsonLd(
      await NewsDetailPage({ params: Promise.resolve({ slug: fixtures.news.slug }) }),
    );
    const article = data.find((item) => item['@type'] === 'NewsArticle');
    const pageUrl = `${CANONICAL_SITE_URL}${canonical}`;
    expect(article?.url).toBe(pageUrl);
    expect(article?.mainEntityOfPage).toBe(pageUrl);
    expect(article?.image).toBe(`${CANONICAL_SITE_URL}/images/example.jpg`);
    expect(article?.dateModified).toBe(fixtures.news.updatedAt);
    expect(JSON.stringify(data)).not.toContain('vercel.app');

    const html = renderToStaticMarkup(
      await NewsDetailPage({ params: Promise.resolve({ slug: fixtures.news.slug }) }),
    );
    const encoded = encodeURIComponent(pageUrl);
    expect(html).toContain(`linkedin.com/sharing/share-offsite/?url=${encoded}`);
    expect(html).not.toContain('vercel.app');
  });
});
