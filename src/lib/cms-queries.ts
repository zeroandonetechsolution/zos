import { getPayloadClient } from './payload';
import type { Where } from 'payload';

export interface SiteSettingsDTO {
  companyName: string;
  legalName: string;
  slogan: string;
  heroHeadline: string;
  heroSupportingText: string;
  closingHeadline: string;
  contactEmail?: string;
  pressEmail?: string;
  careersEmail?: string;
  headquartersLabel?: string;
  socialLinks: Array<{ platform: string; url: string; label?: string }>;
  analyticsUmamiId?: string;
  seoDefaults?: {
    defaultTitle?: string;
    titleSuffix?: string;
    defaultDescription?: string;
  };
}

export interface NavigationItemDTO {
  label: string;
  href: string;
  description?: string;
  isExternal?: boolean;
  children?: Array<{
    label: string;
    href: string;
    description?: string;
    isExternal?: boolean;
  }>;
}

const DEFAULT_SETTINGS: SiteSettingsDTO = {
  companyName: 'ZERO & ONE',
  legalName: 'ZERO & ONE TECH SOLUTION PRIVATE LIMITED',
  slogan: 'Build From Zero, Powered By Innovation.',
  heroHeadline: 'Engineering the Intelligence for a Better Tomorrow.',
  heroSupportingText:
    'ZERO & ONE is a multi-product technology company developing software, artificial intelligence, large language models and intelligent automation to solve real-world challenges.',
  closingHeadline: 'The Future Is Not Simply Built. It Is Engineered.',
  socialLinks: [],
};

const publishedWhere: Where = {
  workflowStatus: { equals: 'published' },
};

export async function getSiteSettings(): Promise<SiteSettingsDTO> {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'site-settings',
      where: { key: { equals: 'default' } },
      limit: 1,
      overrideAccess: true,
    });
    const doc = res.docs[0] as unknown as SiteSettingsDTO | undefined;
    return doc ?? DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getNavigationByLocation(
  location:
    | 'header'
    | 'footer_corporate'
    | 'footer_technology'
    | 'footer_products'
    | 'footer_research'
    | 'footer_legal',
): Promise<NavigationItemDTO[]> {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'navigation',
      where: {
        and: [{ location: { equals: location } }, { isActive: { equals: true } }],
      },
      sort: 'order',
      limit: 1,
      overrideAccess: true,
    });
    const doc = res.docs[0] as unknown as { items?: NavigationItemDTO[] } | undefined;
    return doc?.items ?? [];
  } catch {
    return [];
  }
}

export async function getPublishedPageByPath(routePath: string) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'pages',
      where: {
        and: [{ routePath: { equals: routePath } }, publishedWhere],
      },
      limit: 1,
      overrideAccess: true,
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPublishedTechnologies() {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'technologies',
      where: publishedWhere,
      sort: 'order',
      limit: 20,
      overrideAccess: true,
    });
    return res.docs;
  } catch {
    return [];
  }
}

export async function getPublishedTechnologyBySlug(slug: string) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'technologies',
      where: {
        and: [{ slug: { equals: slug } }, publishedWhere],
      },
      limit: 1,
      depth: 2,
      overrideAccess: true,
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPublishedProducts(limit = 20) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'products',
      where: publishedWhere,
      sort: '-featured,-updatedAt',
      limit,
      depth: 2,
      overrideAccess: true,
    });
    return res.docs;
  } catch {
    return [];
  }
}

export async function getPublishedProductBySlug(slug: string) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'products',
      where: {
        and: [{ slug: { equals: slug } }, publishedWhere],
      },
      limit: 1,
      depth: 2,
      overrideAccess: true,
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPublishedResearch(limit = 20, area?: string) {
  try {
    const payload = await getPayloadClient();
    const conditions: Where[] = [publishedWhere];
    if (area) {
      conditions.push({ researchArea: { equals: area } });
    }
    const res = await payload.find({
      collection: 'research',
      where: { and: conditions },
      sort: '-publishedDate,-createdAt',
      limit,
      depth: 2,
      overrideAccess: true,
    });
    return res.docs;
  } catch {
    return [];
  }
}

