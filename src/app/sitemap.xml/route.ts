import { NextResponse } from 'next/server';
import { getPublishedProducts, getPublishedTechnologies, getPublishedResearch, getPublishedArticles, getPublishedNews, getPublishedCareers, getPublishedPagesForSitemap } from '@/lib/site-content';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-dynamic';

// Canonical origin comes from seo.ts (NEXT_PUBLIC_SITE_URL). Do not hardcode domains.
const BASE_URL = SITE_URL;

const STATIC_ROUTES = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/about', priority: '0.9', changefreq: 'monthly' },
  { loc: '/about/our-story', priority: '0.8', changefreq: 'monthly' },
  { loc: '/about/vision-and-mission', priority: '0.8', changefreq: 'monthly' },
  { loc: '/about/values', priority: '0.8', changefreq: 'monthly' },
  { loc: '/about/leadership', priority: '0.9', changefreq: 'monthly' }, // leadership entity page
  { loc: '/about/company-profile', priority: '0.8', changefreq: 'monthly' },
  { loc: '/technology', priority: '0.9', changefreq: 'monthly' },
  { loc: '/technology/software', priority: '0.8', changefreq: 'monthly' },
  { loc: '/technology/artificial-intelligence', priority: '0.8', changefreq: 'monthly' },
  { loc: '/technology/large-language-models', priority: '0.8', changefreq: 'monthly' },
  { loc: '/technology/automation', priority: '0.8', changefreq: 'monthly' },
  { loc: '/technology/fintech', priority: '0.8', changefreq: 'monthly' },
  { loc: '/technology/research-and-development', priority: '0.7', changefreq: 'monthly' },
  { loc: '/products', priority: '0.9', changefreq: 'weekly' },
  { loc: '/research', priority: '0.8', changefreq: 'weekly' },
  { loc: '/insights', priority: '0.8', changefreq: 'weekly' },
  { loc: '/newsroom', priority: '0.8', changefreq: 'weekly' },
  { loc: '/careers', priority: '0.7', changefreq: 'weekly' },
  { loc: '/donate', priority: '0.5', changefreq: 'monthly' },
  { loc: '/contact', priority: '0.7', changefreq: 'monthly' },
  { loc: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
  { loc: '/terms-and-conditions', priority: '0.3', changefreq: 'yearly' },
  { loc: '/cookie-policy', priority: '0.3', changefreq: 'yearly' },
];

export async function GET(): Promise<NextResponse> {
  const [products, technologies, research, articles, news, careers, pages] = await Promise.all([
    getPublishedProducts(100),
    getPublishedTechnologies(),
    getPublishedResearch(100),
    getPublishedArticles(100),
    getPublishedNews(100),
    getPublishedCareers(100),
    getPublishedPagesForSitemap(),
  ]);

  const dynamicRoutes = [
    ...products.map((p) => ({
      loc: `/products/${(p as unknown as { slug: string }).slug}`,
      priority: '0.8',
      changefreq: 'monthly',
    })),
    ...technologies.map((t) => ({
      loc: `/technology/${(t as unknown as { slug: string }).slug}`,
      priority: '0.8',
      changefreq: 'monthly',
    })),
    ...research.map((r) => ({
      loc: `/research/${(r as unknown as { slug: string }).slug}`,
      priority: '0.7',
      changefreq: 'yearly',
    })),
    ...articles.map((a) => ({
      loc: `/insights/${(a as unknown as { slug: string }).slug}`,
      priority: '0.6',
      changefreq: 'yearly',
    })),
    ...news.map((n) => ({
      loc: `/newsroom/${(n as unknown as { slug: string }).slug}`,
      priority: '0.6',
      changefreq: 'yearly',
    })),
    ...careers.map((c) => ({
      loc: `/careers/${(c as unknown as { slug: string }).slug}`,
      priority: '0.6',
      changefreq: 'monthly',
    })),
    ...pages.map((p) => ({
      loc: p.routePath,
      priority: '0.6',
      changefreq: 'monthly',
      lastmod: p.updatedAt ? new Date(p.updatedAt).toISOString().split('T')[0] : undefined,
    })),
  ];

  const allRoutes = [...STATIC_ROUTES, ...dynamicRoutes];
  const seen = new Set<string>();
  const uniqueRoutes = allRoutes.filter((route) => {
    const loc = (route.loc || '').trim();
    if (!loc.startsWith('/')) return false;
    if (loc.startsWith('/zos') || loc.startsWith('/api') || loc.startsWith('/control-center') || loc.startsWith('/control-room')) return false;
    if (seen.has(loc)) return false;
    seen.add(loc);
    route.loc = loc;
    return true;
  });
  const now = new Date().toISOString().split('T')[0];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${uniqueRoutes
  .map(
    (r) => `  <url>
    <loc>${BASE_URL}${r.loc}</loc>
    <lastmod>${'lastmod' in r && r.lastmod ? r.lastmod : now}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
