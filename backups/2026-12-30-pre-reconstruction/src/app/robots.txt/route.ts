import { NextResponse } from 'next/server';
import { SITE_URL } from '@/lib/seo';

export function GET(): NextResponse {
  const baseUrl = SITE_URL;
  const robots = `# ZERO & ONE — Independent Multi-Product Technology Company
# Official site: ${baseUrl}
User-agent: *
Allow: /
Disallow: /zos
Disallow: /control-center
Disallow: /control-room
Disallow: /admin
Disallow: /login
Disallow: /api/
Disallow: /_next/

User-agent: Googlebot
Allow: /
Disallow: /zos
Disallow: /control-center
Disallow: /control-room
Disallow: /admin
Disallow: /login
Disallow: /api/

User-agent: Bingbot
Allow: /
Disallow: /zos
Disallow: /control-center
Disallow: /control-room
Disallow: /admin
Disallow: /login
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
