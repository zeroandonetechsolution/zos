import { NextResponse } from 'next/server';
import {
  getPublishedProducts,
  getPublishedTechnologies,
  getPublishedResearch,
  getPublishedArticles,
  getPublishedNews,
  getPublishedCareers,
  getPublishedPagesForSitemap,
} from '@/lib/site-content';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

// Canonical origin comes from src/lib/seo.ts (apex domain;
// stale NEXT_PUBLIC_SITE_URL host values are normalized away). Do not hardcode
// domains here.
const BASE_URL = SITE_URL;

const STATIC_PATHS: string[] = [
  '/',
  '/about',
  '/about/our-story',
  '/about/vision-and-mission',
  '/about/values',
  '/about/leadership',
  '/about/company-profile',
  '/technology',
  '/technology/software',
  '/technology/artificial-intelligence',
  '/technology/large-language-models',
  '/technology/automation',
  '/technology/fintech',
  '/technology/research-and-development',
  '/technology/technology-platforms',
  '/technology/technology-education',
  '/products',
  '/initiatives',
  '/initiatives/international-collaboration',
  '/initiatives/academic-collaboration',
  '/initiatives/technology-education',
  '/initiatives/workshops-and-training',
  '/business-enquiries',
  '/partnership-enquiries',
  '/announcements',
  '/research',
  '/insights',
  '/newsroom',
  '/careers',
  '/donate',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
  '/cookie-policy',
];

const EXCLUDED_PREFIXES = [
  '/zos',
  '/api',
  '/control-center',
  '/control-room',
  '/login',
  '/admin',
  '/company-profile', // redirects to /about/company-profile
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizePath(rawPath: string): string | null {
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith('/')) return null;
  const normalized = trimmed === '/' ? '/' : trimmed.replace(/\/+$/, '');
  if (
    EXCLUDED_PREFIXES.some(
      (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
    )
  ) {
    return null;
  }
  return normalized;
}

function asIsoDate(value: unknown): string | undefined {
  if (!value) return undefined;
  const d = new Date(value as string | number | Date);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toISOString().split('T')[0];
}

type SitemapDoc = {
  slug?: string;
  updatedAt?: unknown;
  publishedAt?: unknown;
  publishedDate?: unknown;
  seo?: { noIndex?: boolean } | null;
};

export async function GET(): Promise<NextResponse> {
  const [products, technologies, research, articles, news, careers, pages] =
    await Promise.all([
      getPublishedProducts(100),
      getPublishedTechnologies(),
      getPublishedResearch(100),
      getPublishedArticles(100),
      getPublishedNews(100),
      getPublishedCareers(100),
      getPublishedPagesForSitemap(),
    ]);

  const urlMap = new Map<string, string | undefined>();

  for (const path of STATIC_PATHS) {
    const normalized = normalizePath(path);
    if (normalized) {
      urlMap.set(normalized, undefined);
    }
  }

  const addDynamic = (rawPath: string, lastmod?: string) => {
    const normalized = normalizePath(rawPath);
    if (!normalized) return;
    const existing = urlMap.get(normalized);
    if (!urlMap.has(normalized) || (!existing && lastmod)) {
      urlMap.set(normalized, lastmod);
    }
  };

  for (const p of products) {
    const d = p as unknown as SitemapDoc;
    if (d.slug && !d.seo?.noIndex) {
      addDynamic(`/products/${d.slug}`, asIsoDate(d.updatedAt || d.publishedAt));
    }
  }

  for (const t of technologies) {
    const d = t as unknown as SitemapDoc;
    if (d.slug && !d.seo?.noIndex) {
      addDynamic(`/technology/${d.slug}`, asIsoDate(d.updatedAt || d.publishedAt));
    }
  }

  for (const r of research) {
    const d = r as unknown as SitemapDoc;
    if (d.slug && !d.seo?.noIndex) {
      addDynamic(
        `/research/${d.slug}`,
        asIsoDate(d.updatedAt || d.publishedDate || d.publishedAt),
      );
    }
  }

  for (const a of articles) {
    const d = a as unknown as SitemapDoc;
    if (d.slug && !d.seo?.noIndex) {
      addDynamic(
        `/insights/${d.slug}`,
        asIsoDate(d.updatedAt || d.publishedDate || d.publishedAt),
      );
    }
  }

  for (const n of news) {
    const d = n as unknown as SitemapDoc;
    if (d.slug && !d.seo?.noIndex) {
      addDynamic(
        `/newsroom/${d.slug}`,
        asIsoDate(d.updatedAt || d.publishedDate || d.publishedAt),
      );
    }
  }

  for (const c of careers) {
    const d = c as unknown as SitemapDoc;
    if (d.slug && !d.seo?.noIndex) {
      addDynamic(`/careers/${d.slug}`, asIsoDate(d.updatedAt || d.publishedAt));
    }
  }

  for (const p of pages) {
    if (p.routePath) {
      addDynamic(p.routePath, asIsoDate(p.updatedAt));
    }
  }

  const entries = Array.from(urlMap.entries());

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(([loc, lastmod]) => {
    const fullUrl = escapeXml(`${BASE_URL}${loc}`);
    return `  <url>
    <loc>${fullUrl}</loc>${lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : ''}
  </url>`;
  })
  .join('\n')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
