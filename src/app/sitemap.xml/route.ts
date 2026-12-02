import { NextResponse } from 'next/server';
import { getPublishedProducts, getPublishedTechnologies, getPublishedResearch, getPublishedArticles, getPublishedNews, getPublishedCareers } from '@/lib/cms-queries';

export const dynamic = 'force-dynamic';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

const STATIC_ROUTES = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/about', priority: '0.9', changefreq: 'monthly' },
  { loc: '/about/our-story', priority: '0.8', changefreq: 'monthly' },
  { loc: '/about/vision-and-mission', priority: '0.8', changefreq: 'monthly' },
  { loc: '/about/values', priority: '0.8', changefreq: 'monthly' },
  { loc: '/about/leadership', priority: '0.7', changefreq: 'monthly' },
  { loc: '/about/company-profile', priority: '0.7', changefreq: 'monthly' },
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
  { loc: '/donate', priority: '0.6', changefreq: 'monthly' },
  { loc: '/contact', priority: '0.7', changefreq: 'monthly' },
  { loc: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
  { loc: '/terms-and-conditions', priority: '0.3', changefreq: 'yearly' },
  { loc: '/cookie-policy', priority: '0.3', changefreq: 'yearly' },
];

export async function GET(): Promise<NextResponse> {
  const [products, technologies, research, articles, news, careers] = await Promise.all([
    getPublishedProducts(100),
    getPublishedTechnologies(),
    getPublishedResearch(100),
    getPublishedArticles(100),
    getPublishedNews(100),
    getPublishedCareers(100),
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
  ];

  const allRoutes = [...STATIC_ROUTES, ...dynamicRoutes];
  const now = new Date().toISOString().split('T')[0];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    (r) => `  <url>
    <loc>${BASE_URL}${r.loc}</loc>
    <lastmod>${now}</lastmod>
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