export async function getPublishedResearchBySlug(slug: string) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'research',
      where: { and: [{ slug: { equals: slug } }, publishedWhere] },
      limit: 1,
      depth: 2,
      overrideAccess: true,
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPublishedArticles(limit = 20) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'articles',
      where: publishedWhere,
      sort: '-featured,-publishedAt,-createdAt',
      limit,
      depth: 2,
      overrideAccess: true,
    });
    return res.docs;
  } catch {
    return [];
  }
}

export async function getPublishedArticleBySlug(slug: string) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'articles',
      where: { and: [{ slug: { equals: slug } }, publishedWhere] },
      limit: 1,
      depth: 2,
      overrideAccess: true,
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPublishedNews(limit = 20) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'news',
      where: publishedWhere,
      sort: '-publishedDate,-createdAt',
      limit,
      depth: 2,
      overrideAccess: true,
    });
    return res.docs;
  } catch {
    return [];
  }
}

export async function getPublishedNewsBySlug(slug: string) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'news',
      where: { and: [{ slug: { equals: slug } }, publishedWhere] },
      limit: 1,
      depth: 2,
      overrideAccess: true,
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
}

export async function getPublishedCareers(limit = 20) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'careers',
      where: { and: [publishedWhere, { isOpen: { equals: true } }] },
      sort: '-publishedAt,-createdAt',
      limit,
      overrideAccess: true,
    });
    return res.docs;
  } catch {
    return [];
  }
}

export async function getPublishedCareerBySlug(slug: string) {
  try {
    const payload = await getPayloadClient();
    const res = await payload.find({
      collection: 'careers',
      where: { and: [{ slug: { equals: slug } }, publishedWhere] },
      limit: 1,
      overrideAccess: true,
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
}

export async function searchPublishedContent(query: string) {
  const q = query.trim();
  if (!q) {
    return { pages: [], products: [], technologies: [], research: [], articles: [], news: [], careers: [] };
  }

  try {
    const payload = await getPayloadClient();
    const [pages, products, technologies, research, articles, news, careers] = await Promise.all([
      payload.find({
        collection: 'pages',
        where: {
          and: [
            publishedWhere,
            { or: [{ title: { like: q } }, { excerpt: { like: q } }, { heroHeadline: { like: q } }] },
          ],
        },
        limit: 5,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'products',
        where: {
          and: [
            publishedWhere,
            { or: [{ name: { like: q } }, { category: { like: q } }, { introduction: { like: q } }] },
          ],
        },
        limit: 5,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'technologies',
        where: {
          and: [
            publishedWhere,
            { or: [{ name: { like: q } }, { summary: { like: q } }] },
          ],
        },
        limit: 5,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'research',
        where: {
          and: [
            publishedWhere,
            { or: [{ title: { like: q } }, { abstract: { like: q } }] },
          ],
        },
        limit: 5,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'articles',
        where: {
          and: [
            publishedWhere,
            { or: [{ title: { like: q } }, { summary: { like: q } }] },
          ],
        },
        limit: 5,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'news',
        where: {
          and: [
            publishedWhere,
            { or: [{ title: { like: q } }, { summary: { like: q } }] },
          ],
        },
        limit: 5,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'careers',
        where: {
          and: [
            publishedWhere,
            { or: [{ title: { like: q } }, { department: { like: q } }, { summary: { like: q } }] },
          ],
        },
        limit: 5,
        overrideAccess: true,
      }),
    ]);

    return {
      pages: pages.docs,
      products: products.docs,
      technologies: technologies.docs,
      research: research.docs,
      articles: articles.docs,
      news: news.docs,
      careers: careers.docs,
    };
  } catch {
    return { pages: [], products: [], technologies: [], research: [], articles: [], news: [], careers: [] };
  }
}
