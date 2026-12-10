import { NextResponse } from 'next/server';
import { SITE_URL } from '@/lib/seo';

export function GET(): NextResponse {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || SITE_URL).replace(/\/$/, '');
  const robots = `# ZERO & ONE — Product-Based Technology Company
# Official site: ${baseUrl}
User-agent: *
Allow: /
Disallow: /zos
Disallow: /control-center
Disallow: /control-room
Disallow: /api/
Disallow: /_next/

User-agent: Googlebot
Allow: /
Disallow: /zos
Disallow: /control-center
Disallow: /control-room
Disallow: /api/

User-agent: Bingbot
Allow: /
Disallow: /zos
Disallow: /control-center
Disallow: /control-room
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
  return new NextResponse(robots, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
