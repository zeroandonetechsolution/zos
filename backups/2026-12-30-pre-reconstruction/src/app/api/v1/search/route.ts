import { NextRequest, NextResponse } from 'next/server';
import { searchPublishedContent } from '@/lib/site-content';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limit';

interface SearchResultItem {
  type: string;
  title: string;
  href: string;
  excerpt?: string;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`search:${ip}`, 60, 60 * 1000); // 60/min
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
  }

  const q = request.nextUrl.searchParams.get('q')?.trim() ?? '';
  if (!q || q.length < 2 || q.length > 120) {
    return NextResponse.json({ results: [] });
  }

  const data = await searchPublishedContent(q);
  const results: SearchResultItem[] = [
    ...data.products.map((d) => ({
      type: 'Product',
      title: (d as { name?: string }).name || '',
      href: `/products/${(d as { slug?: string }).slug || ''}`,
      excerpt: (d as { introduction?: string }).introduction?.slice(0, 120),
    })),
    ...data.technologies.map((d) => ({
      type: 'Technology',
      title: (d as { name?: string }).name || '',
      href: `/technology/${(d as { slug?: string }).slug || ''}`,
      excerpt: (d as { summary?: string }).summary?.slice(0, 120),
    })),
    ...data.research.map((d) => ({
      type: 'Research',
      title: (d as { title?: string }).title || '',
      href: `/research/${(d as { slug?: string }).slug || ''}`,
      excerpt: (d as { abstract?: string }).abstract?.slice(0, 120),
    })),
    ...data.articles.map((d) => ({
      type: 'Insight',
      title: (d as { title?: string }).title || '',
      href: `/insights/${(d as { slug?: string }).slug || ''}`,
      excerpt: (d as { summary?: string }).summary?.slice(0, 120),
    })),
    ...data.news.map((d) => ({
      type: 'News',
      title: (d as { title?: string }).title || '',
      href: `/newsroom/${(d as { slug?: string }).slug || ''}`,
      excerpt: (d as { summary?: string }).summary?.slice(0, 120),
    })),
    ...data.careers.map((d) => ({
      type: 'Career',
      title: (d as { title?: string }).title || '',
      href: `/careers/${(d as { slug?: string }).slug || ''}`,
      excerpt: (d as { summary?: string }).summary?.slice(0, 120),
    })),
    ...data.pages.map((d) => ({
      type: 'Page',
      title: (d as { title?: string }).title || '',
      href: (d as { routePath?: string }).routePath || '/',
      excerpt: (d as { excerpt?: string }).excerpt?.slice(0, 120),
    })),
  ].filter((r) => r.title);

  return NextResponse.json(
    { results },
    {
      headers: {
        'Cache-Control': 'private, no-store',
        'X-RateLimit-Remaining': String(rl.remaining),
      },
    },
  );
}
